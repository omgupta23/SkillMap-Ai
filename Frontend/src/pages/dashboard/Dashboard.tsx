
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  LayoutDashboard,
  Map,
  Plus,
  LogOut,
  User,
  Target,
  TrendingUp,
  CheckCircle,
  Trash2,
  Clock,
  Flame,
  Trophy,
  CalendarDays,
  BarChart3,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getMyRoadmaps,
  deleteRoadmap,
} from "../../services/roadmapService";
import {
  getStreak,
  getWeeklyActivity,
} from "../../services/streakService";

interface Activity {
  date: string;
  day: string;
  tasksCompleted: number;
}

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const [streak, setStreak] = useState({
    currentStreak: 0,
    longestStreak: 0,
    totalActiveDays: 0,
  });

  const [streakLoading, setStreakLoading] = useState(true);

  const [activity, setActivity] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  const fetchRoadmaps = async () => {
    try {
      setError("");

      const response = await getMyRoadmaps();

      if (response.success) {
        setRoadmaps(response.roadmaps || []);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to fetch roadmaps"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchStreak = async () => {
    try {
      const response = await getStreak();

      if (response.success && response.streak) {
        setStreak(response.streak);
      }
    } catch (err) {
      console.error("Failed to fetch streak:", err);
    } finally {
      setStreakLoading(false);
    }
  };

  const fetchActivity = async () => {
    try {
      const response = await getWeeklyActivity();

      if (response.success) {
        setActivity(response.activity || []);
      }
    } catch (err) {
      console.error("Failed to fetch weekly activity:", err);
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
    fetchStreak();
    fetchActivity();
  }, []);

  // Dashboard Statistics
  const totalRoadmaps = roadmaps.length;

  const completedTasks = roadmaps.reduce(
    (total, roadmap) =>
      total +
      (roadmap.weeks || []).reduce(
        (weekTotal: number, week: any) =>
          weekTotal +
          (week.tasks || []).filter(
            (task: any) => task.completed
          ).length,
        0
      ),
    0
  );

  const totalTasks = roadmaps.reduce(
    (total, roadmap) =>
      total +
      (roadmap.weeks || []).reduce(
        (weekTotal: number, week: any) =>
          weekTotal + (week.tasks || []).length,
        0
      ),
    0
  );

  const learningProgress =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const totalWeeklyTasks = activity.reduce(
    (total, item) => total + item.tasksCompleted,
    0
  );

  const maxWeeklyTasks = Math.max(
    ...activity.map((item) => item.tasksCompleted),
    0
  );

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      console.error("Unable to logout");
    }
  };

  // Delete Roadmap
  const handleDeleteRoadmap = async (roadmapId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this roadmap?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(roadmapId);

      const response = await deleteRoadmap(roadmapId);

      if (response.success) {
        setRoadmaps((prev) =>
          prev.filter((roadmap) => roadmap._id !== roadmapId)
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to delete roadmap"
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-2 mb-10">
          <BrainCircuit className="text-blue-500" size={30} />
          <h1 className="text-xl font-bold">SkillMap AI</h1>
        </div>

        <nav className="space-y-3 flex-1">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 p-3 rounded-lg bg-blue-600"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link
            to="/create-roadmap"
            className="flex items-center gap-3 p-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Plus size={20} />
            Create Roadmap
          </Link>

          <a
            href="#my-roadmaps"
            className="flex items-center gap-3 p-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Map size={20} />
            My Roadmaps
          </a>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 p-3 text-red-400 hover:bg-slate-800 rounded-lg"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-bold">
              Welcome back, {user?.name || "Learner"}!
            </h2>

            <p className="text-slate-400 mt-2">
              Let's continue building your career.
            </p>
          </div>

          <div className="bg-slate-800 p-3 rounded-full">
            <User className="text-blue-400" />
          </div>
        </header>

        {/* Create Roadmap Banner */}
        <section className="bg-gradient-to-r from-blue-700 to-indigo-600 p-8 rounded-2xl mb-8">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold mb-3">
              Build Your Career Roadmap with AI
            </h2>

            <p className="text-blue-100 mb-6">
              Get a personalized learning path based on your
              skills, goals and available time.
            </p>

            <Link
              to="/create-roadmap"
              className="inline-flex items-center gap-2 bg-white text-blue-700 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50"
            >
              <Plus size={18} />
              Create New Roadmap
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <Map className="text-blue-400 mb-4" size={28} />
            <p className="text-slate-400">Total Roadmaps</p>
            <h3 className="text-3xl font-bold mt-2">
              {totalRoadmaps}
            </h3>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <CheckCircle className="text-green-400 mb-4" size={28} />
            <p className="text-slate-400">Completed Tasks</p>
            <h3 className="text-3xl font-bold mt-2">
              {completedTasks}
            </h3>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <TrendingUp className="text-purple-400 mb-4" size={28} />
            <p className="text-slate-400">Learning Progress</p>
            <h3 className="text-3xl font-bold mt-2">
              {learningProgress}%
            </h3>
          </div>
        </section>

        {/* Learning Streak */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5">
            <Flame className="text-orange-400" size={25} />
            <h2 className="text-xl font-bold">
              Your Learning Streak
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <Flame className="text-orange-400 mb-4" size={30} />

              <p className="text-slate-400">Current Streak</p>

              <h3 className="text-3xl font-bold mt-2">
                {streakLoading ? "..." : streak.currentStreak}
                <span className="text-base text-slate-400 ml-2">
                  Days
                </span>
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Keep learning every day!
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <Trophy className="text-yellow-400 mb-4" size={30} />

              <p className="text-slate-400">Longest Streak</p>

              <h3 className="text-3xl font-bold mt-2">
                {streakLoading ? "..." : streak.longestStreak}
                <span className="text-base text-slate-400 ml-2">
                  Days
                </span>
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Your personal best!
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <CalendarDays className="text-blue-400 mb-4" size={30} />

              <p className="text-slate-400">Total Active Days</p>

              <h3 className="text-3xl font-bold mt-2">
                {streakLoading ? "..." : streak.totalActiveDays}
                <span className="text-base text-slate-400 ml-2">
                  Days
                </span>
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Total days you have been active.
              </p>
            </div>
          </div>
        </section>

        {/* Weekly Learning Activity */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
            <div className="flex items-center gap-3">
              <BarChart3 className="text-blue-400" size={26} />
              <div>
                <h2 className="text-xl font-bold">
                  Weekly Learning Activity
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Your daily task completion this week
                </p>
              </div>
            </div>

            <div className="bg-blue-500/10 text-blue-400 px-4 py-2 rounded-lg text-sm font-semibold">
              {activityLoading ? "..." : `${totalWeeklyTasks} Tasks This Week`}
            </div>
          </div>

          {activityLoading ? (
            <p className="text-center text-slate-400 py-10">
              Loading weekly activity...
            </p>
          ) : activity.length === 0 ? (
            <p className="text-center text-slate-400 py-10">
              No activity data available.
            </p>
          ) : (
            <div>
              <div className="grid grid-cols-7 gap-2 sm:gap-5 items-end h-52">
                {activity.map((item) => {
                  const barHeight =
                    maxWeeklyTasks === 0
                      ? 4
                      : Math.max(
                          (item.tasksCompleted / maxWeeklyTasks) * 100,
                          item.tasksCompleted > 0 ? 8 : 4
                        );

                  return (
                    <div
                      key={item.date}
                      className="flex flex-col items-center justify-end h-full"
                    >
                      <span className="text-xs text-slate-300 mb-2">
                        {item.tasksCompleted}
                      </span>

                      <div className="w-full flex-1 flex items-end justify-center">
                        <div
                          className="w-full max-w-10 bg-slate-800 rounded-t-lg overflow-hidden flex items-end"
                          style={{ height: "100%" }}
                        >
                          <div
                            className="w-full bg-blue-500 rounded-t-lg transition-all duration-500 hover:bg-blue-400"
                            style={{
                              height: `${barHeight}%`,
                            }}
                            title={`${item.tasksCompleted} tasks completed`}
                          />
                        </div>
                      </div>

                      <span className="text-xs sm:text-sm text-slate-400 mt-3">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-800 mt-5 pt-4 flex justify-between items-center text-sm">
                <span className="text-slate-500">
                  Monday – Sunday
                </span>

                <span className="text-slate-400">
                  Total: {totalWeeklyTasks} tasks completed
                </span>
              </div>
            </div>
          )}
        </section>

        {/* My Roadmaps */}
        <section
          id="my-roadmaps"
          className="bg-slate-900 border border-slate-800 rounded-xl p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">My Roadmaps</h2>

            <Link
              to="/create-roadmap"
              className="text-blue-400 hover:underline"
            >
              Create New
            </Link>
          </div>

          {loading ? (
            <p className="text-center text-slate-400 py-10">
              Loading roadmaps...
            </p>
          ) : error && roadmaps.length === 0 ? (
            <p className="text-center text-red-400 py-10">
              {error}
            </p>
          ) : roadmaps.length === 0 ? (
            <div className="text-center py-12">
              <Target
                size={45}
                className="mx-auto text-slate-600 mb-4"
              />

              <h3 className="text-lg font-semibold">
                No Roadmaps Yet
              </h3>

              <p className="text-slate-400 mt-2">
                Create your first AI-powered career roadmap.
              </p>

              <Link
                to="/create-roadmap"
                className="inline-block mt-5 bg-blue-600 px-5 py-3 rounded-lg hover:bg-blue-700"
              >
                Get Started
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {roadmaps.map((roadmap) => {
                const progress = roadmap.completedPct || 0;

                const status =
                  progress >= 100
                    ? "Completed"
                    : progress > 0
                    ? "In Progress"
                    : "Not Started";

                return (
                  <div
                    key={roadmap._id}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5"
                  >
                    <h3 className="text-lg font-semibold mb-2">
                      {roadmap.title}
                    </h3>

                    <p className="text-slate-400 text-sm mb-4">
                      Target Role: {roadmap.targetRole}
                    </p>

                    <div className="mb-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          status === "Completed"
                            ? "bg-green-500/10 text-green-400"
                            : status === "In Progress"
                            ? "bg-blue-500/10 text-blue-400"
                            : "bg-slate-700 text-slate-400"
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm text-slate-400 mb-2">
                      <span className="flex items-center gap-1">
                        <Clock size={15} />
                        {roadmap.totalWeeks} Weeks
                      </span>

                      <span>{progress}% Complete</span>
                    </div>

                    <div className="w-full bg-slate-700 rounded-full h-2 mb-5">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.max(0, progress))}%`,
                        }}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Link
                        to={`/roadmap/${roadmap._id}`}
                        className="flex-1 text-center bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-medium"
                      >
                        View Roadmap
                      </Link>

                      <button
                        onClick={() =>
                          handleDeleteRoadmap(roadmap._id)
                        }
                        disabled={deletingId === roadmap._id}
                        className="px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                        title="Delete Roadmap"
                      >
                        {deletingId === roadmap._id ? (
                          "..."
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  </div>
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
