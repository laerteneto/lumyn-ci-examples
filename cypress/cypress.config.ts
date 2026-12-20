import { defineConfig } from 'cypress';
import lumyn from '@lumyn/cypress';

export default defineConfig({
  // The page under test is ../page/index.html, shared by the examples, so Cypress serves the repository root.
  fileServerFolder: '..',
  e2e: {
    specPattern: 'e2e/**/*.cy.ts',
    supportFile: 'support/e2e.ts',
    // A short wait, so the test that fails on purpose fails fast.
    defaultCommandTimeout: 2000,
    setupNodeEvents(on, config) {
      return lumyn(on, config, { reportTitle: 'Lumyn CI examples: Cypress' });
    },
  },
});
