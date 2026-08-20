import Badge from "./common/Badge.jsx";

export default function RepositoryCard({ repo, onSelect }) {
  return (
    <button
      onClick={() => onSelect(repo)}
      className="surface rounded-2xl p-4 text-left hover:shadow-md hover:-translate-y-0.5 transition-transform"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold text-sm truncate">{repo.name}</p>
        {repo.fork && <Badge>fork</Badge>}
      </div>
      <p className="text-xs mt-1 line-clamp-2 h-8 overflow-hidden" style={{ color: "var(--muted)" }}>
        {repo.description || "Not available"}
      </p>
      <div className="flex flex-wrap gap-2 mt-3 text-xs mono" style={{ color: "var(--muted)" }}>
        <span>⭐ {repo.stargazers_count}</span>
        <span>🍴 {repo.forks_count}</span>
        <span>{repo.language || "—"}</span>
      </div>
      <p className="text-[11px] mt-2" style={{ color: "var(--muted)" }}>
        updated {new Date(repo.pushed_at).toLocaleDateString()}
      </p>
    </button>
  );
}
