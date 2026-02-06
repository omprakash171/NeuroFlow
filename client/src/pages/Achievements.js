import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiAward, FiLock, FiStar, FiGift } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Achievements.css";

const rarityColors = {
  common: "#94a3b8",
  uncommon: "#22c55e",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
};

const AchievementCard = ({ achievement, onClaim }) => {
  const earned = achievement.UserAchievements?.length > 0;
  const isHidden = achievement.is_hidden && !earned;
  const rarity = achievement.rarity || "common";

  return (
    <motion.div
      className={`achievement-card glass-card ${earned ? "earned" : ""} ${isHidden ? "hidden-ach" : ""}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
    >
      <div
        className="ach-icon-wrapper"
        style={{ background: rarityColors[rarity] + "22" }}
      >
        {isHidden ? (
          <FiLock size={28} color={rarityColors[rarity]} />
        ) : (
          <span className="ach-icon">{achievement.icon || "🏆"}</span>
        )}
      </div>
      <div className="ach-info">
        <h3>{isHidden ? "???" : achievement.name}</h3>
        <p>
          {isHidden ? "Keep exploring to unlock!" : achievement.description}
        </p>
        <div className="ach-meta">
          <span className="ach-rarity" style={{ color: rarityColors[rarity] }}>
            {rarity}
          </span>
          <span className="ach-xp">
            <FiStar size={12} /> {achievement.xp_reward} XP
          </span>
        </div>
      </div>
      {earned ? (
        <div className="ach-earned-badge">
          <FiAward /> Earned
        </div>
      ) : (
        !isHidden && (
          <button
            className="btn btn-primary btn-sm ach-claim-btn"
            onClick={() => onClaim(achievement.id)}
          >
            <FiGift /> Claim
          </button>
        )
      )}
    </motion.div>
  );
};

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchAchievements = async () => {
    try {
      const { data } = await api.get("/api/achievements");
      setAchievements(data.data.achievements || []);
    } catch {
      toast.error("Failed to load achievements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const handleClaim = async (id) => {
    try {
      const { data } = await api.post(`/api/achievements/${id}/claim`);
      toast.success(`Achievement unlocked! +${data.data.xp_earned} XP 🏆`);
      fetchAchievements();
    } catch (err) {
      toast.error(err.response?.data?.error || "Cannot claim yet");
    }
  };

  const earned = achievements.filter((a) => a.UserAchievements?.length > 0);
  const filtered =
    filter === "all"
      ? achievements
      : filter === "earned"
        ? earned
        : achievements.filter((a) => !a.UserAchievements?.length);
  const totalXP = earned.reduce((sum, a) => sum + (a.xp_reward || 0), 0);

  if (loading) {
    return (
      <div className="achievements-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        <div className="ach-grid">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 120, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="achievements-page">
      <div className="ach-header">
        <div>
          <h1>Achievements</h1>
          <p className="ach-subtitle">
            {earned.length}/{achievements.length} unlocked · {totalXP} XP earned
          </p>
        </div>
      </div>

      <div className="ach-progress glass-card">
        <div className="ach-progress-info">
          <span className="ach-progress-pct">
            {achievements.length
              ? Math.round((earned.length / achievements.length) * 100)
              : 0}
            %
          </span>
          <span className="ach-progress-label">Completion</span>
        </div>
        <div className="ach-progress-bar">
          <motion.div
            className="ach-progress-fill"
            initial={{ width: 0 }}
            animate={{
              width: `${achievements.length ? (earned.length / achievements.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      <div className="ach-filters">
        {["all", "earned", "locked"].map((f) => (
          <button
            key={f}
            className={`chip ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="ach-grid">
        {filtered.map((ach) => (
          <AchievementCard
            key={ach.id}
            achievement={ach}
            onClaim={handleClaim}
          />
        ))}
        {filtered.length === 0 && (
          <div className="ach-empty">
            <FiAward size={48} />
            <h3>No achievements found</h3>
          </div>
        )}
      </div>
    </div>
  );
}
