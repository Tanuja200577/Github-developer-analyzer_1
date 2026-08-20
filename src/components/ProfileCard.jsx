export default function ProfileCard({ profile }) {
  return (
    <div className="surface rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-start fade-in">
      <img src={profile.avatar_url} alt={profile.login} className="w-20 h-20 rounded-2xl object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="text-lg font-bold truncate">{profile.name || profile.login}</h2>
          <a
            href={profile.html_url}
            target="_blank"
            rel="noreferrer"
            className="mono text-sm hover:underline"
            style={{ color: "var(--accent)" }}
          >
            @{profile.login}
          </a>
        </div>
        {profile.bio && (
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            {profile.bio}
          </p>
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-sm">
          <span>📍 {profile.location || "Not available"}</span>
          <span>
            👥 <b>{profile.followers}</b> followers
          </span>
          <span>
            ➡️ <b>{profile.following}</b> following
          </span>
          <span>
            📦 <b>{profile.public_repos}</b> repos
          </span>
          <span>📅 joined {new Date(profile.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short" })}</span>
        </div>
      </div>
    </div>
  );
}
