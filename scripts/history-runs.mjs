// The runs the lumyn-history branch keeps for a code branch, read from `origin`.
//
//   node scripts/history-runs.mjs main        (prints how many runs it has; 0 when there is none)
//
// Lumyn keeps each code branch in a folder of its own. A name that is safe as a folder is used as it is
// (`main`). Any other gets its unsafe characters replaced and six characters of a hash at the end, so
// `test/webdriverio-example` is kept in `test_webdriverio-example-a951f1`.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

/** The folder of a code branch among the folders of the history branch, or nothing when it has none yet. */
export function historyFolder(branch, folders) {
  const safe = branch
    .replace(/[^\w.-]+/g, '_')
    .replace(/^[.]+/, '_')
    .slice(0, 80);
  if (safe === branch) return folders.includes(safe) ? safe : undefined;
  return folders.find((name) => name.startsWith(`${safe}-`) && /^[0-9a-f]{6}$/.test(name.slice(safe.length + 1)));
}

/** The files of the runs kept for a code branch. Empty when the history branch or the folder does not exist. */
export function historyRuns(branch) {
  try {
    git('fetch', '--quiet', '--depth=1', 'origin', 'lumyn-history');
  } catch {
    return [];
  }
  const list = (path) => git('ls-tree', '--name-only', 'FETCH_HEAD', ...(path ? [path] : [])).split('\n').filter(Boolean);
  const folder = historyFolder(branch, list());
  return folder ? list(`${folder}/`) : [];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(historyRuns(process.argv[2] ?? 'main').length);
}
