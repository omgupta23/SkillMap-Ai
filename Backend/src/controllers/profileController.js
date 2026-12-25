const User = require("../models/User");

const updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || name.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters",
      });
    }

    if (avatar !== undefined && typeof avatar !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid avatar",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

module.exports = { updateProfile };
