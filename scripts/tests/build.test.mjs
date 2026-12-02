import { beforeAll, describe, expect, test } from 'bun:test'; // eslint-disable-line import/no-unresolved
import fs from 'node:fs';
import path from 'node:path';

import packageJson from '../../package.json' with { type: 'json' };
import { checkZip } from '../check-zips.mjs';

const root = path.resolve(import.meta.dir, '../..');
process.chdir(root);

const { version } = packageJson;

/**
 * Read a built file as text.
 *
 * @param {string} file Path relative to dist/.
 *
 * @return {string} The file contents.
 */
const readDist = (file) => fs.readFileSync(path.join('dist', file), 'utf8');

describe('build:quick', () => {
  const buildZipProblems = {};

  beforeAll(() => {
    // Clear zips from earlier runs so a build that stops making them can't pass on old ones.
    for (const platform of ['chrome', 'firefox']) {
      fs.rmSync(path.join('dist', `mousehunt-improved-${platform}.zip`), { force: true });
    }

    const build = Bun.spawnSync(['bun', 'run', 'build:quick'], { stdout: 'pipe', stderr: 'pipe' });
    if (0 !== build.exitCode) {
      throw new Error(`build:quick failed:\n${build.stdout.toString()}\n${build.stderr.toString()}`);
    }

    // Check the build's own zips, then re-zip the way the release does, since that path exits as soon as it's done.
    for (const platform of ['chrome', 'firefox']) {
      buildZipProblems[platform] = checkZip(platform, version);
    }

    const zips = Bun.spawnSync(['bun', 'run', 'build:zips'], { stdout: 'pipe', stderr: 'pipe' });
    if (0 !== zips.exitCode) {
      throw new Error(`build:zips failed:\n${zips.stdout.toString()}\n${zips.stderr.toString()}`);
    }
  }, 120_000);

  for (const platform of ['chrome', 'firefox']) {
    describe(platform, () => {
      test('manifest has the package version', () => {
        const manifest = JSON.parse(readDist(`${platform}/manifest.json`));
        expect(manifest.version).toBe(version);
      });

      test('every file the manifest references exists', () => {
        const manifest = JSON.parse(readDist(`${platform}/manifest.json`));
        const referenced = [
          ...Object.values(manifest.icons),
          ...manifest.content_scripts.flatMap((script) => script.js),
          ...manifest.web_accessible_resources.flatMap((entry) => entry.resources).filter((file) => !file.includes('*')),
          manifest.action.default_popup,
        ];

        const missing = referenced.filter((file) => !fs.existsSync(path.join('dist', platform, file)));
        expect(missing).toEqual([]);
      });

      test('main.js has the version and platform globals', () => {
        const main = readDist(`${platform}/main.js`);
        expect(main).toContain(`const mhImprovedVersion = '${version}';`);
        expect(main).toContain(`const mhImprovedPlatform = '${platform}';`);
      });

      test('main.js keeps extension-only code', () => {
        expect(readDist(`${platform}/main.js`)).toContain('Sentry.init');
      });

      test('build zip is complete and has the package version', () => {
        expect(buildZipProblems[platform]).toEqual([]);
      });

      test('release zip is complete and has the package version', () => {
        expect(checkZip(platform, version)).toEqual([]);
      });
    });
  }

  describe('userscript', () => {
    test('payload has the version and platform globals', () => {
      const payload = readDist('mousehunt-improved.min.js');
      expect(payload).toContain(`const mhImprovedVersion = '${version}';`);
      expect(payload).toContain("const mhImprovedPlatform = 'userscript';");
    });

    test('payload drops excludeFromUserscript code', () => {
      expect(readDist('mousehunt-improved.min.js')).not.toContain('Sentry.init');
    });

    test('loader requires the payload for this version', () => {
      const loader = readDist('mousehunt-improved.user.js');
      expect(loader).toContain(`// @version     ${version}`);
      expect(loader).toContain(`// @require     https://unpkg.com/mousehunt-improved@${version}/dist/mousehunt-improved.min.js`);
    });
  });

  test('combined map-groups.json has every per-map file', () => {
    const mapGroups = JSON.parse(readDist('data/map-groups.json'));
    const files = fs
      .readdirSync('src/data/map-groups')
      .filter((file) => file.endsWith('.json'))
      .map((file) => path.basename(file, '.json'));
    expect(Object.keys(mapGroups).sort()).toEqual(files.sort());
  });
});
