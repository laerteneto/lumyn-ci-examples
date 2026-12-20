// Fails when the report of the run is not what the four tests of test/shop.spec.js must produce:
// three passed, one failed on purpose, with the steps, the screenshot, the replay and the console error.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const reportDir = new URL('./lumyn-report/', import.meta.url);
const report = JSON.parse(readFileSync(new URL('report.json', reportDir), 'utf8'));
const tests = report.specs.flatMap((spec) => spec.tests);
const byTitle = (title) => tests.find((test) => test.title.startsWith(title));
const inReport = (path) => existsSync(new URL(path, reportDir));

assert.equal(report.generator.name, '@lumyn/webdriverio');
assert.equal(report.environment.framework.name, 'webdriverio');
assert.equal(report.environment.browser.name, 'chrome');
const { total, passed, failed, skipped, flaky } = report.stats;
assert.deepEqual({ total, passed, failed, skipped, flaky }, { total: 4, passed: 3, failed: 1, skipped: 0, flaky: 0 });
for (const test of tests) assert.ok(test.attempts[0].steps.length > 0, `no steps in "${test.title}"`);

const cart = byTitle('calculates the cart total');
assert.deepEqual(cart.tags, ['smoke']);
assert.equal(cart.severity, 'critical');
assert.equal(cart.owner, 'Ana Souza');
assert.equal(cart.feature, 'Cart');
const group = cart.attempts[0].steps.find((step) => step.name === 'step');
assert.equal(group.message, 'add the products');
assert.equal(cart.attempts[0].steps.filter((step) => step.depth === 1).length, 4);
assert.ok(inReport(cart.attempts[0].attachments[0].path), 'the attached JSON is missing');

const coupon = byTitle('tells that a coupon is not valid');
assert.deepEqual(
  coupon.attempts[0].console.map((entry) => [entry.level, entry.message]),
  [['error', 'Coupon "FREE100" is not valid']],
);

const discount = byTitle('gives a discount');
const attempt = discount.attempts[0];
assert.equal(discount.status, 'failed');
assert.equal(attempt.category, 'assertion');
assert.match(attempt.error.message, /Expected: "39.42"\s+Received: "43.80"/);
assert.equal(attempt.error.codeFrame.file, 'test/shop.spec.js');
assert.equal(attempt.steps.at(-1).state, 'failed');
assert.equal(attempt.screenshots.length, 1);
assert.ok(inReport(attempt.screenshots[0].path), 'the screenshot is missing');
assert.ok(attempt.replay.events > 0 && inReport(attempt.replay.path), 'the replay is missing');
for (const file of ['index.html', 'replay-player.js', 'failures.md']) assert.ok(inReport(file), `${file} is missing`);

// The run itself must have failed, because of the test that fails on purpose.
if (process.env.WDIO_EXIT !== undefined) assert.equal(process.env.WDIO_EXIT, '1');

console.log(`Report OK: ${total} tests, ${passed} passed, ${failed} failed, ${report.environment.browser.name} ${report.environment.browser.version}`);
