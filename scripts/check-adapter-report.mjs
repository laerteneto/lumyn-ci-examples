// Fails when the report of an adapter example is not what its four tests must produce: three passed and one
// failed on purpose, with the metadata, the steps and, for the browser adapters, the screenshot, the replay and
// the console error.
//   node scripts/check-adapter-report.mjs webdriverio
// TEST_EXIT, when set, is the exit code of the test run, which must be 1.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
const inBrowser = ['cypress', 'playwright', 'webdriverio'].includes(folder);
assert.ok(inBrowser || folder === 'jest', 'usage: check-adapter-report.mjs cypress|playwright|webdriverio|jest');

const reportDir = join(import.meta.dirname, '..', folder, 'lumyn-report');
const inReport = (path) => existsSync(join(reportDir, path));
const report = JSON.parse(readFileSync(join(reportDir, 'report.json'), 'utf8'));
const tests = report.specs.flatMap((spec) => spec.tests);
const byTitle = (title) => tests.find((test) => test.title.startsWith(title));

assert.equal(report.generator.name, `@lumyn/${folder}`);
assert.equal(report.environment.framework.name, folder);
const { total, passed, failed, skipped, flaky } = report.stats;
assert.deepEqual({ total, passed, failed, skipped, flaky }, { total: 4, passed: 3, failed: 1, skipped: 0, flaky: 0 });
for (const file of ['index.html', 'failures.md']) assert.ok(inReport(file), `${file} is missing`);

// The test with metadata, a named step and an attachment.
const cart = byTitle('calculates the cart total');
assert.deepEqual(cart.tags, ['smoke']);
assert.equal(cart.severity, 'critical');
assert.equal(cart.owner, 'Ana Souza');
assert.equal(cart.feature, 'Cart');
assert.deepEqual(cart.parameters, [{ name: 'products', value: 'Notebook, Pen' }]);
const named = cart.attempts[0].steps.find((step) => `${step.name} ${step.message}`.includes('add the products'));
assert.ok(named, 'the step "add the products" is missing');
assert.ok(inReport(cart.attempts[0].attachments[0].path), 'the attached JSON is missing');

// The test that fails on purpose.
const discount = byTitle('gives a discount');
const attempt = discount.attempts[0];
assert.equal(discount.status, 'failed');
assert.equal(attempt.category, 'assertion');
assert.match(attempt.error.message, /39\.42/);
assert.ok(attempt.error.codeFrame?.frame.includes('39.42'), 'the code of the failed line is missing');

if (inBrowser) {
  assert.equal(report.environment.browser.name, 'chrome');
  for (const test of tests) assert.ok(test.attempts[0].steps.length > 0, `no steps in "${test.title}"`);
  assert.deepEqual(
    byTitle('tells that a coupon is not valid').attempts[0].console.map((entry) => [entry.level, entry.message]),
    [['error', 'Coupon "FREE100" is not valid']],
  );
  assert.ok(attempt.steps.some((step) => step.state === 'failed'), 'no step is marked as failed');
  assert.ok(attempt.screenshots.length > 0 && inReport(attempt.screenshots[0].path), 'the screenshot is missing');
  assert.ok(attempt.replay.events > 0 && inReport(attempt.replay.path), 'the replay is missing');
  assert.ok(inReport('replay-player.js'), 'replay-player.js is missing');
}

// The run itself must have failed, because of the test that fails on purpose.
if (process.env.TEST_EXIT !== undefined) assert.equal(process.env.TEST_EXIT, '1');

console.log(`${folder}: report OK (${total} tests, ${passed} passed, ${failed} failed)`);
