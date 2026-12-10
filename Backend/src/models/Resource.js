const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["video"],
      default: "video",
    },

    topic: {
      type: String,
      required: true,
      trim: true,
    },

    isFree: {
      type: Boolean,
      default: true,
    },

    platform: {
      type: String,
      required: true,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const Resource = mongoose.model("Resource", resourceSchema);

module.exports = Resource;
