const express = require("express");
const router = express.Router();

const {
  getStreak,
  getWeeklyActivity,
} = require("../controllers/streakController");

const protect = require("../middleware/authMiddleware");

router.get("/", protect, getStreak);
router.get("/activity", protect, getWeeklyActivity);

module.exports = router;
