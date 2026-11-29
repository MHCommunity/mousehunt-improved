import { beforeAll, describe, expect, test } from 'bun:test'; // eslint-disable-line import/no-unresolved
import * as esbuild from 'esbuild';
import FastGlob from 'fast-glob';
import fs from 'node:fs';
import path from 'node:path';

import { getBaseBuildOptions, minifyAllJsonFiles } from '../shared.mjs';

const root = path.resolve(import.meta.dir, '../..');
process.chdir(root);

const noop = () => {};

/**
 * Read the category ids from the `categories` list in src/index.js.
 *
 * @return {string[]} The category ids.
 */
const getCategoryIds = () => {
  const source = fs.readFileSync('src/index.js', 'utf8');
  const block = source.match(/const categories = \[([\s\S]*?)\];/);
  return [...block[1].matchAll(/id: '([^']+)'/g)].map((match) => match[1]);
};

/**
 * Something that can stand in for any browser or game global: every property, call, and `new` returns another stub.
 *
 * @return {Proxy} The stub.
 */
const createStub = () =>
  new Proxy(function () {}, {
    get: (target, key) => {
      if (Symbol.toPrimitive === key) {
        return () => '';
      }

      if ('then' === key) {
        return undefined;
      }

      return 'length' === key ? 0 : createStub();
    },
    apply: () => createStub(),
    construct: () => createStub(),
  });

/**
 * Bundle every module manifest the same way the real build does, then evaluate the bundle with stubbed browser
 * globals so the top-level code in modules and utils can run outside the game.
 *
 * @param {string[]} files The module index files.
 *
 * @return {Promise<Object[]>} The default export of each file, in the same order.
 */
const loadModuleManifests = async (files) => {
  const contents = [
    ...files.map((file, index) => `import module${index} from './${file}';`),
    `export const modules = [${files.map((file, index) => `module${index}`).join(', ')}];`,
  ].join('\n');

  const result = await esbuild.build({
    ...getBaseBuildOptions('chrome'),
    entryPoints: undefined,
    stdin: { contents, resolveDir: root, loader: 'js' },
    globalName: 'mhuiTest',
    banner: { js: "const mhImprovedVersion = '0.0.0'; const mhImprovedPlatform = 'chrome';" },
    write: false,
    logLevel: 'silent',
  });

  const scope = new Proxy(globalThis, {
    has: () => true,
    get: (target, key) => {
      if (key in target) {
        return target[key];
      }

      return Symbol.unscopables === key ? undefined : createStub();
    },
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  });

  globalThis.window = scope;
  globalThis.document = createStub();
  globalThis.addEventListener = noop;
  globalThis.removeEventListener = noop;
  globalThis.localStorage = { getItem: () => null, setItem: noop, removeItem: noop, key: () => null, length: 0 };
  globalThis.sessionStorage = globalThis.localStorage;

  // `with` sends every global lookup the bundle makes through the stubbing scope. It needs sloppy mode, hence Function.
  const evaluate = new Function('scope', `with (scope) { ${result.outputFiles[0].text}; return mhuiTest; }`); // eslint-disable-line no-new-func
  return evaluate(scope).modules;
};

describe('module manifests', () => {
  const moduleDirs = fs
    .readdirSync('src/modules', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const files = FastGlob.sync('src/modules/*/index.js').sort();
  const categoryIds = getCategoryIds();
  let modules = [];

  beforeAll(async () => {
    // @data imports resolve to dist/data.
    await minifyAllJsonFiles();
    modules = (await loadModuleManifests(files)).map((module, index) => ({ file: files[index], module }));
  }, 60_000);

  test('every module folder has an index.js', () => {
    const missing = moduleDirs.filter((dir) => !files.includes(`src/modules/${dir}/index.js`));
    expect(missing).toEqual([]);
  });

  test('reads the category list from src/index.js', () => {
    expect(categoryIds).toContain('required');
    expect(categoryIds.length).toBeGreaterThan(5);
  });

  test('every manifest has a valid id, name, type, and load function', () => {
    const problems = [];

    for (const { file, module } of modules) {
      if (!module || 'object' !== typeof module) {
        problems.push(`${file}: no default export`);
        continue;
      }

      if ('string' !== typeof module.id || !module.id) {
        problems.push(`${file}: missing id`);
      }

      // alwaysLoad modules have no toggle, so only the ones that show a heading need a name.
      const needsName = !module.alwaysLoad || module.groupSettings;
      if (needsName && ('string' !== typeof module.name || !module.name)) {
        problems.push(`${file}: missing name`);
      }

      if (!categoryIds.includes(module.type)) {
        problems.push(`${file}: unknown type "${module.type}"`);
      }

      if ('function' !== typeof module.load) {
        problems.push(`${file}: load is not a function`);
      }

      if (undefined !== module.settings && 'function' !== typeof module.settings) {
        problems.push(`${file}: settings is not a function`);
      }
    }

    expect(problems).toEqual([]);
  });

  test('module ids are unique', () => {
    const seen = new Map();
    const duplicates = [];

    for (const { file, module } of modules) {
      if (seen.has(module.id)) {
        duplicates.push(`${module.id}: ${seen.get(module.id)} and ${file}`);
      }

      seen.set(module.id, file);
    }

    expect(duplicates).toEqual([]);
  });
});
