// A suite written to be hard on the Lumyn adapter, not to pass: see README.md for what each spec is there for.
import { startServer } from './server.mjs';

const chromeArgs = ['--headless=new', '--window-size=1280,800'];
// GitHub's Ubuntu runners do not let a downloaded Chrome start its sandbox.
if (process.env.CI) chromeArgs.push('--no-sandbox');

/** @type {import('node:http').Server | undefined} */
let server;

export const config = {
  runner: 'local',
  // Not *.spec.*: the Vitest project at the root of the repository would pick those files up.
  specs: ['./test/**/*.e2e.{js,ts}'],
  maxInstances: 2,
  capabilities: [{ browserName: 'chrome', 'goog:chromeOptions': { args: chromeArgs } }],
  logLevel: 'warn',
  // The workers start after `onPrepare` and inherit the address of the server it started.
  baseUrl: process.env.SUITE_URL,
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 60000 },
  // A short wait, so the tests that fail on purpose fail fast.
  waitforTimeout: 1500,
  services: [['@lumyn/webdriverio', { reportTitle: 'Lumyn CI examples: a hard WebdriverIO suite' }]],
  onPrepare: async () => {
    const started = await startServer();
    server = started.server;
    process.env.SUITE_URL = started.url;
  },
  onComplete: () => void server?.close(),
};
