import { daysSince } from "./date.js";

export function getPopularRepo(repos) {
  if (!repos.length) return null;
  return [...repos].sort((a, b) => {
    const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
    if (starDiff !== 0) return starDiff;
    return (b.forks_count || 0) - (a.forks_count || 0);
  })[0];
}

export function popularityLabel(repo) {
  const stars = repo.stargazers_count || 0;
  if (stars >= 100) return "High";
  if (stars >= 20) return "Moderate";
  if (stars >= 5) return "Emerging";
  return "Low";
}

export function activityLabel(repo) {
  const d = daysSince(repo.pushed_at);
  if (d <= 30) return "Active";
  if (d <= 180) return "Slowing down";
  if (d <= 365) return "Dormant";
  return "Inactive";
}

export function maintenanceLabel(repo) {
  const d = daysSince(repo.pushed_at);
  if (d <= 30) return "Recently updated";
  if (d <= 180) return `Updated ${Math.round(d / 30)} months ago`;
  return `Last touched ${Math.round(d / 365)}+ years ago`;
}

// Template-based project summary — built only from data the repo actually
// has (description, language, topics, stars, activity, README presence).
// No project functionality is ever invented.
export function buildProjectSummary(repo, hasReadme) {
  const name = repo.name;
  const lang = repo.language || "an unspecified primary language";
  const topics = (repo.topics || []).slice(0, 4);
  const desc = repo.description ? repo.description.trim() : null;

  const sentence1 = desc
    ? `${name} is described by its author as: "${desc}".`
    : `${name} does not have a description set, so this summary is based on its metadata alone.`;

  let sentence2 = `It's primarily written in ${lang}`;
  if (topics.length) sentence2 += ` and tagged with ${topics.join(", ")}`;
  sentence2 += ".";

  const stars = repo.stargazers_count || 0;
  const forks = repo.forks_count || 0;
  const activity = activityLabel(repo);
  let sentence3 = `It has ${stars} star${stars === 1 ? "" : "s"} and ${forks} fork${forks === 1 ? "" : "s"}, and `;
  sentence3 +=
    activity === "Active"
      ? "shows signs of active, recent maintenance."
      : activity === "Slowing down"
      ? "has slowed down but was touched within the last several months."
      : "hasn't been updated in a while, so treat it as a snapshot rather than a live project.";

  const sentence4 = hasReadme
    ? "A README is available in the repository for further detail."
    : "No README was found, which limits how much can be inferred beyond the metadata above.";

  return [sentence1, sentence2, sentence3, sentence4].join(" ");
}
