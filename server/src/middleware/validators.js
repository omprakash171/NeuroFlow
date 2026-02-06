const { validationResult, body, param, query } = require("express-validator");
const { AppError } = require("./errorHandler");

// ─── Validation Result Handler ──────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));
    return next(new AppError("Validation failed", 400, details));
  }
  next();
};

// ─── Auth Validators ────────────────────────────────────
const registerRules = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("username")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be 3-50 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("Password must contain uppercase, lowercase, and number"),
  body("display_name").optional().trim().isLength({ min: 1, max: 100 }),
];

const loginRules = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password required"),
];

// ─── Task Validators ────────────────────────────────────
const taskRules = [
  body("title")
    .isLength({ min: 1, max: 255 })
    .trim()
    .withMessage("Title required (max 255 chars)"),
  body("description").optional().isString(),
  body("priority")
    .optional()
    .isIn(["critical", "high", "medium", "low", "none"]),
  body("status")
    .optional()
    .isIn(["backlog", "todo", "in_progress", "review", "done", "archived"]),
  body("due_date").optional().isISO8601(),
  body("estimated_minutes").optional().isInt({ min: 1 }),
  body("energy_level").optional().isIn(["low", "medium", "high"]),
  body("category").optional().isString().trim(),
  body("tags").optional().isArray(),
];

// ─── Habit Validators ───────────────────────────────────
const habitRules = [
  body("name")
    .isLength({ min: 1, max: 200 })
    .trim()
    .withMessage("Name required"),
  body("category")
    .optional()
    .isIn([
      "health",
      "productivity",
      "learning",
      "social",
      "creative",
      "mindfulness",
      "other",
    ]),
  body("frequency").optional().isIn(["daily", "weekly", "custom"]),
  body("target_count").optional().isInt({ min: 1 }),
  body("color")
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/),
];

// ─── UUID Param Validator ───────────────────────────────
const uuidParam = (paramName = "id") => [
  param(paramName).isUUID(4).withMessage(`Invalid ${paramName}`),
];

// ─── Pagination Validator ───────────────────────────────
const paginationRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("sort").optional().isString(),
  query("order").optional().isIn(["ASC", "DESC", "asc", "desc"]),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  taskRules,
  habitRules,
  uuidParam,
  paginationRules,
};
