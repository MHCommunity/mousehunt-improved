import fs from 'node:fs';

/**
 * Check that the current version is ready to release: it has a changelog
 * section and an update summary, and matches the tag being released.
 *
 * Usage: bun run scripts/check-release.mjs [tag]
 */

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const tag = process.argv[2];
const problems = [];

if (tag && tag !== `v${version}`) {
  problems.push(`Tag ${tag} doesn't match package.json version ${version}`);
}

const changelog = fs.readFileSync('CHANGELOG.md', 'utf8');
const escaped = version.replaceAll('.', String.raw`\.`);
const section = changelog.match(new RegExp(String.raw`^## Version ${escaped}\s*$([\s\S]*?)(?=^## Version |(?![\s\S]))`, 'm'));
if (!section) {
  problems.push(`CHANGELOG.md has no "## Version ${version}" section`);
} else if (!/^- \S/m.test(section[1])) {
  problems.push(`CHANGELOG.md's ${version} section has no entries`);
}

const summaryPath = `src/data/update-summaries/${version}.json`;
if (fs.existsSync(summaryPath)) {
  try {
    const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
    if (summary.version !== version) {
      problems.push(`${summaryPath} says version ${summary.version}`);
    }

    // The update notification renders these as-is, so a wrong shape breaks it for players.
    if ('string' !== typeof summary.summary) {
      problems.push(`${summaryPath} needs a "summary" string (it can be empty)`);
    }

    if (Array.isArray(summary.details)) {
      for (const [index, detail] of summary.details.entries()) {
        if (undefined !== detail?.title && 'string' !== typeof detail.title) {
          problems.push(`${summaryPath} details[${index}].title must be a string`);
        }

        if (!Array.isArray(detail?.items) || detail.items.some((item) => 'string' !== typeof item || !item.trim())) {
          problems.push(`${summaryPath} details[${index}].items must be a list of non-empty strings`);
        }
      }
    } else {
      problems.push(`${summaryPath} needs a "details" list`);
    }

    const items = Array.isArray(summary.details) ? summary.details.flatMap((detail) => detail?.items || []) : [];
    if (!summary.summary && 0 === items.length) {
      problems.push(`${summaryPath} has no summary or items`);
    }
  } catch (error) {
    problems.push(`${summaryPath} isn't valid JSON: ${error.message}`);
  }
} else {
  problems.push(`${summaryPath} is missing`);
}

if (problems.length > 0) {
  console.error(problems.join('\n')); // eslint-disable-line no-console
  process.exit(1); // eslint-disable-line unicorn/no-process-exit
}

console.log(`Version ${version} is ready to release`); // eslint-disable-line no-console
