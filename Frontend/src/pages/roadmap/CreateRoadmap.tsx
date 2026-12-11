import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BrainCircuit, Sparkles } from "lucide-react";
import { generateRoadmap } from "../../services/roadmapService";

function CreateRoadmap() {
  const [targetRole, setTargetRole] = useState("");
  const [currentSkills, setCurrentSkills] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [totalWeeks, setTotalWeeks] = useState(12);
  const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const navigate = useNavigate();

 const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  setLoading(true);
  setError("");

  const roadmapData = {
    targetRole,
    currentSkills: currentSkills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    hoursPerWeek,
    totalWeeks,
  };

  try {
    const response = await generateRoadmap(roadmapData);

    if (response.success && response.roadmap?._id) {
      navigate(`/roadmap/${response.roadmap._id}`);
    } else {
      setError(response.message || "Failed to generate roadmap.");
    }
  } catch (err: any) {
    setError(
      err.response?.data?.message || "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">

      <div className="max-w-3xl mx-auto">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="text-center mb-10">

          <div className="flex justify-center mb-4">
            <BrainCircuit size={45} className="text-blue-500" />
          </div>

          <h1 className="text-3xl md:text-4xl font-bold">
            Create Your Career Roadmap
          </h1>

          <p className="text-slate-400 mt-3">
            Let AI build a personalized learning path for your career goals.
          </p>

        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6"
        >

          {/* Target Role */}
          <div>
            <label className="block text-slate-300 mb-2 font-medium">
              What role do you want to achieve?
            </label>

            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer"
              required
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          {/* Current Skills */}
          <div>
            <label className="block text-slate-300 mb-2 font-medium">
              What skills do you already have?
            </label>

            <textarea
              value={currentSkills}
              onChange={(e) => setCurrentSkills(e.target.value)}
              placeholder="e.g. JavaScript, React, Node.js, MongoDB"
              rows={4}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg outline-none focus:border-blue-500 resize-none"
            />

            <p className="text-xs text-slate-500 mt-2">
              Separate your skills using commas.
            </p>
          </div>

          {/* Weekly Hours */}
          <div>
            <label className="block text-slate-300 mb-3 font-medium">
              How many hours can you study per week?
            </label>

            <input
              type="number"
              min="1"
              max="168"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              required
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-slate-300 mb-3 font-medium">
              Select your roadmap duration
            </label>

            <select
              value={totalWeeks}
              onChange={(e) => setTotalWeeks(Number(e.target.value))}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg outline-none focus:border-blue-500"
            >
              <option value={4}>4 Weeks</option>
              <option value={8}>8 Weeks</option>
              <option value={12}>12 Weeks</option>
              <option value={16}>16 Weeks</option>
              <option value={24}>24 Weeks</option>
              <option value={36}>36 Weeks</option>
              <option value={52}>52 Weeks</option>
            </select>
          </div>

          {/* Submit */}
         {error && (
  <p className="text-red-400 text-sm text-center">
    {error}
  </p>
)}

<button
  type="submit"
  disabled={loading}
  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed p-4 rounded-lg font-semibold transition"
>
  <Sparkles size={20} />
  {loading ? "Generating Roadmap..." : "Generate AI Roadmap"}
</button>

        </form>

      </div>

    </div>
  );
}

export default CreateRoadmap;
