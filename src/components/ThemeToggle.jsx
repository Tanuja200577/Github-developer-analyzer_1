export default function ThemeToggle({ theme, setTheme }) {
  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="surface rounded-full px-3 py-1.5 text-sm flex items-center gap-2 hover:opacity-80"
      aria-label="Toggle theme"
    >
      <span>{theme === "dark" ? "🌙" : "☀️"}</span>
      <span className="mono text-xs" style={{ color: "var(--muted)" }}>
        {theme === "dark" ? "dark" : "light"}
      </span>
    </button>
  );
}
