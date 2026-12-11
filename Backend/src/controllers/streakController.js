const User = require("../models/User");
const { getDateKey } = require("../utils/streakUtils");

const getStreak = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "currentStreak longestStreak totalActiveDays lastActivityDate",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const today = getDateKey();

    const yesterdayDate = new Date(`${today}T00:00:00.000Z`);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);

    const yesterday = yesterdayDate.toISOString().split("T")[0];

    let currentStreak = user.currentStreak;

    if (
      user.lastActivityDate !== today &&
      user.lastActivityDate !== yesterday
    ) {
      currentStreak = 0;
    }

    return res.status(200).json({
      success: true,
      streak: {
        currentStreak,
        longestStreak: user.longestStreak,
        totalActiveDays: user.totalActiveDays,
        lastActivityDate: user.lastActivityDate,
      },
    });
  } catch (error) {
    console.error("Get Streak Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch streak",
    });
  }
};

const getWeeklyActivity = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("activityHistory");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const today = getDateKey();
    const todayDate = new Date(`${today}T00:00:00.000Z`);

    const dayOfWeek = todayDate.getUTCDay();
    const daysFromMonday = (dayOfWeek + 6) % 7;

    const monday = new Date(todayDate);
    monday.setUTCDate(monday.getUTCDate() - daysFromMonday);

    const activity = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setUTCDate(date.getUTCDate() + i);

      const dateKey = date.toISOString().split("T")[0];

      const existingActivity = user.activityHistory.find(
        (item) => item.date === dateKey,
      );

      activity.push({
        date: dateKey,
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        tasksCompleted: existingActivity ? existingActivity.tasksCompleted : 0,
      });
    }

    return res.status(200).json({
      success: true,
      activity,
    });
  } catch (error) {
    console.error("Get Weekly Activity Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch weekly activity",
    });
  }
};

module.exports = {
  getStreak,
  getWeeklyActivity,
};
