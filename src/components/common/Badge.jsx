const TONES = {
  default: { background: "var(--surface-2)", color: "var(--muted)" },
  accent: { background: "var(--accent-soft)", color: "var(--accent)" },
  gold: { background: "var(--gold-soft)", color: "var(--gold)" },
};

export default function Badge({ children, tone = "default" }) {
  return (
    <span className="mono text-[11px] px-2 py-0.5 rounded-full font-medium" style={TONES[tone]}>
      {children}
    </span>
  );
}
