const express = require("express");
const router = express.Router();

const { getMe } = require("../controllers/authController");
const { updateProfile } = require("../controllers/profileController");
const protect = require("../middleware/authMiddleware");

router.get("/", protect, getMe);
router.put("/", protect, updateProfile);

module.exports = router;
