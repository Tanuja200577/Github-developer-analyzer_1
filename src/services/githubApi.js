import { cachedFetch } from "./cache.js";

// How long fetched data is considered fresh. Kept short enough that a
// re-analysis still reflects recent GitHub activity, long enough that
// normal back-and-forth use (switching between repos, re-running the same
// username) doesn't cost extra requests.
const PROFILE_TTL = 10 * 60 * 1000; // 10 minutes
const REPOS_TTL = 10 * 60 * 1000; // 10 minutes
const README_TTL = 30 * 60 * 1000; // README presence changes rarely
const CONTRIBUTORS_TTL = 10 * 60 * 1000; // 10 minutes

// Last known rate-limit status, read from response headers of whatever
// request we most recently actually made (no extra request is spent just to
// check this — GitHub sends it on every response).
let rateLimitInfo = { limit: null, remaining: null, reset: null };

export function getRateLimitInfo() {
  return rateLimitInfo;
}

function updateRateLimitInfo(headers) {
  const remaining = headers.get("x-ratelimit-remaining");
  if (remaining === null) return; // not present on every response type
  const limit = headers.get("x-ratelimit-limit");
  const reset = headers.get("x-ratelimit-reset");
  rateLimitInfo = {
    limit: limit !== null ? Number(limit) : rateLimitInfo.limit,
    remaining: Number(remaining),
    reset: reset !== null ? Number(reset) * 1000 : rateLimitInfo.reset,
  };
}

async function rawGhFetch(url) {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  updateRateLimitInfo(res.headers);

  if (!res.ok) {
    if (res.status === 404) throw new Error("NOT_FOUND");

    if (res.status === 403 || res.status === 429) {
      // GitHub's primary rate limit reliably sets x-ratelimit-remaining: 0.
      // Secondary/abuse-detection limits often don't — they show up as a
      // 429, a Retry-After header, or a "rate limit" message body instead.
      const remaining = res.headers.get("x-ratelimit-remaining");
      const retryAfter = res.headers.get("retry-after");
      let bodyMessage = "";
      try {
        bodyMessage = (await res.clone().json())?.message || "";
      } catch (e) {
        // non-JSON body — ignore
      }
      const isRateLimit = res.status === 429 || remaining === "0" || retryAfter !== null || /rate limit/i.test(bodyMessage);
      throw new Error(isRateLimit ? "RATE_LIMIT" : "FORBIDDEN");
    }

    throw new Error("NETWORK_" + res.status);
  }

  return res.json();
}

export async function fetchUser(username) {
  const key = `user:${username.toLowerCase()}`;
  return cachedFetch(key, () => rawGhFetch(`https://api.github.com/users/${encodeURIComponent(username)}`), {
    ttl: PROFILE_TTL,
  });
}

export async function fetchRepos(username) {
  const key = `repos:${username.toLowerCase()}`;
  // One page of up to 100, sorted by last-updated — enough for a prototype
  // without pagination complexity. All downstream analysis (score, skills,
  // popular repo, charts) reuses this single response instead of making any
  // per-repository requests.
  return cachedFetch(
    key,
    () => rawGhFetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`),
    { ttl: REPOS_TTL }
  );
}

// Only called when the user opens a specific repo's Project Analysis modal —
// never during the initial dashboard load, and never once per repository.
export async function fetchReadmeExists(owner, repo) {
  const key = `readme:${owner.toLowerCase()}/${repo.toLowerCase()}`;
  try {
    return await cachedFetch(
      key,
      async () => {
        await rawGhFetch(`https://api.github.com/repos/${owner}/${repo}/readme`);
        return true;
      },
      { ttl: README_TTL }
    );
  } catch (e) {
    if (e.message === "NOT_FOUND") return false; // repo genuinely has no README
    throw e; // rate limit / forbidden / network — let the caller decide how to show it
  }
}

export async function fetchContributors(owner, repo) {
  const key = `contributors:${owner.toLowerCase()}/${repo.toLowerCase()}`;
  return cachedFetch(
    key,
    () => rawGhFetch(`https://api.github.com/repos/${owner}/${repo}/contributors?per_page=100`),
    { ttl: CONTRIBUTORS_TTL }
  );
}

// Human-readable error messages keyed by the error codes thrown above.
export const API_ERROR_MESSAGES = {
  NOT_FOUND: (username) => `No GitHub user named "${username}" was found.`,
  RATE_LIMIT: () => "GitHub API rate limit reached. Please try again later.",
  FORBIDDEN: () => "GitHub API request was forbidden. Try again shortly.",
};

export function describeApiError(error, username) {
  const handler = API_ERROR_MESSAGES[error.message];
  if (handler) return handler(username);
  return "Couldn't reach the GitHub API. Check your connection and try again.";
}
