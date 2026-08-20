// Ranks a user's strongest languages from their repos' primary language,
// lightly weighted by that repo's stars. App-generated, not an official stat.
export function analyzeSkills(repos) {
  const counts = {};
  repos.forEach((r) => {
    if (!r.language) return;
    const weight = 1 + Math.log2((r.stargazers_count || 0) + 1) * 0.15;
    counts[r.language] = (counts[r.language] || 0) + weight;
  });

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 1;

  return entries.slice(0, 6).map(([language, value]) => ({
    language,
    percent: Math.round((value / max) * 100),
  }));
}

// Repo count per language, used by the language-distribution doughnut chart.
export function languageDistribution(repos) {
  const counts = {};
  repos.forEach((r) => {
    if (!r.language) return;
    counts[r.language] = (counts[r.language] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
