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
