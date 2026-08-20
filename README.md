# GitHub Developer Analyzer

React + Vite + Tailwind CSS rebuild of the original single-file prototype. Same five features, same GitHub API integration, same visual design — just properly structured and built with a real toolchain instead of CDN scripts.

## Setup

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## API usage & caching

A normal search makes **2 requests**: `GET /users/{username}` and `GET /users/{username}/repos`. Opening a repo's Project Analysis modal adds **2 more** (`GET /repos/{owner}/{repo}/readme` and `GET /repos/{owner}/{repo}/contributors`) — only for that repo, only when you click it, never for the whole list up front. The modal shows each returned contributor's percentage of the repository's total listed contributions and links to their GitHub profile.

Caching (`src/services/cache.js`) has three layers, checked in order:
1. **In-memory** — instant, cleared on page reload.
2. **localStorage**, TTL'd (10 min for profile/repos, 30 min for README checks) — survives reloads, so revisiting a username you searched minutes ago costs 0 requests.
3. **In-flight de-dup** — concurrent calls for the same data (e.g. React StrictMode double-invoking an effect in dev) share one real network call instead of firing two.

Failed requests (404, rate limit) are never cached, so a rate-limit hit doesn't get "stuck" and a corrected username isn't blocked by a stale miss.

Rate-limit handling: response headers are read on every request (no extra request spent checking); a 403 with `x-ratelimit-remaining: 0`, a 429, a `Retry-After` header, or a "rate limit" message body are all treated as a rate limit and shown as *"GitHub API rate limit reached. Please try again later."* instead of a generic error. A small, non-intrusive note appears near the search bar only when remaining requests drop below 10.

## What changed vs. the single-file version

- **Tailwind**: compiled via PostCSS at build time (`tailwind.config.js` + `postcss.config.js`), not the `cdn.tailwindcss.com` script.
- **React**: bundled by Vite, no more in-browser Babel transform.
- **Chart.js**: imported as an npm package and registered once in `main.jsx`, instead of a UMD `<script>` tag.
- **Structure**: the old single `<script type="text/babel">` block is split into `src/components/`, `src/utils/`, `src/services/`, and `src/hooks/` — see the tree below.
- **Logic**: untouched. `calculateScore`, `analyzeSkills`, `getPopularRepo`, `buildProjectSummary`, the API cache, and the error-message mapping are copy-identical to the original, just moved into their own modules.

## Project structure

```
src/
├── App.jsx                     # search state, data fetching, layout
├── main.jsx                    # entry point, Chart.js registration
├── index.css                   # Tailwind directives + theme tokens
├── services/
│   ├── githubApi.js            # fetchUser, fetchRepos, fetchReadmeExists, rate-limit tracking
│   └── cache.js                 # memory + localStorage cache with TTL, in-flight request dedup
├── utils/
│   ├── date.js                 # daysSince()
│   ├── calculateScore.js       # Developer Score algorithm
│   ├── analyzeSkills.js        # Strongest Skills + language distribution
│   └── repositoryAnalysis.js   # popular repo, insight labels, summary text
├── hooks/
│   └── useTheme.js             # dark/light state + localStorage + system pref
└── components/
    ├── SearchBar.jsx
    ├── ProfileCard.jsx
    ├── StatsCards.jsx / StatCard.jsx
    ├── DeveloperScore.jsx / ScoreGauge.jsx
    ├── PopularRepository.jsx
    ├── SkillsChart.jsx
    ├── RepositoryList.jsx / RepositoryCard.jsx
    ├── ProjectAnalysis.jsx     # modal: summary, insights + contribution breakdown
    ├── ThemeToggle.jsx
    ├── charts/
    │   ├── useChart.js         # shared Chart.js mount/teardown hook
    │   ├── LanguageDoughnut.jsx
    │   └── TopStarsBar.jsx
    └── common/
        ├── Badge.jsx
        ├── Skeleton.jsx
        ├── LoadingState.jsx
        ├── ErrorBanner.jsx
        └── RateLimitNotice.jsx # small warning shown only when quota is low
```

## Manual verification checklist

I couldn't run `npm install` in the sandbox this was built in (no network access), so I statically checked every file instead: all source files parse with no syntax errors, and every import matches a real export in its target file. Please run through this checklist once locally to confirm runtime behavior:

- [ ] `npm install && npm run dev` starts with no errors in the terminal
- [ ] Open browser dev tools → Network tab — searching a username shows exactly 2 requests (`users/{u}`, `users/{u}/repos`)
- [ ] Open a repo's Project Analysis modal → exactly 1 more request (`readme`), not one per repo
- [ ] Search the same username again (or reload the page and re-search it) → 0 new requests, data loads instantly from cache
- [ ] No console errors on load
- [ ] Search a valid username (e.g. `torvalds`) → profile, stats, score, popular repo, and skills all populate
- [ ] Search an invalid username → clean error banner with a working "Try again"
- [ ] Toggle dark/light mode → persists after refresh; charts stay readable in both
- [ ] Resize to mobile/tablet widths → cards stack, nothing overflows
- [ ] To sanity-check the rate-limit path: in dev tools, block requests to `api.github.com/users` or throttle to offline mid-search and confirm you see a clear error (rate-limit wording only appears on an actual 403/429 from GitHub)
