import { useCallback, useMemo, useState } from "react";
import { fetchUser, fetchRepos, describeApiError, getRateLimitInfo } from "./services/githubApi.js";
import { calculateScore } from "./utils/calculateScore.js";
import { analyzeSkills, languageDistribution } from "./utils/analyzeSkills.js";
import { getPopularRepo } from "./utils/repositoryAnalysis.js";
import { useTheme } from "./hooks/useTheme.js";

import ThemeToggle from "./components/ThemeToggle.jsx";
import SearchBar from "./components/SearchBar.jsx";
import ProfileCard from "./components/ProfileCard.jsx";
import StatsCards from "./components/StatsCards.jsx";
import DeveloperScore from "./components/DeveloperScore.jsx";
import PopularRepository from "./components/PopularRepository.jsx";
import SkillsChart from "./components/SkillsChart.jsx";
import LanguageDoughnut from "./components/charts/LanguageDoughnut.jsx";
import TopStarsBar from "./components/charts/TopStarsBar.jsx";
import RepositoryList from "./components/RepositoryList.jsx";
import ProjectAnalysis from "./components/ProjectAnalysis.jsx";
import LoadingState from "./components/common/LoadingState.jsx";
import ErrorBanner from "./components/common/ErrorBanner.jsx";
import RateLimitNotice from "./components/common/RateLimitNotice.jsx";

export default function App() {
  const [theme, setTheme, themeTick] = useTheme();

  const [status, setStatus] = useState("idle"); // idle | loading | error | ready
  const [errorMsg, setErrorMsg] = useState("");
  const [lastUsername, setLastUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [rateLimitInfo, setRateLimitInfo] = useState(null);

  const runSearch = useCallback(async (username) => {
    setStatus("loading");
    setErrorMsg("");
    setLastUsername(username);
    setSelectedRepo(null);
    try {
      const [profileData, repoData] = await Promise.all([fetchUser(username), fetchRepos(username)]);
      setProfile(profileData);
      setRepos(Array.isArray(repoData) ? repoData : []);
      setStatus("ready");
    } catch (e) {
      setErrorMsg(describeApiError(e, username));
      setStatus("error");
    } finally {
      // Reflects whatever the last real request told us — cache hits don't
      // change it, since they didn't spend a request in the first place.
      setRateLimitInfo(getRateLimitInfo());
    }
  }, []);

  const score = useMemo(() => (profile ? calculateScore(profile, repos) : null), [profile, repos]);
  const skills = useMemo(() => analyzeSkills(repos), [repos]);
  const popularRepo = useMemo(() => getPopularRepo(repos), [repos]);
  const distribution = useMemo(() => languageDistribution(repos), [repos]);

  return (
    <div className="min-h-screen pb-16">
      <header
        className="sticky top-0 z-40 backdrop-blur border-b"
        style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧭</span>
            <span className="font-bold text-sm sm:text-base">GitHub Developer Analyzer</span>
          </div>
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
        <SearchBar onSearch={runSearch} loading={status === "loading"} />
        <RateLimitNotice info={rateLimitInfo} />

        {status === "idle" && (
          <div className="text-center py-16" style={{ color: "var(--muted)" }}>
            <p className="text-sm">Enter any public GitHub username to generate an activity, skills, and project analysis.</p>
          </div>
        )}

        {status === "loading" && <LoadingState />}

        {status === "error" && <ErrorBanner message={errorMsg} onRetry={() => runSearch(lastUsername)} />}

        {status === "ready" && profile && (
          <div className="space-y-8 fade-in">
            <ProfileCard profile={profile} />
            <StatsCards profile={profile} repos={repos} popularRepo={popularRepo} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <DeveloperScore score={score} />
              <PopularRepository repo={popularRepo} />
            </div>

            <SkillsChart skills={skills} />

            {repos.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm mb-3">📊 Repository Analytics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="surface rounded-2xl p-4 h-64">
                    <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>
                      Language distribution
                    </p>
                    <div className="h-52">
                      <LanguageDoughnut distribution={distribution} themeKey={theme + themeTick} />
                    </div>
                  </div>
                  <div className="surface rounded-2xl p-4 h-64">
                    <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>
                      Top repositories by stars
                    </p>
                    <div className="h-52">
                      <TopStarsBar repos={repos} themeKey={theme + themeTick} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-sm mb-3">📦 Repositories</h3>
              <RepositoryList repos={repos} onSelect={setSelectedRepo} />
            </div>
          </div>
        )}
      </main>

      {selectedRepo && <ProjectAnalysis repo={selectedRepo} onClose={() => setSelectedRepo(null)} />}

      <footer className="max-w-6xl mx-auto px-4 mt-16 text-xs text-center" style={{ color: "var(--muted)" }}>
        Data from the public GitHub REST API. Scores and summaries are generated by this app, not GitHub.
      </footer>
    </div>
  );
}
