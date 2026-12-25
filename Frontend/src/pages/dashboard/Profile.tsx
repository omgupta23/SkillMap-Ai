import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit, LayoutDashboard, Plus, User, LogOut, Mail, Edit2,
  CalendarDays, Crown, Loader2, Flame, Trophy, Map as MapIcon,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getProfile, updateProfile } from "../../services/profileService";
import { getMyRoadmaps } from "../../services/roadmapService";
import { getStreak } from "../../services/streakService";

const panel = "rounded-3xl border border-[#2a3152] bg-[#171c33]";
const display = { fontFamily: "'Bricolage Grotesque', sans-serif" };
const input =
  "w-full mt-2 bg-[#0f1326] border border-[#2a3152] rounded-2xl px-4 py-3 text-white outline-none focus:border-[#7c8cff]";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalRoadmaps: 0, currentStreak: 0, longestStreak: 0, totalActiveDays: 0,
  });

  useEffect(() => {
    getProfile()
      .then((res: any) => res.success && setProfile(res.user))
      .catch((err: any) =>
        setError(err.response?.data?.message || "Failed to load profile"))
      .finally(() => setLoading(false));

    Promise.all([getMyRoadmaps(), getStreak()])
      .then(([r, s]: any[]) =>
        setStats({
          totalRoadmaps: r.roadmaps?.length || 0,
          currentStreak: s.streak?.currentStreak || 0,
          longestStreak: s.streak?.longestStreak || 0,
          totalActiveDays: s.streak?.totalActiveDays || 0,
        }))
      .catch((err: any) => console.error("Failed to load statistics:", err));
  }, []);

  const startEditing = () => {
    setName(profile?.name || "");
    setAvatar(profile?.avatar || "");
    setError("");
    setMessage("");
    setEditing(true);
  };

  const handleSave = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const res = await updateProfile({ name: name.trim(), avatar: avatar.trim() });
      if (res.success) {
        setProfile(res.user);
        setEditing(false);
        setMessage("Profile saved");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Unable to logout:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1326] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#7c8cff]" size={35} />
      </div>
    );
  }

  const displayName = profile?.name || user?.name || "Learner";
  const photo = editing ? avatar.trim() : profile?.avatar;

  const nav = [
    { to: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/create-roadmap", label: "Create roadmap", Icon: Plus },
    { to: "/profile", label: "My profile", Icon: User },
  ];

  const tiles = [
    { label: "Roadmaps", value: stats.totalRoadmaps, Icon: MapIcon, color: "#7c8cff" },
    { label: "Current streak", value: stats.currentStreak, Icon: Flame, color: "#ffc857" },
    { label: "Longest streak", value: stats.longestStreak, Icon: Trophy, color: "#ff8fab" },
    { label: "Active days", value: stats.totalActiveDays, Icon: CalendarDays, color: "#3ddc97" },
  ];

  const details = [
    { label: "Email", value: profile?.email || user?.email, Icon: Mail },
    { label: "Plan", value: profile?.plan || "free", Icon: Crown },
    {
      label: "Member since",
      value: profile?.createdAt
        ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
            day: "numeric", month: "long", year: "numeric",
          })
        : "Not available",
      Icon: CalendarDays,
    },
  ];

  return (
    <div
      className="min-h-screen bg-[#0f1326] text-white flex"
      style={{ fontFamily: "'Figtree', sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;500;600&display=swap');`}</style>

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
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${
                to === "/profile"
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
          className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400"
        >
          <LogOut size={20} /> Log out
        </button>
      </aside>

      <main className="flex-1 min-w-0 p-5 md:p-10 max-w-4xl mx-auto space-y-6">
        <div className="flex md:hidden justify-between items-center">
          <span className="font-extrabold" style={display}>SkillMap AI</span>
          <div className="flex gap-4">
            {nav.slice(0, 2).map(({ to, label, Icon }) => (
              <Link key={to} to={to} aria-label={label}><Icon size={20} /></Link>
            ))}
            <button onClick={handleLogout} aria-label="Log out"><LogOut size={20} /></button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 px-4 py-3">{error}</p>
        )}
        {message && (
          <p role="status" className="rounded-2xl bg-[#3ddc97]/10 text-[#3ddc97] px-4 py-3">{message}</p>
        )}

        {/* Identity card */}
        <section className={`${panel} overflow-hidden`}>
          <div className="h-28 bg-[#7c8cff]" />
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div
                className="-mt-12 w-24 h-24 shrink-0 rounded-full border-4 border-[#171c33] bg-[#ffc857] text-[#0f1326] grid place-items-center overflow-hidden text-4xl font-extrabold"
                style={display}
              >
                {photo ? (
                  <img src={photo} alt="Your avatar" className="w-full h-full object-cover" />
                ) : (
                  displayName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl font-extrabold break-words" style={display}>
                  {displayName}
                </h1>
                <p className="text-slate-400 truncate">{profile?.email || user?.email}</p>
              </div>
              {!editing && (
                <button
                  onClick={startEditing}
                  className="flex items-center justify-center gap-2 bg-[#2a3152] hover:bg-[#7c8cff] hover:text-[#0f1326] px-5 py-3 rounded-full font-semibold"
                >
                  <Edit2 size={17} /> Edit profile
                </button>
              )}
            </div>

            {editing && (
              <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-[#2a3152] space-y-4">
                <label className="block text-slate-400">
                  Full name
                  <input className={input} value={name} autoFocus onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="block text-slate-400">
                  Photo link (optional)
                  <input
                    className={input}
                    type="url"
                    placeholder="https://example.com/photo.jpg"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                  />
                </label>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-[#ffc857] text-[#0f1326] px-6 py-3 rounded-full font-semibold disabled:opacity-50"
                  >
                    {saving && <Loader2 size={17} className="animate-spin" />}
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => { setEditing(false); setError(""); }}
                    className="px-6 py-3 rounded-full text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map(({ label, value, Icon, color }) => (
            <div key={label} className={`${panel} p-5`}>
              <Icon size={24} style={{ color }} />
              <p className="text-3xl font-extrabold mt-3" style={display}>{value}</p>
              <p className="text-slate-400 text-sm">{label}</p>
            </div>
          ))}
        </section>

        <section className={`${panel} p-6`}>
          <h2 className="text-xl font-extrabold mb-2" style={display}>Account</h2>
          <dl className="divide-y divide-[#2a3152]">
            {details.map(({ label, value, Icon }) => (
              <div key={label} className="flex flex-wrap items-center gap-3 py-4">
                <Icon className="text-[#7c8cff]" size={20} />
                <dt className="text-slate-400 flex-1">{label}</dt>
                <dd className={`font-medium break-all ${label === "Plan" ? "capitalize" : ""}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}

export default Profile;