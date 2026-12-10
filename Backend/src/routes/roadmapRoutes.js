const express = require("express");

const router = express.Router();

const {
  generateRoadmap,
  getMyRoadmaps,
  getRoadmapById,
  updateTaskProgress,
  updateWeekProgress,
  deleteRoadmap,
} = require("../controllers/roadmapController");

const protect = require("../middleware/authMiddleware");

router.post("/generate", protect, generateRoadmap);

router.get("/my", protect, getMyRoadmaps);

router.get("/:id", protect, getRoadmapById);

router.patch("/:id/tasks/:taskId", protect, updateTaskProgress);

router.patch("/:id/weeks/:weekId", protect, updateWeekProgress);

router.delete("/:id", protect, deleteRoadmap);

module.exports = router;
