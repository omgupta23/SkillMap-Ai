const { z } = require("zod");

const roadmapSchema = z.object({
  targetRole: z.string().trim().min(2, "Target role is required"),

  currentSkills:z
  .array(z.string().trim().min(1))
  .min(1, "Add at least one skill")
  .max(30, "Maximum 30 skills allowed"),

  hoursPerWeek: z
    .number()
    .min(1, "Minimum 1 hour required")
    .max(168, "Invalid weekly study hours"),

  totalWeeks: z
    .number()
    .int()
    .min(1, "Minimum 1 week required")
    .max(104, "Maximum 2 years allowed"),
});

module.exports = { roadmapSchema };
