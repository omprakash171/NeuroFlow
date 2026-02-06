import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiUser,
  FiEdit3,
  FiSave,
  FiX,
  FiAward,
  FiTrendingUp,
  FiCalendar,
  FiZap,
  FiStar,
  FiMoon,
  FiSun,
  FiMail,
  FiMapPin,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Profile.css";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    timezone: "",
    career_goal: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name || "",
        bio: user.bio || "",
        timezone:
          user.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        career_goal: user.career_goal || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put("/api/users/profile", form);
      toast.success("Profile updated!");
      setEditing(false);
      refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const xpPercent =
    user.xp && user.xpForNextLevel
      ? Math.round((user.xp / user.xpForNextLevel) * 100)
      : Math.round(((user.xp || 0) % 1000) / 10);

  const memberSince = new Date(user.createdAt || Date.now()).toLocaleDateString(
    "en",
    {
      month: "long",
      year: "numeric",
    },
  );

  return (
    <div className="profile-page">
      <motion.div
        className="profile-hero glass-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="profile-hero-bg" />
        <div className="profile-hero-content">
          <div className="profile-avatar-large">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.display_name} />
            ) : (
              <div className="avatar-large">
                {(user.display_name || "U")[0].toUpperCase()}
              </div>
            )}
            <div className="profile-level-badge">Lv.{user.level || 1}</div>
          </div>

          <div className="profile-hero-info">
            {editing ? (
              <input
                className="profile-name-input"
                value={form.display_name}
                onChange={(e) =>
                  setForm({ ...form, display_name: e.target.value })
                }
              />
            ) : (
              <h1>{user.display_name}</h1>
            )}
            <span className="profile-username">@{user.username}</span>
            <div className="profile-meta">
              <span>
                <FiMail size={14} /> {user.email}
              </span>
              <span>
                <FiCalendar size={14} /> Joined {memberSince}
              </span>
              {user.timezone && (
                <span>
                  <FiMapPin size={14} /> {user.timezone}
                </span>
              )}
            </div>
          </div>

          <div className="profile-actions">
            {editing ? (
              <>
                <button
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={loading}
                >
                  <FiSave /> Save
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setEditing(false)}
                >
                  <FiX /> Cancel
                </button>
              </>
            ) : (
              <button
                className="btn btn-secondary"
                onClick={() => setEditing(true)}
              >
                <FiEdit3 /> Edit Profile
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <div className="profile-stats-grid">
        <motion.div
          className="profile-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FiZap className="profile-stat-icon" style={{ color: "#6366f1" }} />
          <div className="profile-stat-value">
            {(user.xp || 0).toLocaleString()}
          </div>
          <div className="profile-stat-label">Total XP</div>
        </motion.div>
        <motion.div
          className="profile-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <FiAward className="profile-stat-icon" style={{ color: "#f59e0b" }} />
          <div className="profile-stat-value">{user.level || 1}</div>
          <div className="profile-stat-label">Level</div>
        </motion.div>
        <motion.div
          className="profile-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <FiTrendingUp
            className="profile-stat-icon"
            style={{ color: "#22c55e" }}
          />
          <div className="profile-stat-value">{user.streak_days || 0}d</div>
          <div className="profile-stat-label">Streak</div>
        </motion.div>
        <motion.div
          className="profile-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <FiStar className="profile-stat-icon" style={{ color: "#8b5cf6" }} />
          <div className="profile-stat-value">
            {user.productivity_score || 0}
          </div>
          <div className="profile-stat-label">Productivity</div>
        </motion.div>
      </div>

      <div className="profile-xp-section glass-card">
        <div className="profile-xp-header">
          <span>Level {user.level || 1}</span>
          <span className="profile-xp-text">
            {user.xp || 0} / {user.xpForNextLevel || 1000} XP
          </span>
        </div>
        <div className="profile-xp-bar">
          <motion.div
            className="profile-xp-fill"
            initial={{ width: 0 }}
            animate={{ width: `${xpPercent}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      <div className="profile-sections">
        {editing && (
          <motion.div
            className="profile-edit-section glass-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h3>Edit Details</h3>
            <div className="form-group">
              <label>Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                rows={3}
              />
            </div>
            <div className="form-group">
              <label>Career Goal</label>
              <input
                type="text"
                value={form.career_goal}
                onChange={(e) =>
                  setForm({ ...form, career_goal: e.target.value })
                }
                placeholder="e.g., Senior Software Engineer"
              />
            </div>
            <div className="form-group">
              <label>Timezone</label>
              <input
                type="text"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                placeholder="e.g., America/New_York"
              />
            </div>
          </motion.div>
        )}

        <div className="profile-settings glass-card">
          <h3>Preferences</h3>
          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-label">Theme</span>
              <span className="setting-desc">
                Switch between light and dark mode
              </span>
            </div>
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              {theme === "dark" ? <FiSun /> : <FiMoon />}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
          </div>
        </div>

        {user.bio && !editing && (
          <div className="profile-bio glass-card">
            <h3>About</h3>
            <p>{user.bio}</p>
          </div>
        )}

        {user.career_goal && !editing && (
          <div className="profile-career glass-card">
            <h3>Career Goal</h3>
            <p>{user.career_goal}</p>
          </div>
        )}
      </div>
    </div>
  );
}
