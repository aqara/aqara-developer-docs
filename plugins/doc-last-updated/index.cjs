const {execFile} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {getFileCommitDate} = require('@docusaurus/utils');

const DEFAULT_REPO = {
  owner: 'aqara',
  repo: 'aqara-developer-docs',
  branch: 'main',
};

function execGit(args, cwd) {
  return new Promise((resolve, reject) => {
    execFile(
      'git',
      args,
      {cwd, maxBuffer: 10 * 1024 * 1024},
      (error, stdout, stderr) => {
        if (error) {
          error.stderr = stderr;
          reject(error);
          return;
        }
        resolve(stdout.trim());
      },
    );
  });
}

function collectDocSources(allContent) {
  const sources = new Set();
  const docsPlugins = allContent['docusaurus-plugin-content-docs'] || {};

  for (const content of Object.values(docsPlugins)) {
    for (const version of content.loadedVersions || []) {
      for (const doc of version.docs || []) {
        if (typeof doc.source === 'string' && doc.source.startsWith('@site/')) {
          sources.add(doc.source);
        }
      }
    }
  }

  return [...sources];
}

function relativeSource(source) {
  return source.slice('@site/'.length);
}

async function readLocalTimestamp(siteDir, source) {
  const filePath = path.join(siteDir, relativeSource(source));
  const result = await getFileCommitDate(filePath, {
    age: 'newest',
    includeAuthor: false,
  });
  return result.timestamp;
}

async function fillFromLocalGit(siteDir, sources, timestamps) {
  await Promise.all(
    sources.map(async (source) => {
      if (timestamps[source]) {
        return;
      }
      try {
        timestamps[source] = await readLocalTimestamp(siteDir, source);
      } catch {
        // Missing history is filled by a later pass.
      }
    }),
  );
}

async function unshallowIfNeeded(siteDir) {
  try {
    const shallow = await execGit(['rev-parse', '--is-shallow-repository'], siteDir);
    if (shallow !== 'true') {
      return false;
    }
    await execGit(['fetch', '--unshallow', '--no-tags'], siteDir);
    console.log('[doc-last-updated] Fetched full git history because the clone was shallow.');
    return true;
  } catch (error) {
    console.warn(`[doc-last-updated] Could not unshallow the clone: ${error.message}`);
    return false;
  }
}

async function resolveRepo(siteDir) {
  const branchFromEnv = process.env.GITHUB_REF_NAME || process.env.CI_COMMIT_REF_NAME;
  let branch = branchFromEnv;
  if (!branch) {
    try {
      const head = await execGit(['rev-parse', '--abbrev-ref', 'HEAD'], siteDir);
      if (head && head !== 'HEAD') {
        branch = head;
      }
    } catch {
      branch = undefined;
    }
  }

  let remoteUrl;
  for (const remote of ['origin', 'upstream']) {
    try {
      remoteUrl = await execGit(['remote', 'get-url', remote], siteDir);
      break;
    } catch {
      remoteUrl = undefined;
    }
  }

  const parsed = parseGitHubRemote(remoteUrl);
  return {
    owner: parsed?.owner || DEFAULT_REPO.owner,
    repo: parsed?.repo || DEFAULT_REPO.repo,
    branch: branch || DEFAULT_REPO.branch,
    remoteUrl:
      remoteUrl ||
      `https://github.com/${DEFAULT_REPO.owner}/${DEFAULT_REPO.repo}.git`,
  };
}

