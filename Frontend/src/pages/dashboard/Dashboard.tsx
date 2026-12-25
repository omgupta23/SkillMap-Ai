import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit, LayoutDashboard, Map as MapIcon, Plus, LogOut, User,
  Trash2, Flame, Trophy, CalendarDays, Check, ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getMyRoadmaps, deleteRoadmap } from "../../services/roadmapService";
import { getStreak, getWeeklyActivity } from "../../services/streakService";

interface Activity {
  date: string;
  day: string;
  tasksCompleted: number;
}

const panel = "rounded-3xl border border-[#2a3152] bg-[#171c33]";
const display = { fontFamily: "'Bricolage Grotesque', sans-serif" };

const tasksOf = (roadmap: any): any[] =>
  (roadmap.weeks || []).flatMap((w: any) => w.tasks || []);

const isWeekDone = (week: any) =>
  (week.tasks || []).length > 0 && week.tasks.every((t: any) => t.completed);

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [streak, setStreak] = useState({
    currentStreak: 0, longestStreak: 0, totalActiveDays: 0,
  });
  const [streakLoading, setStreakLoading] = useState(true);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    getMyRoadmaps()
      .then((res: any) => res.success && setRoadmaps(res.roadmaps || []))
      .catch((err: any) =>
        setError(err.response?.data?.message || "Failed to fetch roadmaps"))
      .finally(() => setLoading(false));

    getStreak()
      .then((res: any) => res.success && res.streak && setStreak(res.streak))
      .catch((err: any) => console.error("Failed to fetch streak:", err))
      .finally(() => setStreakLoading(false));

    getWeeklyActivity()
      .then((res: any) => res.success && setActivity(res.activity || []))
      .catch((err: any) => console.error("Failed to fetch activity:", err))
      .finally(() => setActivityLoading(false));
  }, []);

  const allTasks = roadmaps.flatMap(tasksOf);
  const completed = allTasks.filter((t) => t.completed).length;
  const overall = allTasks.length
    ? Math.round((completed / allTasks.length) * 100)
    : 0;
  const weeklyTotal = activity.reduce((n, a) => n + a.tasksCompleted, 0);
  const weeklyMax = Math.max(1, ...activity.map((a) => a.tasksCompleted));

  // The roadmap to continue: first one that still has unfinished tasks
  const active = roadmaps.find((r) => tasksOf(r).some((t) => !t.completed));
  const weeks: any[] = active?.weeks || [];
  const currentWeek = weeks.findIndex((w) =>
    (w.tasks || []).some((t: any) => !t.completed));
  const nextTask = weeks[currentWeek]?.tasks.find((t: any) => !t.completed);
  const nextTitle = nextTask?.title || nextTask?.name || nextTask?.task;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      console.error("Unable to logout");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this roadmap?")) return;
    try {
      setError("");
      setDeletingId(id);
      const res = await deleteRoadmap(id);
      if (res.success) setRoadmaps((prev) => prev.filter((r) => r._id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete roadmap");
    } finally {
      setDeletingId("");
    }
  };

  const nav = [
    { to: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/create-roadmap", label: "Create roadmap", Icon: Plus },
    { to: "/profile", label: "My profile", Icon: User },
  ];

  const stats = [
    { label: "Current streak", value: streak.currentStreak, Icon: Flame, color: "#ffc857" },
    { label: "Longest streak", value: streak.longestStreak, Icon: Trophy, color: "#ff8fab" },
    { label: "Active days", value: streak.totalActiveDays, Icon: CalendarDays, color: "#3ddc97" },
  ];

  return (
    <div
      className="min-h-screen bg-[#0f1326] text-white flex"
      style={{ fontFamily: "'Figtree', sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;500;600&display=swap');`}</style>

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col p-6 border-r border-[#2a3152] sticky top-0 h-screen">
        <div className="flex items-center gap-2 mb-10">
          <BrainCircuit className="text-[#ffc857]" size={30} />
          <span className="text-xl font-extrabold" style={display}>SkillMap AI</span>
        </div>
        <nav className="space-y-2 flex-1">
          {nav.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors ${
                to === "/dashboard"
                  ? "bg-[#7c8cff] text-[#0f1326] font-semibold"
                  : "text-slate-400 hover:bg-[#171c33] hover:text-white"
              }`}
            >
              <Icon size={20} /> {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-400 hover:text-red-400"
        >
          <LogOut size={20} /> Log out
        </button>
      </aside>

      <main className="flex-1 min-w-0 p-5 md:p-10 max-w-6xl mx-auto space-y-8">
        {/* Mobile nav */}
        <div className="flex md:hidden justify-between items-center">
          <span className="font-extrabold" style={display}>SkillMap AI</span>
          <div className="flex gap-4">
            {nav.slice(1).map(({ to, label, Icon }) => (
              <Link key={to} to={to} aria-label={label}><Icon size={20} /></Link>
            ))}
            <button onClick={handleLogout} aria-label="Log out"><LogOut size={20} /></button>
          </div>
        </div>

        <header>
          <h1 className="text-3xl md:text-4xl font-extrabold" style={display}>
            Welcome back, {user?.name || "Learner"}
          </h1>
          <p className="text-slate-400 mt-2">
            {loading
              ? "Loading your progress..."
              : `${completed} of ${allTasks.length} tasks done, ${overall}% of your journey.`}
          </p>
        </header>

        {error && (
          <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 px-4 py-3">{error}</p>
        )}

        {/* Hero: where you are on your path */}
        {!loading && (
          <section className="rounded-3xl p-6 md:p-8 bg-[#7c8cff] text-[#0f1326]">
            <h2 className="text-2xl font-extrabold" style={display}>
              {active ? active.title : "Where do you want to go?"}
            </h2>
            <p className="mt-2 font-medium">
              {active
                ? `Week ${currentWeek + 1} of ${weeks.length}${nextTitle ? `. Next up: ${nextTitle}` : ""}`
                : "Tell us your target role and we’ll plan the route."}
            </p>

            {active && (
              <ol className="flex items-center overflow-x-auto py-6">
                {weeks.map((week, i) => (
                  <li key={i} className="flex items-center flex-1 last:flex-none">
                    <span
                      title={`Week ${i + 1}`}
                      className={`shrink-0 grid place-items-center w-9 h-9 rounded-full text-sm font-semibold ${
                        isWeekDone(week)
                          ? "bg-[#0f1326] text-[#3ddc97]"
                          : i === currentWeek
                          ? "bg-[#ffc857] ring-4 ring-white"
                          : "bg-white/50"
                      }`}
                    >
                      {isWeekDone(week) ? <Check size={18} /> : i + 1}
                    </span>
                    {i < weeks.length - 1 && (
                      <span className="flex-1 min-w-5 border-t-4 border-dashed border-[#0f1326]/40" />
                    )}
                  </li>
                ))}
              </ol>
            )}

            <Link
              to={active ? `/roadmap/${active._id}` : "/create-roadmap"}
              className={`inline-flex items-center gap-2 bg-[#0f1326] text-white px-5 py-3 rounded-full font-semibold hover:bg-black ${active ? "" : "mt-5"}`}
            >
              {active ? "Continue learning" : "Create roadmap"} <ArrowRight size={18} />
            </Link>
          </section>
        )}

        {/* Streak + weekly activity */}
        <div className="grid lg:grid-cols-5 gap-5">
          <section className={`${panel} lg:col-span-2 p-6 flex flex-col justify-between gap-5`}>
            {stats.map(({ label, value, Icon, color }) => (
              <div key={label} className="flex items-center gap-4">
                <span className="p-3 rounded-2xl" style={{ background: `${color}22`, color }}>
                  <Icon size={24} />
                </span>
                <span className="text-slate-400 flex-1">{label}</span>
                <span className="text-3xl font-extrabold" style={display}>
                  {streakLoading ? "..." : value}
                </span>
              </div>
            ))}
          </section>

          <section className={`${panel} lg:col-span-3 p-6`}>
            <div className="flex justify-between items-baseline mb-4">
              <h2 className="text-xl font-extrabold" style={display}>This week</h2>
              <span className="text-slate-400 text-sm">{weeklyTotal} tasks completed</span>
            </div>
            {activityLoading || !activity.length ? (
              <p className="text-slate-400 text-center py-14">
                {activityLoading ? "Loading activity..." : "Complete a task to see your activity here."}
              </p>
            ) : (
              <div className="flex gap-2 sm:gap-4 h-48">
                {activity.map((a) => (
                  <div key={a.date} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs text-slate-300">{a.tasksCompleted}</span>
                    <div className="flex-1 w-full max-w-9 flex items-end rounded-full bg-[#0f1326] overflow-hidden">
                      <div
                        className="w-full rounded-full bg-[#3ddc97] transition-all duration-700"
                        style={{ height: `${(a.tasksCompleted / weeklyMax) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">{a.day}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Roadmaps */}
        <section id="my-roadmaps">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-extrabold" style={display}>
              My roadmaps ({roadmaps.length})
            </h2>
            <Link to="/create-roadmap" className="text-[#ffc857] hover:underline">
              Create new
            </Link>
          </div>

          {loading ? (
            <p className="text-slate-400 text-center py-10">Loading roadmaps...</p>
          ) : !roadmaps.length ? (
            <p className={`${panel} text-slate-400 text-center p-10`}>
              No roadmaps yet. Create your first one to get started.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {roadmaps.map((r) => {
                const pct = Math.min(100, Math.max(0, r.completedPct || 0));
                const color = pct >= 100 ? "#3ddc97" : pct > 0 ? "#ffc857" : "#7c8cff";
                return (
                  <article key={r._id} className={`${panel} p-5`}>
                    <div className="flex gap-4 items-center">
                      {/* Progress ring */}
                      <div
                        className="shrink-0 w-16 h-16 rounded-full grid place-items-center"
                        style={{ background: `conic-gradient(${color} ${pct}%, #2a3152 0)` }}
                      >
                        <span className="w-12 h-12 rounded-full bg-[#171c33] grid place-items-center text-sm font-semibold">
                          {pct}%
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-lg truncate">{r.title}</h3>
                        <p className="text-slate-400 text-sm truncate">{r.targetRole}</p>
                        <p className="text-sm" style={{ color }}>
                          {pct >= 100 ? "Completed" : pct > 0 ? "In progress" : "Not started"}, {r.totalWeeks} weeks
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <Link
                        to={`/roadmap/${r._id}`}
                        className="flex-1 text-center py-2 rounded-full bg-[#2a3152] hover:bg-[#7c8cff] hover:text-[#0f1326] font-semibold transition-colors"
                      >
                        View roadmap
                      </Link>
                      <button
                        onClick={() => handleDelete(r._id)}
                        disabled={deletingId === r._id}
                        aria-label="Delete roadmap"
                        className="px-4 rounded-full text-slate-400 hover:bg-red-500/15 hover:text-red-400 disabled:opacity-50"
                      >
                        {deletingId === r._id ? "..." : <Trash2 size={18} />}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;