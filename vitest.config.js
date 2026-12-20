import { defineConfig } from 'vitest/config';

// LUMYN_STORAGE picks the history storage, so one project can run both README examples:
// "local" for the CI cache example, "git" for the GitHub Pages example.
const storage = process.env.LUMYN_STORAGE === 'git' ? 'git' : 'local';

export default defineConfig({
  test: {
    include: ['src/**/*.test.js'], // the other folders are projects of their own, with other test runners
    retry: 2, // lets the report spot flaky tests
    reporters: ['default', ['@lumyn/vitest', { reportTitle: 'Lumyn CI examples', history: { storage } }]],
  },
});