function parseGitHubRemote(remoteUrl) {
  if (!remoteUrl) {
    return null;
  }
  const match = remoteUrl.match(/github\.com[:/]([^/]+)\/([^/#.]+?)(?:\.git)?$/);
  if (!match) {
    return null;
  }
  return {owner: match[1], repo: match[2]};
}

async function fillFromFreshClone(sources, timestamps, repo) {
  const missing = sources.filter((source) => !timestamps[source]);
  if (missing.length === 0) {
    return 0;
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-last-updated-'));
  try {
    await execGit(
      [
        'clone',
        '--filter=blob:none',
        '--no-checkout',
        '--single-branch',
        '--branch',
        repo.branch,
        repo.remoteUrl,
        dir,
      ],
      os.tmpdir(),
    );
  } catch (error) {
    console.warn(`[doc-last-updated] Could not clone git history: ${error.message}`);
    return 0;
  }

  let filled = 0;
  for (const source of missing) {
    try {
      const output = await execGit(
        ['log', '-1', '--format=%ct', '--', relativeSource(source)],
        dir,
      );
      if (output) {
        timestamps[source] = Number(output) * 1000;
        filled += 1;
      }
    } catch {
      // Try the GitHub API for anything still missing.
    }
  }
  return filled;
}

function githubHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'aqara-doc-last-updated',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function mapPool(items, limit, worker) {
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      await worker(items[current]);
    }
  }
  const workers = Math.min(limit, items.length);
  if (workers > 0) {
    await Promise.all(Array.from({length: workers}, () => run()));
  }
}

async function fillFromGitHubApi(sources, timestamps, repo) {
  const missing = sources.filter((source) => !timestamps[source]);
  if (missing.length === 0) {
    return 0;
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token && missing.length > 50) {
    console.warn(
      `[doc-last-updated] ${missing.length} files have no local git time. Set GITHUB_TOKEN so the build can read GitHub commit times without hitting the unauthenticated rate limit.`,
    );
  }

  let filled = 0;
  let rateLimited = false;
  await mapPool(missing, 6, async (source) => {
    if (rateLimited) {
      return;
    }
    const url = new URL(
      `https://api.github.com/repos/${repo.owner}/${repo.repo}/commits`,
    );
    url.searchParams.set('path', relativeSource(source));
    url.searchParams.set('sha', repo.branch);
    url.searchParams.set('per_page', '1');

    let response;
    try {
      response = await fetch(url, {headers: githubHeaders(token)});
    } catch (error) {
      console.warn(`[doc-last-updated] GitHub API request failed: ${error.message}`);
      return;
    }

    if (response.status === 403 || response.status === 429) {
      rateLimited = true;
      console.warn(
        '[doc-last-updated] GitHub API rate limit reached. Set GITHUB_TOKEN to read the remaining files.',
      );
      return;
    }
    if (!response.ok) {
      console.warn(
        `[doc-last-updated] GitHub API ${response.status} for ${relativeSource(source)}`,
      );
      return;
    }

    const commits = await response.json();
    const date = commits[0]?.commit?.committer?.date;
    if (date) {
      timestamps[source] = Date.parse(date);
      filled += 1;
    }
  });
  return filled;
}

module.exports = function docLastUpdatedPlugin(context) {
  return {
    name: 'aqara-doc-last-updated',
    async allContentLoaded({allContent, actions}) {
      if (process.env.NODE_ENV !== 'production') {
        actions.setGlobalData({timestamps: {}});
        return;
      }

      const sources = collectDocSources(allContent);
      const timestamps = {};
      const repo = await resolveRepo(context.siteDir);

      await fillFromLocalGit(context.siteDir, sources, timestamps);
      const missingAfterLocal = sources.filter((source) => !timestamps[source]).length;

      if (missingAfterLocal > 0) {
        const unshallowed = await unshallowIfNeeded(context.siteDir);
        if (unshallowed) {
          await fillFromLocalGit(context.siteDir, sources, timestamps);
        }
      }

      let cloned = 0;
      if (sources.some((source) => !timestamps[source])) {
        cloned = await fillFromFreshClone(sources, timestamps, repo);
      }

      let fromApi = 0;
      if (sources.some((source) => !timestamps[source])) {
        fromApi = await fillFromGitHubApi(sources, timestamps, repo);
      }

      const missing = sources.filter((source) => !timestamps[source]).length;
      console.log(
        `[doc-last-updated] ${Object.keys(timestamps).length} files dated (${cloned} from a history clone, ${fromApi} from the GitHub API), ${missing} missing.`,
      );

      actions.setGlobalData({timestamps});
    },
  };
};
