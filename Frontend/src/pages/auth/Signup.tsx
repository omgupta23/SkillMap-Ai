import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BrainCircuit, Eye, EyeOff, Loader2 } from "lucide-react";

import { signupUser } from "../../services/authService";

const display = { fontFamily: "'Bricolage Grotesque', sans-serif" };
const input =
  "w-full mt-2 bg-[#171c33] border border-[#2a3152] rounded-2xl px-4 py-3 text-white outline-none focus:border-[#7c8cff] focus:ring-2 focus:ring-[#7c8cff]/40";

const steps = [
  "Create your account",
  "Tell us your target role",
  "Follow your week-by-week plan",
];

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await signupUser({ name, email, password });

      if (response.success) {
        navigate("/login");
      } else {
        setError(response.message || "Signup failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen grid lg:grid-cols-2 bg-[#0f1326] text-white"
      style={{ fontFamily: "'Figtree', sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;500;600&display=swap');`}</style>

      {/* Left: the route starts here */}
      <aside className="hidden lg:flex flex-col justify-between p-14 bg-[#7c8cff] text-[#0f1326]">
        <div className="flex items-center gap-2 text-xl font-extrabold" style={display}>
          <BrainCircuit size={30} /> SkillMap AI
        </div>

        <div>
          <h2 className="text-5xl font-extrabold leading-tight max-w-md" style={display}>
            Start your route today
          </h2>
          <ol className="mt-10">
            {steps.map((step, i) => (
              <li key={step} className="relative flex items-center gap-4 pb-10 last:pb-0">
                {i < steps.length - 1 && (
                  <span className="absolute left-5 top-10 bottom-0 border-l-4 border-dashed border-[#0f1326]/40 -translate-x-1/2" />
                )}
                <span
                  className={`w-10 h-10 shrink-0 rounded-full grid place-items-center font-semibold ${
                    i === 0 ? "bg-[#ffc857] ring-4 ring-white" : "bg-white/50"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="text-lg font-semibold">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="font-medium">Your goal, broken into weekly steps.</p>
      </aside>

      {/* Right: form */}
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="flex lg:hidden items-center gap-2 mb-10 text-xl font-extrabold" style={display}>
            <BrainCircuit className="text-[#ffc857]" size={30} /> SkillMap AI
          </div>

          <h1 className="text-4xl font-extrabold" style={display}>Create account</h1>
          <p className="text-slate-400 mt-2 mb-8">Build your career roadmap with AI.</p>

          {error && (
            <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 px-4 py-3 mb-5">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block text-slate-300">
              Full name
              <input
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={input}
              />
            </label>

            <label className="block text-slate-300">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={input}
              />
            </label>

            <div>
              <label htmlFor="password" className="text-slate-300">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className={`${input} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 translate-y-[-25%] text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#ffc857] text-[#0f1326] py-3 rounded-full font-semibold hover:brightness-110 disabled:opacity-60"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Creating account...</>
              ) : (
                <>Create account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-slate-400 text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-[#ffc857] font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Signup;