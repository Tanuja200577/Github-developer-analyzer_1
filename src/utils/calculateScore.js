import { daysSince } from "./date.js";

function scoreLabel(value, max) {
  const ratio = max === 0 ? 0 : value / max;
  if (ratio >= 0.75) return "Strong";
  if (ratio >= 0.5) return "Good";
  if (ratio >= 0.25) return "Moderate";
  return "Low";
}

// Developer Score (0-100) — an app-generated estimate, not an official
// GitHub metric. Weighted from: repo count, log-scaled stars/forks,
// language diversity, and the share of repos pushed to in the last 6 months.
export function calculateScore(profile, repos) {
  const repoCount = repos.length;
  const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);
  const languages = new Set(repos.map((r) => r.language).filter(Boolean));
  const recentActive = repos.filter((r) => daysSince(r.pushed_at) <= 180).length;

  const activityScore = Math.min(20, repoCount === 0 ? 0 : (repoCount / 30) * 20);
  const starsScore = Math.min(30, Math.log2(totalStars + 1) * 3.2);
  const forksScore = Math.min(15, Math.log2(totalForks + 1) * 2.2);
  const diversityScore = Math.min(15, languages.size * 2.5);
  const recentScore = repoCount === 0 ? 0 : Math.min(20, (recentActive / repoCount) * 20);

  const raw = activityScore + starsScore + forksScore + diversityScore + recentScore;
  const total = Math.round(Math.max(0, Math.min(100, raw)));

  return {
    total,
    breakdown: {
      activity: { value: activityScore, max: 20, label: scoreLabel(activityScore, 20) },
      popularity: { value: starsScore + forksScore, max: 45, label: scoreLabel(starsScore + forksScore, 45) },
      diversity: { value: diversityScore, max: 15, label: scoreLabel(diversityScore, 15) },
      recent: { value: recentScore, max: 20, label: scoreLabel(recentScore, 20) },
    },
  };
}
