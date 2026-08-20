import Badge from "./common/Badge.jsx";

export default function SkillsChart({ skills }) {
  if (!skills.length) {
    return (
      <div className="surface rounded-2xl p-5 h-full flex items-center justify-center text-sm" style={{ color: "var(--muted)" }}>
        Not enough language data to rank skills.
      </div>
    );
  }

  return (
    <div className="surface rounded-2xl p-5 h-full">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-semibold text-sm">💻 Strongest Skills</h3>
        <Badge tone="accent">app-generated</Badge>
      </div>
      <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>
        Relative ranking across public repos — not an official statistic.
      </p>
      <div className="space-y-3">
        {skills.map((s) => (
          <div key={s.language}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium">{s.language}</span>
              <span className="mono" style={{ color: "var(--muted)" }}>
                {s.percent}%
              </span>
            </div>
            <div className="h-2 rounded-full surface-2 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: s.percent + "%", background: "var(--accent)" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
