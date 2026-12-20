// Fails when the report of this suite is not what its 37 tests must produce. Each block names the case it is
// about: most of them were once wrong in the adapter, and this is what keeps them right.
//   node check-report.mjs
// TEST_EXIT, when set, is the exit code of the test run, which must be 1 (seven tests fail on purpose).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const reportDir = join(import.meta.dirname, 'lumyn-report');
const inReport = (path) => existsSync(join(reportDir, path));
const report = JSON.parse(readFileSync(join(reportDir, 'report.json'), 'utf8'));
const tests = report.specs.flatMap((spec) => spec.tests.map((test) => ({ ...test, spec: spec.relativePath })));
const all = (title) => tests.filter((test) => test.title === title);
const one = (title) => {
  const found = all(title);
  assert.equal(found.length, 1, `expected one test called "${title}", found ${found.length}`);
  return found[0];
};
const last = (test) => test.attempts.at(-1);
const stepNames = (attempt) => attempt.steps.map((step) => step.name);

// The run as a whole.
assert.equal(report.generator.name, '@lumyn/webdriverio');
assert.equal(report.environment.framework.name, 'webdriverio');
assert.equal(report.environment.browser.name, 'chrome');
const { total, passed, failed, skipped, pending, flaky } = report.stats;
assert.deepEqual(
  { total, passed, failed, skipped, pending, flaky },
  { total: 37, passed: 24, failed: 7, skipped: 4, pending: 2, flaky: 1 },
);
assert.deepEqual(report.specs.map((spec) => spec.relativePath).sort(), [
  'test/catalog.e2e.ts',
  'test/hooks.e2e.js',
  'test/shop.e2e.ts',
  'test/tabs-and-frames.e2e.js',
]);
for (const file of ['index.html', 'failures.md', 'replay-player.js']) assert.ok(inReport(file), `${file} is missing`);

// Every failed attempt has a picture and a replay; no other attempt has either.
for (const test of tests) {
  for (const attempt of test.attempts) {
    const where = `"${test.title}" attempt ${attempt.index}`;
    if (attempt.status === 'failed') {
      assert.ok(attempt.screenshots.length > 0 && inReport(attempt.screenshots[0].path), `no screenshot: ${where}`);
      assert.ok(attempt.replay?.events > 0 && inReport(attempt.replay.path), `no replay: ${where}`);
    } else {
      assert.equal(attempt.screenshots.length, 0, `a screenshot without a failure: ${where}`);
      assert.equal(attempt.replay, undefined, `a replay without a failure: ${where}`);
    }
  }
}

// Two tests of one suite with the same title are two tests.
const twins = all('adds a product');
assert.equal(twins.length, 2);
assert.notEqual(twins[0].id, twins[1].id);
assert.deepEqual(twins.map((test) => test.status), ['passed', 'passed']);
assert.notEqual(twins[0].location.line, twins[1].location.line);

// Metadata, a named step with its commands inside, an attachment and tags.
const totals = one('calculates the total with metadata, a step and an attachment');
assert.equal(totals.severity, 'critical');
assert.equal(totals.owner, 'Ana Souza');
assert.deepEqual([totals.epic, totals.feature, totals.story], ['Shop', 'Cart', 'Totals']);
assert.deepEqual(totals.parameters, [{ name: 'products', value: 'Notebook, Pen' }]);
const named = last(totals).steps.findIndex((step) => step.name === 'step' && step.message === 'add the products');
assert.ok(named > -1, 'the step "add the products" is missing');
assert.equal(last(totals).steps[named + 1].depth, 1, 'the commands of the named step are not inside it');
assert.ok(inReport(last(totals).attachments.find((file) => file.name === 'cart').path), 'the attachment is missing');
assert.deepEqual(one('loads the products from the API @smoke').tags, ['shop', 'smoke']);

// A failure inside a page object shows the code of the page object.
const inPageObject = one('fails inside a page object, on purpose');
assert.equal(inPageObject.status, 'failed');
assert.equal(last(inPageObject).category, 'assertion');
assert.equal(last(inPageObject).error.codeFrame.file, 'pages/shop.page.ts');
assert.match(last(inPageObject).error.message, /59\.00/);

// Requests: a POST, an answer with status 500 (and what the page logged about it), and one answered by a mock.
const order = one('places an order with a POST request');
assert.deepEqual(
  last(order).requests.map((request) => [request.method, request.status, new URL(request.url).pathname]),
  [
    ['GET', 200, '/api/products'],
    ['POST', 201, '/api/orders'],
  ],
);
const stock = one('tells the user when the stock service answers 500');
assert.deepEqual(
  last(stock).requests.map((request) => [request.status, new URL(request.url).pathname]),
  [[500, '/api/stock']],
);
assert.deepEqual(
  last(stock).console.map((entry) => [entry.level, entry.message]),
  [['error', 'Stock check failed with status 500']],
);
const mocked = one('answers a request itself with a mock');
assert.deepEqual(
  last(mocked).requests.map((request) => [new URL(request.url).pathname, request.stubbed]),
  [['/api/recommendations', true]],
);
assert.deepEqual(stepNames(last(mocked)).slice(-1), ['restore']);
assert.ok(!last(order).requests.some((request) => request.stubbed), 'a request of the server is marked as mocked');

