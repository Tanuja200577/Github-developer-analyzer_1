import { useState } from "react";

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState("");

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <div className="surface rounded-2xl p-2 flex items-center gap-2 shadow-sm max-w-xl mx-auto">
      <span className="pl-3 text-lg" style={{ color: "var(--muted)" }}>
        🔎
      </span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        placeholder="Enter a GitHub username (e.g. torvalds)"
        className="flex-1 bg-transparent outline-none py-2 text-sm"
        style={{ color: "var(--text)" }}
      />
      <button
        onClick={submit}
        disabled={loading}
        className="mono text-sm font-semibold px-4 py-2 rounded-xl disabled:opacity-60"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        {loading ? "Analyzing…" : "Analyze"}
      </button>
    </div>
  );
}
