# lumyn-ci-examples

A small project that runs two CI examples of the [Lumyn](https://github.com/laerteneto/lumyn-reporter) README for
real on GitHub Actions, with `@lumyn/vitest` installed from npm:

- `cache.yml`: the history kept in the CI cache.
- `pages.yml`: the history kept in git (the `lumyn-history` branch) and the latest report published on GitHub
  Pages, at <https://laerteneto.github.io/lumyn-ci-examples/>.

Some tests fail, pass on a retry or get slower depending on the run number (see `src/run.js`), so the history has
something to show. A red run is usually one of those.

After the tests, the "Check the history" step (`scripts/check-history.mjs`) fails the job if the history did not
get this run: the report embeds one more run than before, the last one is this run, every test has its past
results, and the cache file or the `lumyn-history` branch grew by one. Both workflows also run every Monday with
no test failing on purpose, so a red scheduled run means the history itself broke.

## The adapters, from npm

Each of the folders `cypress`, `playwright`, `webdriverio` and `jest` is a project of its own, with its adapter and
`@lumyn/core` installed from npm at an exact version. This is where a problem of the published packages shows up (a
file missing from the package, a wrong `exports` entry, broken types), since the demos of the main repository run
from its source code.

Every project has the same four tests: three pass and one fails on purpose, so the report has a failure to show.
The browser ones open `page/index.html`, a small static page, in Chrome. `adapters.yml` runs each project, checks
its report (`scripts/check-adapter-report.mjs`) and checks the types the packages ship (`tsc --noEmit` over
`types-check.ts` and the TypeScript specs). A job is green when the report and the types are right, even with the
failed test. The Vitest project at the root gets the type check only, since the two workflows above run it.

```bash
cd webdriverio   # or cypress, playwright, jest
npm ci
npm test         # ends with exit code 1, because of the test that fails on purpose
node ../scripts/check-adapter-report.mjs webdriverio
npm run types
```

Dependabot opens a pull request when a new version of the Lumyn packages is on npm, and `adapters.yml` runs on it.
The workflow also runs every Monday.

`webdriverio-suite` is another kind of project: 37 tests written to be hard on `@lumyn/webdriverio` (page objects,
tabs, an iframe, hooks that fail, retries, real requests), with a check of its own. Its
[README](webdriverio-suite/README.md) says what each spec is there for.
