import { excluded_repos, featured_repos } from "../data/manual_data";
import type { Repository } from "../types/Repository";
import { readStored, writeStored } from "./env";
import { findPreview } from "./previewImages";

// Longest the project list waits for preview images before showing anyway;
// late images still pop into their cards when they arrive
const PREVIEW_WAIT_MS = 2500;

// Featured repos first (in their listed order), then everything else by last push
export function sortRepos(repos: Repository[]): Repository[] {
  const rank = (repo: Repository) => {
    const index = featured_repos.indexOf(repo.name);
    return index === -1 ? featured_repos.length : index;
  };
  const excluded = excluded_repos.map((name) => name.toLowerCase());

  return repos
    .filter((repo) => !repo.fork && !excluded.includes(repo.name.toLowerCase()))
    .sort(
      (a, b) => rank(a) - rank(b) || b.pushed_at.localeCompare(a.pushed_at),
    );
}

const REPOS_URL = "https://api.github.com/users/Migalha0/repos?per_page=100";
const CACHE_KEY = "repos-cache";
// Unauthenticated GitHub API calls are limited to 60 an hour, so a visit
// reuses the list for a few minutes; short enough that repo edits still
// show up without closing the tab
const CACHE_TTL_MS = 5 * 60 * 1000;

async function getRepos(): Promise<Repository[]> {
  try {
    const cached = JSON.parse(readStored(CACHE_KEY, "session") ?? "null");
    if (
      Array.isArray(cached?.repos) &&
      Date.now() - cached.savedAt < CACHE_TTL_MS
    ) {
      return cached.repos;
    }
  } catch {
    // Corrupt entry: fetch again
  }

  const response = await fetch(REPOS_URL);
  if (!response.ok) throw new Error("Failed to fetch repositories");
  const repos: Repository[] = await response.json();

  writeStored(
    CACHE_KEY,
    JSON.stringify({ savedAt: Date.now(), repos }),
    "session",
  );
  return repos;
}

let ready: Repository[] | null = null;
let loading: Promise<Repository[]> | null = null;

// The sorted project list with its preview images already loaded, so the
// Projects tab can render it in one go instead of piece by piece. Started
// when the site opens (see App), shared by every caller, and retried on the
// next call if it failed
export function loadProjects(): Promise<Repository[]> {
  if (ready) return Promise.resolve(ready);

  loading ??= getRepos()
    .then(async (data) => {
      const repos = sortRepos(data);
      const previews = Promise.all(repos.map((repo) => findPreview(repo.name)));
      const timeout = new Promise((resolve) =>
        setTimeout(resolve, PREVIEW_WAIT_MS),
      );
      await Promise.race([previews, timeout]);
      ready = repos;
      return repos;
    })
    .catch((error) => {
      loading = null;
      throw error;
    });

  return loading;
}

// The list if it has already loaded, so the tab can skip its loading state
export function peekProjects() {
  return ready;
}
