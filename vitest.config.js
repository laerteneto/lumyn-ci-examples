import { defineConfig } from 'vitest/config';

// LUMYN_STORAGE picks the history storage, so one project can run both README examples:
// "local" for the CI cache example, "git" for the GitHub Pages example.
const storage = process.env.LUMYN_STORAGE === 'git' ? 'git' : 'local';

export default defineConfig({
  test: {
    reporters: ['default', ['@lumyn/vitest', { reportTitle: 'Lumyn CI examples', history: { storage } }]],
  },
});
