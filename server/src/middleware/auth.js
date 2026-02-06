const jwt = require("jsonwebtoken");
const { User, RefreshToken } = require("../models");
const { AppError } = require("./errorHandler");

// ─── Authenticate JWT ───────────────────────────────────
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Access denied. No token provided.", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active) {
      throw new AppError("User not found or deactivated.", 401);
    }

    // Update last active
    user.last_active_at = new Date();
    await user.save({ silent: true });

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token expired. Please refresh.", 401));
    }
    next(new AppError("Invalid token.", 401));
  }
};

// ─── Authorize Roles ────────────────────────────────────
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Insufficient permissions.", 403));
    }
    next();
  };
};

// ─── Optional Auth (for public routes that benefit from user context) ──
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);
      if (user && user.is_active) {
        req.user = user;
        req.userId = user.id;
      }
    }
  } catch (e) {
    // Silently ignore auth errors for optional auth
  }
  next();
};

module.exports = { authenticate, authorize, optionalAuth };
