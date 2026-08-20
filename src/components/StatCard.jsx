export default function StatCard({ label, value, sub }) {
  return (
    <div className="surface rounded-2xl p-4">
      <p className="text-xs" style={{ color: "var(--muted)" }}>
        {label}
      </p>
      <p className="mono text-2xl font-bold mt-1">{value}</p>
      {sub && (
        <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
          {sub}
        </p>
      )}
    </div>
  );
}
