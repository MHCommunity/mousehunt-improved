/**
 * Make sure an AMO version has its source code attached, and attach it if not.
 *
 * web-ext sign creates the version first and attaches the source in a second
 * request, so a run that failed in between leaves the version without it. A
 * retry then stops at "Version already exists", so this checks and repairs it.
 *
 * Usage: bun run scripts/check-amo-source.mjs <version> <source-zip>
 * Needs FIREFOX_API_KEY and FIREFOX_API_SECRET.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ADDON_ID = 'mh-improved@mouse.rip';
const API = `https://addons.mozilla.org/api/v5/addons/addon/${encodeURIComponent(ADDON_ID)}/versions/`;

const [version, sourceZip] = process.argv.slice(2);
const { FIREFOX_API_KEY: apiKey, FIREFOX_API_SECRET: apiSecret } = process.env;

const fail = (message) => {
  console.log(`::error::${message}`); // eslint-disable-line no-console
  process.exit(1);
};

if (!version || !sourceZip) {
  fail('Usage: check-amo-source.mjs <version> <source-zip>');
}

if (!apiKey || !apiSecret) {
  fail('FIREFOX_API_KEY and FIREFOX_API_SECRET are needed to check the AMO source upload.');
}

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * Make the short-lived JWT AMO expects in the Authorization header.
 *
 * @return {string} The signed token.
 */
const makeToken = () => {
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    iss: apiKey,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + 60,
  })}`;

  return `${body}.${crypto.createHmac('sha256', apiSecret).update(body).digest('base64url')}`;
};

/**
 * Call the AMO versions API.
 *
 * @param {string}      url     The URL to request.
 * @param {RequestInit} options Extra fetch options.
 *
 * @return {Promise<Object>} The parsed JSON response.
 */
const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `JWT ${makeToken()}`, ...options.headers },
  });

  if (!response.ok) {
    fail(`AMO ${options.method || 'GET'} ${url} returned ${response.status}: ${await response.text()}`);
  }

  return response.json();
};

/**
 * Find the AMO version id for a version number.
 *
 * @return {Promise<number>} The version id.
 */
const findVersionId = async () => {
  let url = `${API}?filter=all_with_unlisted&page_size=50`;
  while (url) {
    const page = await request(url);
    const match = page.results.find((result) => result.version === version);
    if (match) {
      return match.id;
    }

    url = page.next;
  }

  return fail(`AMO says ${version} already exists, but it isn't in the add-on's version list.`);
};

const versionId = await findVersionId();
const detailUrl = `${API}${versionId}/`;

if ((await request(detailUrl)).source) {
  console.log(`AMO version ${version} already has its source code attached.`); // eslint-disable-line no-console
  process.exit(0);
}

console.log(`AMO version ${version} has no source code attached, uploading ${sourceZip}.`); // eslint-disable-line no-console

const form = new FormData();
form.append('source', new Blob([fs.readFileSync(sourceZip)]), path.basename(sourceZip));
await request(detailUrl, { method: 'PATCH', body: form });

if (!(await request(detailUrl)).source) {
  fail(`Uploaded the source code for AMO version ${version}, but AMO still doesn't list it. Attach ${sourceZip} by hand in the AMO developer hub.`);
}

console.log(`Attached the source code to AMO version ${version}.`); // eslint-disable-line no-console
