import Badge from "./common/Badge.jsx";

export default function PopularRepository({ repo }) {
  if (!repo) {
    return (
      <div className="surface rounded-2xl p-5 h-full flex items-center justify-center text-sm" style={{ color: "var(--muted)" }}>
        No public repositories to rank.
      </div>
    );
  }

  return (
    <div className="surface rounded-2xl p-5 h-full">
      <h3 className="font-semibold text-sm mb-3">⭐ Most Popular Repository</h3>
      <p className="font-bold text-base mb-1">{repo.name}</p>
      <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
        {repo.description || "Not available"}
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge>⭐ {repo.stargazers_count}</Badge>
        <Badge>🍴 {repo.forks_count}</Badge>
        <Badge>{repo.language || "Not available"}</Badge>
      </div>
      <a
        href={repo.html_url}
        target="_blank"
        rel="noreferrer"
        className="mono text-xs font-semibold px-3 py-1.5 rounded-lg inline-block hover:opacity-80"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        View on GitHub ↗
      </a>
    </div>
  );
}
