// The number of this CI run (1, 2, 3…). Some tests below fail, pass on a retry or get slower depending on it,
// so that every run adds something different to the history. On a developer's machine it is always 1.
export const run = Number(process.env.GITHUB_RUN_NUMBER || 1);

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
