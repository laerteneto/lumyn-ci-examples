# A hard WebdriverIO suite

The other folders of this repository have four tests each, enough to tell that a published package installs and
writes a report. This one is written to be hard on `@lumyn/webdriverio`: 37 tests that use WebdriverIO the way a
real project does, with the cases that were once wrong in the adapter. It installs the adapter from npm, like the
rest of this repository.

Seven tests fail on purpose, so the run ends with exit code 1. `check-report.mjs` then reads `report.json` and
fails when the report is not what these tests must produce.

```bash
npm ci
npm test                 # 24 pass, 7 fail, 6 are not run
node check-report.mjs
npm run types
```

It runs on headless Chrome against a small server of its own (`server.mjs`, started by `wdio.conf.js`), which
serves three pages and an API.

## What each spec is there for

| Spec                          | What it covers                                                                                                                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/shop.e2e.ts`            | Page objects in files of their own, with a failure inside one; real requests (a `GET`, a `POST`, an answer with status 500); a request answered by `browser.mock`; metadata, a named step and an attachment; a retry of Mocha; a test that calls `this.skip()` after it started; two tests with the same title |
| `test/tabs-and-frames.e2e.js` | A second tab and an iframe, the WebdriverIO 10 way: each is a browsing context with commands of its own                                                                                                                                |
| `test/hooks.e2e.js`           | `before`, `beforeEach`, `afterEach` and `after` at several levels; a `beforeEach` with a name that fails; a `before` that fails in a suite with no test of its own; an `afterEach` that fails                                           |
| `test/catalog.e2e.ts`         | Volume: tests written from data, each with its own parameters                                                                                                                                                                          |

Two specs are TypeScript and two are JavaScript, like the page objects.

## What it does not cover

Firefox, Edge and Safari, Jasmine and Cucumber, the video, and Windows. It is also written by the people who
wrote the adapter, so it proves less than a stranger's suite would.
