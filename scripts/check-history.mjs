// Checks that the history of this run is right, in the report and in the place where it is kept.
// It is a step of its own in the workflows, so "a demo test failed on purpose" and "the history broke" show up
// as different red steps.
//
//   node scripts/check-history.mjs --storage local --before 3
//   node scripts/check-history.mjs --storage git --before 3 --branch main
//
// --before is the number of runs the storage held before the tests ran (0 when there was none).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const storage = option('storage', 'local');
const before = Number(option('before', '0'));
const branch = option('branch', 'main');

// Lumyn's defaults: the local file keeps 20 runs, the git branch 100 per code branch, the report embeds 30.
const STORED_LIMIT = storage === 'git' ? 100 : 20;
const EMBEDDED_LIMIT = storage === 'git' ? 30 : 20;

const problems = [];
const check = (ok, message) => {
  console.log(`${ok ? '✓' : '✗'} ${message}`);
  if (!ok) problems.push(message);
};

const report = JSON.parse(readFileSync('lumyn-report/report.json', 'utf8'));
const history = report.history;

check(Boolean(history && Array.isArray(history.runs)), 'the report has a history');
if (!history) process.exit(1);

const runs = history.runs;
const current = runs[runs.length - 1];

// A new code branch starts from the main branch's history, so its first run can't be counted exactly.
if (before > 0) {
  const expected = Math.min(before + 1, EMBEDDED_LIMIT);
  check(runs.length === expected, `the report embeds ${expected} runs (it has ${runs.length}, there were ${before} before)`);
} else {
  check(runs.length >= 1, `the report embeds at least this run (it has ${runs.length})`);
}

check(current?.startedAt === report.startedAt, 'the last run of the history is this run');
check(
  current?.stats.total === report.stats.total && current?.stats.failed === report.stats.failed,
  `the history has the numbers of this run (${report.stats.total} tests, ${report.stats.failed} failed)`,
);
check(
  runs.every((run, index) => index === 0 || run.startedAt > runs[index - 1].startedAt),
  'the runs are in order, oldest first',
);

const tests = report.specs.flatMap((spec) => spec.tests);
const missing = tests.filter((test) => !history.tests?.[test.id]?.results?.length);
check(missing.length === 0, `every test of this run has its past results (${tests.length - missing.length} of ${tests.length})`);

if (before > 0) {
  const compared = tests.filter((test) => (history.tests?.[test.id]?.results?.length ?? 0) >= 2);
  check(compared.length > 0, `tests can be compared with an older run (${compared.length} of ${tests.length})`);
}

// The place where the history is kept got this run too.
if (storage === 'git') {
  execFileSync('git', ['fetch', '--quiet', '--depth=1', 'origin', 'lumyn-history'], { stdio: 'inherit' });
  const files = execFileSync('git', ['ls-tree', '--name-only', 'FETCH_HEAD', `${branch}/`], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
  const expected = before > 0 ? Math.min(before + 1, STORED_LIMIT) : 1;
  check(files.length === expected, `the lumyn-history branch has ${expected} files for "${branch}" (it has ${files.length})`);
} else {
  const stored = JSON.parse(readFileSync('.lumyn/history.json', 'utf8')).runs.length;
  const expected = Math.min(before + 1, STORED_LIMIT);
  check(stored === expected, `.lumyn/history.json keeps ${expected} runs (it has ${stored})`);
}

if (problems.length) {
  console.error(`\nThe history check failed: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log('\nThe history is right.');
