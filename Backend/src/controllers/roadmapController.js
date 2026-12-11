const Roadmap = require("../models/Roadmap");
const User = require("../models/User");
const { roadmapSchema } = require("../validators/roadmapValidator");
const geminiClient = require("../config/gemini");
const { updateStreak, getDateKey } = require("../utils/streakUtils");

const mongoose = require("mongoose");

const generateRoadmap = async (req, res) => {
  try {
    const validation = roadmapSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const { targetRole, currentSkills, hoursPerWeek, totalWeeks } =
      validation.data;

    const ai = await geminiClient;

    const prompt = `
You are an expert career mentor and technical educator.

Create a personalized career roadmap based on these details:

Target Role: ${targetRole}
Current Skills: ${currentSkills.join(", ")}
Study Hours Per Week: ${hoursPerWeek}
Total Duration: ${totalWeeks} weeks

Generate a practical weekly learning roadmap.

Return ONLY valid JSON in this exact structure:

{
  "title": "Career Roadmap Title",
  "weeks": [
    {
      "weekNumber": 1,
      "theme": "HTML Fundamentals",
      "goals": ["Understand HTML basics"],
      "tasks": [
        {
          "title": "Learn HTML structure",
          "description": "Study HTML elements and document structure"
        }
      ],
      "resources": [
        {
          "title": "MDN HTML Guide",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTML",
          "type": "documentation",
          "duration": "2 hours"
        }
      ],
      "skills": ["HTML"]
    }
  ]
}

Important:
- Generate exactly ${totalWeeks} weeks.
- Keep the difficulty appropriate for the user's current skills.
- Distribute learning according to ${hoursPerWeek} hours per week.
- Include practical projects and exercises.
- Use real, relevant learning resource URLs.
- Return JSON only, without Markdown code fences.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const generatedText = response.text;

    const cleanedText = generatedText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const generatedRoadmap = JSON.parse(cleanedText);

    const savedRoadmap = await Roadmap.create({
      userId: req.user.id,
      title: generatedRoadmap.title,
      targetRole,
      currentSkills,
      hoursPerWeek,
      totalWeeks,
      weeks: generatedRoadmap.weeks,
    });

    return res.status(201).json({
      success: true,
      message: "Career roadmap generated successfully",
      roadmap: savedRoadmap,
    });
  } catch (error) {
    console.error("Generate Roadmap Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate roadmap",
    });
  }
};

const getMyRoadmaps = async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: roadmaps.length,
      roadmaps,
    });
  } catch (error) {
    console.error("Get Roadmaps Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch roadmaps",
    });
  }
};

const getRoadmapById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID",
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found",
      });
    }

    return res.status(200).json({
      success: true,
      roadmap,
    });
  } catch (error) {
    console.error("Get Roadmap Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch roadmap",
    });
  }
};

const updateTaskProgress = async (req, res) => {
  try {
    const { id, taskId } = req.params;
    const { completed } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be a boolean",
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found",
      });
    }

    let taskFound = false;
    let newlyCompleted = false;

    for (const week of roadmap.weeks) {
      const task = week.tasks.id(taskId);

      if (task) {
        newlyCompleted = completed && !task.completed;

        task.completed = completed;
        task.completedAt = completed ? new Date() : null;

        taskFound = true;
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    calculateProgress(roadmap);
    await roadmap.save();

    if (newlyCompleted) {
      const user = await User.findById(req.user.id);

      if (!user) {
        throw new Error("User not found");
      }

      const today = getDateKey();

      const todayActivity = user.activityHistory.find(
        (activity) => activity.date === today,
      );

      if (todayActivity) {
        todayActivity.tasksCompleted += 1;
      } else {
        user.activityHistory.push({
          date: today,
          tasksCompleted: 1,
        });
      }

      await updateStreak(user);
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: "Task progress updated successfully",
      roadmap,
    });
  } catch (error) {
    console.error("Update Task Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update task progress",
    });
  }
};

const updateWeekProgress = async (req, res) => {
  try {
    const { id, weekId } = req.params;
    const { completed } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(weekId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid week ID",
      });
    }

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be a boolean",
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found",
      });
    }

    const week = roadmap.weeks.id(weekId);

    if (!week) {
      return res.status(404).json({
        success: false,
        message: "Week not found",
      });
    }

    if (completed && week.tasks.some((task) => !task.completed)) {
      return res.status(400).json({
        success: false,
        message: "Complete all tasks before completing this week",
      });
    }

    week.completed = completed;
    week.completedAt = completed ? new Date() : null;

    calculateProgress(roadmap);
    await roadmap.save();

    return res.status(200).json({
      success: true,
      message: "Week progress updated successfully",
      roadmap,
    });
  } catch (error) {
    console.error("Update Week Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update week progress",
    });
  }
};

const deleteRoadmap = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID",
      });
    }

    const roadmap = await Roadmap.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Roadmap deleted successfully",
    });
  } catch (error) {
    console.error("Delete Roadmap Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete roadmap",
    });
  }
};

const calculateProgress = (roadmap) => {
  let totalTasks = 0;
  let completedTasks = 0;

  roadmap.weeks.forEach((week) => {
    week.tasks.forEach((task) => {
      totalTasks++;

      if (task.completed) {
        completedTasks++;
      }
    });

    const allTasksCompleted =
      week.tasks.length > 0 && week.tasks.every((task) => task.completed);

    week.completed = allTasksCompleted;
    week.completedAt = allTasksCompleted
      ? week.completedAt || new Date()
      : null;
  });

  const completedPct =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  roadmap.completedPct = completedPct;

  roadmap.status =
    completedPct === 100 && totalTasks > 0 ? "completed" : "active";

  return completedPct;
};

module.exports = {
  generateRoadmap,
  getMyRoadmaps,
  getRoadmapById,
  updateTaskProgress,
  updateWeekProgress,
  deleteRoadmap,
};
