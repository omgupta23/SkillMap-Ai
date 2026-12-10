const mongoose = require("mongoose");

// Task Schema
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    completed: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true },
);

// Resource embedded inside a week
const roadmapResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      default: "video",
    },

    duration: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

// Week Schema
const weekSchema = new mongoose.Schema(
  {
    weekNumber: {
      type: Number,
      required: true,
    },

    theme: {
      type: String,
      required: true,
    },

    goals: {
      type: [String],
      default: [],
    },

    tasks: {
      type: [taskSchema],
      default: [],
    },

    resources: {
      type: [roadmapResourceSchema],
      default: [],
    },

    skills: {
      type: [String],
      default: [],
    },

    completed: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true },
);

// Main Roadmap Schema
const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    targetRole: {
      type: String,
      required: true,
      trim: true,
    },

    currentSkills: {
      type: [String],
      default: [],
    },

    hoursPerWeek: {
      type: Number,
      required: true,
      min: 1,
    },

    totalWeeks: {
      type: Number,
      required: true,
      min: 1,
    },

    weeks: {
      type: [weekSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["active", "completed", "archived"],
      default: "active",
    },

    completedPct: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  },
);

const Roadmap = mongoose.model("Roadmap", roadmapSchema);

module.exports = Roadmap;
