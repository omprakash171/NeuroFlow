const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { User, RefreshToken, AnalyticsEvent } = require("../models");
const { authenticate } = require("../middleware/auth");
const {
  registerRules,
  loginRules,
  validate,
} = require("../middleware/validators");
const { AppError } = require("../middleware/errorHandler");

// ─── Token Helpers ──────────────────────────────────────
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
  );
};

const generateRefreshToken = async (user, deviceInfo = null) => {
  const token = jwt.sign(
    { id: user.id, type: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d" },
  );

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    user_id: user.id,
    token,
    expires_at: expiresAt,
    device_info: deviceInfo,
  });

  return token;
};

// ─── POST /api/auth/register ────────────────────────────
router.post("/register", registerRules, validate, async (req, res, next) => {
  try {
    const { email, username, password, display_name } = req.body;

    // Check existing
    const existingUser = await User.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new AppError("Email already registered", 409);
    }

    const existingUsername = await User.findOne({
      where: { username },
    });
    if (existingUsername) {
      throw new AppError("Username already taken", 409);
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      email,
      username,
      password_hash,
      display_name: display_name || username,
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(
      user,
      req.headers["user-agent"],
    );

    // Track analytics
    await AnalyticsEvent.create({
      user_id: user.id,
      event_type: "user_registered",
      category: "auth",
    });

    res.status(201).json({
      success: true,
      data: {
        user: user.toSafeJSON(),
        tokens: {
          access: accessToken,
          refresh: refreshToken,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/auth/login ───────────────────────────────
router.post("/login", loginRules, validate, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    if (!user.is_active) {
      throw new AppError("Account deactivated", 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(
      user,
      req.headers["user-agent"],
    );

    // Update last active
    user.last_active_at = new Date();
    await user.save();

    // Track login
    await AnalyticsEvent.create({
      user_id: user.id,
      event_type: "user_login",
      category: "auth",
    });

    res.json({
      success: true,
      data: {
        user: user.toSafeJSON(),
        tokens: {
          access: accessToken,
          refresh: refreshToken,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/auth/refresh ─────────────────────────────
router.post("/refresh", async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      throw new AppError("Refresh token required", 400);
    }

    // Verify token
    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);

    // Find in database
    const storedToken = await RefreshToken.findOne({
      where: { token: refresh_token, is_revoked: false },
    });

    if (!storedToken || storedToken.expires_at < new Date()) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active) {
      throw new AppError("User not found", 401);
    }

    // Rotate: revoke old, issue new
    storedToken.is_revoked = true;
    await storedToken.save();

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = await generateRefreshToken(
      user,
      req.headers["user-agent"],
    );

    res.json({
      success: true,
      data: {
        tokens: {
          access: newAccessToken,
          refresh: newRefreshToken,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/auth/logout ──────────────────────────────
router.post("/logout", authenticate, async (req, res, next) => {
  try {
    const { refresh_token } = req.body;

    if (refresh_token) {
      await RefreshToken.update(
        { is_revoked: true },
        { where: { token: refresh_token, user_id: req.userId } },
      );
    }

    // Revoke all tokens for this user (optional full logout)
    if (req.body.all_devices) {
      await RefreshToken.update(
        { is_revoked: true },
        { where: { user_id: req.userId } },
      );
    }

    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/auth/me ───────────────────────────────────
router.get("/me", authenticate, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId);
    res.json({
      success: true,
      data: {
        user: user.toSafeJSON(),
        xpForNextLevel: user.xpForNextLevel(),
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
