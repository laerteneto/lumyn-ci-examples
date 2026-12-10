// The number of this CI run (1, 2, 3…). Some tests below fail, pass on a retry or get slower depending on it,
// so that every run adds something different to the history. On a developer's machine it is always 1.
//
// The weekly scheduled run always behaves like run 1 (no failure, one flaky test): it is there to tell whether
// the history still works, so it should only be red when the "Check the history" step fails.
const scheduled = process.env.GITHUB_EVENT_NAME === 'schedule';
export const run = scheduled ? 1 : Number(process.env.GITHUB_RUN_NUMBER || 1);

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
