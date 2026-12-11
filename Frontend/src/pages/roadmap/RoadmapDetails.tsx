
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Target,
} from "lucide-react";

import {
  getRoadmapById,
  updateTaskProgress,
} from "../../services/roadmapService";

function RoadmapDetails() {
  const { id } = useParams();

  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        if (!id) {
          setError("Invalid roadmap ID");
          return;
        }

        const response = await getRoadmapById(id);

        if (response.success) {
          setRoadmap(response.roadmap);
        } else {
          setError(response.message || "Roadmap not found");
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Failed to fetch roadmap"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, [id]);

  const handleTaskToggle = async (
    taskId: string,
    completed: boolean
  ) => {
    try {
      const response = await updateTaskProgress(
        id!,
        taskId,
        completed
      );

      if (response.success) {
        setRoadmap(response.roadmap);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to update task"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">
        Loading roadmap...
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="min-h-screen bg-slate-950 text-red-400 flex justify-center items-center">
        {error || "Roadmap not found"}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Roadmap Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
          <h1 className="text-3xl font-bold mb-4">
            {roadmap.title}
          </h1>

          <div className="flex flex-wrap gap-6 text-slate-400">
            <p className="flex items-center gap-2">
              <Target size={18} />
              {roadmap.targetRole}
            </p>

            <p className="flex items-center gap-2">
              <Clock size={18} />
              {roadmap.hoursPerWeek} hours/week
            </p>

            <p className="flex items-center gap-2">
              <BookOpen size={18} />
              {roadmap.totalWeeks} weeks
            </p>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">
              Overall Progress
            </h2>

            <span className="text-blue-400 font-bold">
              {roadmap.completedPct || 0}%
            </span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-3">
            <div
              className="bg-blue-500 h-3 rounded-full transition-all duration-500"
              style={{
                width: `${roadmap.completedPct || 0}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Completion Celebration */}
{roadmap.completedPct === 100 && (
  <div className="mt-6 bg-green-500/10 border border-green-500/30 rounded-2xl p-6 text-center">
    <div className="text-4xl mb-3">🎉</div>

    <h2 className="text-2xl font-bold text-green-400">
      Congratulations!
    </h2>

    <p className="text-slate-300 mt-2">
      You have successfully completed your career roadmap.
      Keep learning and growing!
    </p>

    <span className="inline-block mt-4 px-4 py-2 bg-green-500/20 text-green-400 rounded-full font-semibold">
      Roadmap Completed - 100%
    </span>
  </div>
)}

        {/* Weekly Learning Plan */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-6">
            Your Weekly Learning Plan
          </h2>

          <div className="space-y-6">
            {roadmap.weeks.map((week: any) => (
              <div
                key={week._id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
              >
                <div className="mb-4">
                  <p className="text-blue-400 text-sm font-medium">
                    Week {week.weekNumber}
                  </p>

                  <h3 className="text-xl font-semibold mt-1">
                    {week.theme}
                  </h3>
                </div>

                {/* Learning Goals */}
                <h4 className="font-semibold mb-3">
                  Learning Goals
                </h4>

                <ul className="list-disc list-inside text-slate-400 space-y-2 mb-6">
                  {week.goals.map(
                    (goal: string, index: number) => (
                      <li key={index}>{goal}</li>
                    )
                  )}
                </ul>

                {/* Tasks */}
                <h4 className="font-semibold mb-3">
                  Tasks
                </h4>

                <div className="space-y-3 mb-6">
                  {week.tasks.map((task: any) => (
                    <label
                      key={task._id}
                      className="flex items-start gap-3 p-3 bg-slate-800 rounded-lg cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={(e) =>
                          handleTaskToggle(
                            task._id,
                            e.target.checked
                          )
                        }
                        className="mt-1 w-4 h-4 accent-blue-500"
                      />

                      <span
                        className={
                          task.completed
                            ? "text-slate-500 line-through"
                            : "text-white"
                        }
                      >
                        {task.title}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Learning Resources */}
                <h4 className="font-semibold mb-3">
                  Learning Resources
                </h4>

                <div className="space-y-3">
                  {week.resources.map(
                    (resource: any, index: number) => (
                      <a
                        key={index}
                        href={resource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-800 hover:bg-slate-700 rounded-lg p-4 transition"
                      >
                        <p className="text-blue-400 font-medium">
                          {resource.title}
                        </p>

                        <p className="text-slate-400 text-sm mt-1">
                          {resource.type} • {resource.duration}
                        </p>
                      </a>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default RoadmapDetails;
