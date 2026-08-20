import { useEffect, useState } from "react";
import Badge from "./common/Badge.jsx";
import Skeleton from "./common/Skeleton.jsx";
import { fetchContributors, fetchReadmeExists } from "../services/githubApi.js";
import { buildProjectSummary, popularityLabel, activityLabel, maintenanceLabel } from "../utils/repositoryAnalysis.js";

export default function ProjectAnalysis({ repo, onClose }) {
  const [readmeState, setReadmeState] = useState("loading"); // loading | yes | no | unavailable
  const [contributorsState, setContributorsState] = useState({ status: "loading", data: [] });

  useEffect(() => {
    let cancelled = false;
    setReadmeState("loading");
    setContributorsState({ status: "loading", data: [] });
    fetchReadmeExists(repo.owner.login, repo.name)
      .then((exists) => {
        if (!cancelled) setReadmeState(exists ? "yes" : "no");
      })
      .catch(() => {
        // Non-critical lookup (e.g. rate limit) — degrade gracefully rather
        // than blocking the rest of the modal, which already has everything
        // it needs from the repo data passed in.
        if (!cancelled) setReadmeState("unavailable");
      });
    fetchContributors(repo.owner.login, repo.name)
      .then((contributors) => {
        if (!cancelled) setContributorsState({ status: "ready", data: Array.isArray(contributors) ? contributors : [] });
      })
      .catch(() => {
        if (!cancelled) setContributorsState({ status: "unavailable", data: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [repo.id, repo.owner.login, repo.name]);

  const hasReadme = readmeState === "yes";
  const summary = readmeState === "loading" ? null : buildProjectSummary(repo, hasReadme);
  const docLabel =
    readmeState === "loading" ? "Checking…" : readmeState === "unavailable" ? "Unavailable right now" : hasReadme ? "Available" : "Not available";
  const totalContributions = contributorsState.data.reduce((sum, contributor) => sum + (contributor.contributions || 0), 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div className="surface rounded-2xl max-w-2xl w-full p-6 my-8 fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold">{repo.name}</h3>
            <p className="text-xs mono" style={{ color: "var(--muted)" }}>
              {repo.full_name}
            </p>
          </div>
          <button onClick={onClose} className="surface-2 rounded-full w-8 h-8 flex items-center justify-center hover:opacity-70">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 text-xs">
          <div className="surface-2 rounded-lg p-2 text-center">
            <p className="mono font-bold">{repo.stargazers_count}</p>
            <p style={{ color: "var(--muted)" }}>stars</p>
          </div>
          <div className="surface-2 rounded-lg p-2 text-center">
            <p className="mono font-bold">{repo.forks_count}</p>
            <p style={{ color: "var(--muted)" }}>forks</p>
          </div>
          <div className="surface-2 rounded-lg p-2 text-center">
            <p className="mono font-bold">{repo.open_issues_count}</p>
            <p style={{ color: "var(--muted)" }}>open issues</p>
          </div>
          <div className="surface-2 rounded-lg p-2 text-center">
            <p className="mono font-bold truncate">{repo.language || "—"}</p>
            <p style={{ color: "var(--muted)" }}>language</p>
          </div>
        </div>

        <div className="mb-5">
          <h4 className="text-sm font-semibold mb-1.5">Project Summary</h4>
          <div className="text-xs mb-2">
            <Badge tone="accent">app-generated, based on repo metadata</Badge>
          </div>
          {summary ? (
            <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              {summary}
            </p>
          ) : (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          )}
        </div>

        <div className="mb-5">
          <h4 className="text-sm font-semibold mb-2">Project Insights</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="surface-2 rounded-lg p-2.5 flex justify-between">
              <span style={{ color: "var(--muted)" }}>⭐ Popularity</span>
              <span className="font-semibold">{popularityLabel(repo)}</span>
            </div>
            <div className="surface-2 rounded-lg p-2.5 flex justify-between">
              <span style={{ color: "var(--muted)" }}>🔄 Activity</span>
              <span className="font-semibold">{activityLabel(repo)}</span>
            </div>
            <div className="surface-2 rounded-lg p-2.5 flex justify-between">
              <span style={{ color: "var(--muted)" }}>💻 Technology</span>
              <span className="font-semibold">{repo.language || "Not available"}</span>
            </div>
            <div className="surface-2 rounded-lg p-2.5 flex justify-between">
              <span style={{ color: "var(--muted)" }}>📅 Maintenance</span>
              <span className="font-semibold text-right">{maintenanceLabel(repo)}</span>
            </div>
            <div className="surface-2 rounded-lg p-2.5 flex justify-between col-span-2">
              <span style={{ color: "var(--muted)" }}>📚 Documentation</span>
              <span className="font-semibold">{docLabel}</span>
            </div>
          </div>
        </div>

        <div className="mb-5">
          <h4 className="text-sm font-semibold mb-2">Contribution Breakdown</h4>
          {contributorsState.status === "loading" && (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          )}
          {contributorsState.status === "unavailable" && (
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Contributor data is unavailable right now.
            </p>
          )}
          {contributorsState.status === "ready" && contributorsState.data.length === 0 && (
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              No contributor data is available for this repository.
            </p>
          )}
          {contributorsState.status === "ready" && contributorsState.data.length > 0 && (
            <div className="space-y-2">
              {contributorsState.data.map((contributor) => {
                const percentage = totalContributions ? ((contributor.contributions / totalContributions) * 100).toFixed(1) : "0.0";
                return (
                  <div key={contributor.id || contributor.login} className="surface-2 rounded-lg p-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <a
                        href={contributor.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold truncate hover:opacity-80"
                      >
                        {contributor.login || "Anonymous contributor"}
                      </a>
                      <span className="mono font-semibold whitespace-nowrap">{percentage}%</span>
                    </div>
                    <div className="h-1.5 surface rounded-full mt-2 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${percentage}%`, background: "var(--accent)" }} />
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: "var(--muted)" }}>
                      {contributor.contributions.toLocaleString()} contributions
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {repo.topics && repo.topics.length > 0 && (
          <div className="mb-5">
            <h4 className="text-sm font-semibold mb-2">Topics</h4>
            <div className="flex flex-wrap gap-1.5">
              {repo.topics.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 text-xs" style={{ color: "var(--muted)" }}>
          <span>Created {new Date(repo.created_at).toLocaleDateString()}</span>
          <span>·</span>
          <span>Updated {new Date(repo.pushed_at).toLocaleDateString()}</span>
        </div>

        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="mono text-xs font-semibold px-3 py-1.5 rounded-lg inline-block hover:opacity-80 mt-4"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          View on GitHub ↗
        </a>
      </div>
    </div>
  );
}
