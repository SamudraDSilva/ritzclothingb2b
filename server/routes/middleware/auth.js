const jwt = require("jsonwebtoken");
const User = require("../../models/User");

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Use 'sub' field from JWT token (standard JWT claim)
      const userId = decoded.sub || decoded.userId;

      const user = await User.findById(userId);

      if (!user) {
        return res.status(403).json({
          success: false,
          message: "User not found",
        });
      }

      req.user = user;
      next();
    } catch (jwtError) {
      console.error("JWT verification failed:", jwtError.message);
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};

const requireUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Use 'sub' field from JWT token (standard JWT claim)
      const userId = decoded.sub || decoded.userId;

      const user = await User.findById(userId);

      if (!user) {
        return res.status(403).json({
          success: false,
          message: "User not found",
        });
      }

      req.user = user;
      next();
    } catch (jwtError) {
      console.error("JWT verification failed:", jwtError.message);
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    // First check if user is authenticated
    await requireUser(req, res, () => {
      // Then check if user is admin
      if (req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Admin access required",
        });
      }
      next();
    });
  } catch (error) {
    console.error("Admin middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Authorization error",
    });
  }
};

module.exports = {
  requireUser,
  requireAdmin,
  requireAuth,
};