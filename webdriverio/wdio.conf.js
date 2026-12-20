// Headless Chrome against the static page in ../page, with the Lumyn service as its README shows.
const chromeArgs = ['--headless=new', '--window-size=1280,800'];
// GitHub's Ubuntu runners do not let a downloaded Chrome start its sandbox.
if (process.env.CI) chromeArgs.push('--no-sandbox');

export const config = {
  runner: 'local',
  // Not *.spec.js: the Vitest project at the root of the repository would pick those files up.
  specs: ['./test/**/*.e2e.js'],
  maxInstances: 1,
  capabilities: [{ browserName: 'chrome', 'goog:chromeOptions': { args: chromeArgs } }],
  logLevel: 'warn',
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 60000 },
  // A short wait, so the test that fails on purpose fails fast.
  waitforTimeout: 2000,
  services: [['@lumyn/webdriverio', { reportTitle: 'Lumyn CI examples: WebdriverIO' }]],
};
