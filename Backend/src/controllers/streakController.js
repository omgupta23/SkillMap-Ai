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

module.exports = { getStreak };