// A retry of Mocha: two attempts, the first failed, the test is flaky.
const retried = one('passes on its second attempt');
assert.equal(retried.flaky, true);
assert.deepEqual(retried.attempts.map((attempt) => attempt.status), ['failed', 'passed']);
assert.match(retried.attempts[0].error.message, /6\.00/);

// A test that left itself out keeps the steps it ran, and one that was never written has none.
const selfSkipped = one('leaves itself out after it started');
assert.equal(selfSkipped.status, 'pending');
assert.deepEqual(selfSkipped.attempts.map((attempt) => attempt.status), ['pending']);
assert.ok(stepNames(last(selfSkipped)).includes('click'));
assert.deepEqual(one('is not written yet').attempts, []);
// What that test did is not in the test before it.
assert.ok(!stepNames(last(retried)).includes('skip'));

// Another tab: its steps show its URL, and the steps after it is closed show the shop again.
const otherTab = one('reads a page opened in another tab and comes back');
const urls = last(otherTab).steps.map((step) => [step.name, step.url ? new URL(step.url).pathname : '']);
assert.deepEqual(urls.slice(-3), [
  ['expect', '/details.html'],
  ['closeWindow', '/details.html'],
  ['expect', '/'],
]);
const failedInTab = one('fails in the other tab, on purpose');
assert.equal(last(failedInTab).error.codeFrame.file, 'pages/details.page.js');
assert.match(last(failedInTab).error.message, /300 pages/);

// An iframe: the command that gets it is a step, and so are the ones run inside it.
const inFrame = one('clicks a button inside an iframe');
assert.deepEqual(stepNames(last(inFrame)), ['url', 'frame', '$', 'click', 'expect', 'expect']);
const missingInFrame = one('looks for something the iframe does not have, on purpose');
assert.equal(last(missingInFrame).category, 'element');
assert.equal(last(missingInFrame).steps.at(-1).state, 'failed');

// Hooks that pass: their steps are in the test, each with the hook it came from.
const nested = one('sees what both beforeEach hooks did');
assert.deepEqual(
  last(nested).steps.map((step) => [step.name, step.hook ?? 'test']),
  [
    ['url', 'before each'],
    ['$', 'before each'],
    ['click', 'before each'],
    ['expect', 'test'],
    ['$', 'after each'],
    ['getText', 'after each'],
  ],
);

// A failing hook fails one test, with the error of the hook, and leaves the others of its suite as not run.
const inSuite = (name) => tests.filter((test) => test.titlePath.includes(name));
const stopped = (name, hook) => {
  const suite = inSuite(name);
  assert.deepEqual(suite.map((test) => test.status), ['failed', 'skipped', 'skipped'], `statuses in "${name}"`);
  assert.match(last(suite[0]).error.message, new RegExp(`occurred during an? \`${hook}\` hook`));
  assert.doesNotMatch(last(suite[0]).error.message, /Test skipped due to failure/);
  assert.equal(last(suite[0]).error.codeFrame.file, 'test/hooks.e2e.js');
  for (const test of suite.slice(1)) assert.deepEqual(test.attempts, []);
};
// A hook with a name.
stopped('with a named beforeEach that fails', 'before each');
// A `before` of a suite whose tests are all in suites inside it.
stopped('with a before that fails and no test of its own', 'before all');
// A failing `afterEach` fails the test it ran for.
const cleanup = one('passes, then its cleanup fails');
assert.equal(cleanup.status, 'failed');
assert.match(last(cleanup).error.message, /occurred during an `after each` hook/);

// Tests written from data: every one is there, each with its own parameters.
const catalog = tests.filter((test) => test.spec === 'test/catalog.e2e.ts');
assert.equal(catalog.length, 13);
assert.deepEqual(one('costs 49.00 alone in the cart').parameters, [
  { name: 'product', value: 'Backpack' },
  { name: 'price', value: '49.00' },
]);
assert.equal(one('adds up Notebook + Mug').status, 'failed');
for (const test of tests) {
  if (test.attempts.length > 0) assert.ok(last(test).steps.length > 0, `no steps in "${test.title}"`);
}

// The run itself must have failed, because of the tests that fail on purpose.
if (process.env.TEST_EXIT !== undefined) assert.equal(process.env.TEST_EXIT, '1');

console.log(`webdriverio-suite: report OK (${total} tests, ${passed} passed, ${failed} failed, ${skipped + pending} not run)`);
