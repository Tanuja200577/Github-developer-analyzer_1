export default function ErrorBanner({ message, onRetry }) {
  return (
    <div
      className="surface rounded-xl p-4 flex items-center justify-between gap-4 border-l-4"
      style={{ borderLeftColor: "#e5484d" }}
    >
      <div>
        <p className="font-semibold text-sm">Something went wrong</p>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="mono text-xs px-3 py-1.5 rounded-md surface-2 hover:opacity-80 shrink-0">
          Try again
        </button>
      )}
    </div>
  );
}
