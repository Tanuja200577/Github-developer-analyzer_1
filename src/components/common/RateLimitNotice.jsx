// Renders nothing unless the last known GitHub response showed a low
// remaining quota — this never costs an extra API call, it just reads
// whatever headers came back from requests the app was already making.
export default function RateLimitNotice({ info }) {
  if (!info || info.remaining === null || info.remaining >= 10) return null;

  const resetTime = info.reset ? new Date(info.reset).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <p className="text-center text-xs mono max-w-xl mx-auto" style={{ color: "var(--gold)" }}>
      ⚠️ {info.remaining}{info.limit ? `/${info.limit}` : ""} GitHub API requests left this hour
      {resetTime ? ` — resets around ${resetTime}` : ""}
    </p>
  );
}
