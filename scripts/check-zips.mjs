import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

/**
 * List a zip's entries and read one of them, without unzipping to disk.
 *
 * Throws if the end-of-central-directory record is missing, which is what a
 * zip cut off mid-write looks like.
 *
 * @param {string} file Path to the zip.
 *
 * @return {{names: string[], read: (name: string) => string}} The entry names and a reader.
 */
const readZip = (file) => {
  const buffer = fs.readFileSync(file);

  // The end-of-central-directory record is 22 bytes plus a comment of up to 64 KiB.
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 22 - 0xff_ff); i--) {
    if (0x06_05_4b_50 === buffer.readUInt32LE(i)) {
      eocd = i;
      break;
    }
  }

  if (-1 === eocd) {
    throw new Error(`${file} is not a complete zip (no end-of-central-directory record)`);
  }

  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  const entries = new Map();

  for (let i = 0; i < count; i++) {
    if (0x02_01_4b_50 !== buffer.readUInt32LE(offset)) {
      throw new Error(`${file} has a damaged central directory`);
    }

    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLength);

    entries.set(name, { method, compressedSize, localOffset });
    offset += 46 + nameLength + extraLength + commentLength;
  }

  const read = (name) => {
    const entry = entries.get(name);
    if (!entry) {
      throw new Error(`${file} has no ${name}`);
    }

    const start = entry.localOffset + 30 + buffer.readUInt16LE(entry.localOffset + 26) + buffer.readUInt16LE(entry.localOffset + 28);
    const data = buffer.subarray(start, start + entry.compressedSize);

    return (0 === entry.method ? data : zlib.inflateRawSync(data)).toString('utf8');
  };

  return { names: [...entries.keys()], read };
};

/**
 * List every file under a directory, relative to it, with forward slashes.
 *
 * @param {string} dir The directory.
 *
 * @return {string[]} The file paths.
 */
const listFiles = (dir) =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));

/**
 * Check that a platform's zip opens, holds every built file, and has the right version.
 *
 * @param {string} platform chrome or firefox.
 * @param {string} version  The version the manifest should have.
 *
 * @return {string[]} Problems found; empty when the zip is good.
 */
const checkZip = (platform, version) => {
  const zipPath = `dist/mousehunt-improved-${platform}.zip`;
  let zip;
  try {
    zip = readZip(zipPath);
  } catch (error) {
    return [error.message];
  }

  const problems = [];
  const zipped = new Set(zip.names.filter((name) => !name.endsWith('/')));
  const missing = listFiles(`dist/${platform}`).filter((file) => !zipped.has(file));
  if (missing.length > 0) {
    problems.push(`${zipPath} is missing ${missing.join(', ')}`);
  }

  try {
    const manifestVersion = JSON.parse(zip.read('manifest.json')).version;
    if (manifestVersion !== version) {
      problems.push(`${zipPath} has manifest version ${manifestVersion}, expected ${version}`);
    }
  } catch (error) {
    problems.push(`${zipPath}: ${error.message}`);
  }

  return problems;
};

if (import.meta.main) {
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const problems = ['chrome', 'firefox'].flatMap((platform) => checkZip(platform, version));

  if (problems.length > 0) {
    console.error(problems.join('\n')); // eslint-disable-line no-console
    process.exit(1); // eslint-disable-line unicorn/no-process-exit
  }

  console.log(`Chrome and Firefox zips are complete and at version ${version}`); // eslint-disable-line no-console
}

export { checkZip, readZip };
