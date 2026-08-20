import StatCard from "./StatCard.jsx";

export default function StatsCards({ profile, repos, popularRepo }) {
  const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatCard label="Public repos" value={profile.public_repos} />
      <StatCard label="Total stars" value={totalStars} />
      <StatCard label="Total forks" value={totalForks} />
      <StatCard label="Followers" value={profile.followers} sub={popularRepo ? `top repo: ${popularRepo.name}` : undefined} />
    </div>
  );
}
