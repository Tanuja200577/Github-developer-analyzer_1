import { useMemo, useState } from "react";
import RepositoryCard from "./RepositoryCard.jsx";

const SORTERS = {
  stars: (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0),
  forks: (a, b) => (b.forks_count || 0) - (a.forks_count || 0),
  updated: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at),
};

export default function RepositoryList({ repos, onSelect }) {
  const [sortBy, setSortBy] = useState("updated");
  const [langFilter, setLangFilter] = useState("all");

  const languages = useMemo(() => {
    const set = new Set(repos.map((r) => r.language).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [repos]);

  const sorted = useMemo(() => {
    let list = repos;
    if (langFilter !== "all") list = list.filter((r) => r.language === langFilter);
    return [...list].sort(SORTERS[sortBy]);
  }, [repos, sortBy, langFilter]);

  if (!repos.length) {
    return (
      <div className="surface rounded-2xl p-8 text-center text-sm" style={{ color: "var(--muted)" }}>
        This user has no public repositories yet.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs" style={{ color: "var(--muted)" }}>
          Sort:
        </span>
        {Object.keys(SORTERS).map((k) => (
          <button
            key={k}
            onClick={() => setSortBy(k)}
            className={"mono text-xs px-2.5 py-1 rounded-full capitalize " + (sortBy === k ? "" : "surface-2")}
            style={sortBy === k ? { background: "var(--accent)", color: "#fff" } : { color: "var(--muted)" }}
          >
            {k}
          </button>
        ))}
        <span className="text-xs ml-2" style={{ color: "var(--muted)" }}>
          Language:
        </span>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="mono text-xs surface-2 rounded-full px-2.5 py-1 outline-none"
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sorted.map((repo) => (
          <RepositoryCard key={repo.id} repo={repo} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}
