const express = require("express");
const UserService = require("../services/userService.js");
const { requireUser } = require("./middleware/auth.js");

const router = express.Router();
console.log("requireUser is:", requireUser);

// Get user profile
router.get("/", requireUser, async (req, res) => {
  try {
    console.log(`Fetching profile for user: ${req.user._id}`);
    const user = await UserService.get(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    console.error(`Error fetching user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update user profile
router.put("/", requireUser, async (req, res) => {
  try {
    console.log(`Updating profile for user: ${req.user._id}`);
    const updatedUser = await UserService.update(req.user._id, req.body);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: updatedUser,
    });
  } catch (error) {
    console.error(`Error updating user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get user statistics
router.get("/stats", requireUser, async (req, res) => {
  try {
    console.log(`Fetching stats for user: ${req.user._id}`);
    const stats = await UserService.getStats(req.user._id);

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error(`Error fetching user stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
