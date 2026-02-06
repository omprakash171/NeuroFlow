import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiAward,
  FiZap,
  FiTrendingUp,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Leaderboard.css";

const BOARD_TYPES = [
  { key: "xp", label: "XP", icon: FiZap, color: "#6366f1" },
  { key: "level", label: "Level", icon: FiAward, color: "#f59e0b" },
  { key: "streak", label: "Streak", icon: FiTrendingUp, color: "#22c55e" },
  {
    key: "productivity",
    label: "Productivity",
    icon: FiAward,
    color: "#8b5cf6",
  },
];

export default function Leaderboard() {
  const { user } = useAuth();
  const [type, setType] = useState("xp");
  const [entries, setEntries] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/api/leaderboard", {
          params: { type, limit: 50 },
        });
        setEntries(data.data.leaderboard || []);
        setMyRank(data.data.currentUser || null);
      } catch {
        toast.error("Failed to load leaderboard");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [type]);

  const getValue = (entry) => {
    switch (type) {
      case "xp":
        return entry.xp?.toLocaleString() || "0";
      case "level":
        return entry.level || 1;
      case "streak":
        return `${entry.streak_days || 0}d`;
      case "productivity":
        return entry.productivity_score || 0;
      default:
        return 0;
    }
  };

  const boardInfo = BOARD_TYPES.find((b) => b.key === type);

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <div>
          <h1>Leaderboard</h1>
          <p className="leaderboard-subtitle">Compete with the community</p>
        </div>
      </div>

      <div className="board-type-selector">
        {BOARD_TYPES.map((b) => (
          <button
            key={b.key}
            className={`board-type-btn ${type === b.key ? "active" : ""}`}
            onClick={() => setType(b.key)}
            style={
              type === b.key ? { borderColor: b.color, color: b.color } : {}
            }
          >
            <b.icon />
            <span>{b.label}</span>
          </button>
        ))}
      </div>

      {myRank && (
        <motion.div
          className="my-rank glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="my-rank-position">
            <span className="rank-number">#{myRank.rank || "—"}</span>
            <span className="rank-label">Your Rank</span>
          </div>
          <div className="my-rank-info">
            <span className="my-rank-name">{user?.display_name || "You"}</span>
            <span className="my-rank-value" style={{ color: boardInfo?.color }}>
              {getValue(myRank)}
            </span>
          </div>
        </motion.div>
      )}

      {/* Top 3 Podium */}
      {!loading && entries.length >= 3 && (
        <div className="podium">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const rank = i === 0 ? 2 : i === 1 ? 1 : 3;
            const heights = { 1: 120, 2: 90, 3: 70 };
            const colors = { 1: "#f59e0b", 2: "#94a3b8", 3: "#cd7f32" };
            return (
              <motion.div
                key={entry.id || i}
                className={`podium-item rank-${rank}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="podium-avatar">
                  <div
                    className="avatar-placeholder"
                    style={{ borderColor: colors[rank] }}
                  >
                    {(entry.display_name || "?")[0].toUpperCase()}
                  </div>
                  <span
                    className="podium-medal"
                    style={{ background: colors[rank] }}
                  >
                    {rank}
                  </span>
                </div>
                <span className="podium-name">{entry.display_name}</span>
                <span
                  className="podium-value"
                  style={{ color: boardInfo?.color }}
                >
                  {getValue(entry)}
                </span>
                <div
                  className="podium-bar"
                  style={{
                    height: heights[rank],
                    background: colors[rank] + "33",
                    borderColor: colors[rank],
                  }}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full List */}
      <div className="leaderboard-list">
        {loading
          ? [...Array(10)].map((_, i) => (
              <div
                key={i}
                className="skeleton"
                style={{ height: 56, borderRadius: 10, marginBottom: 6 }}
              />
            ))
          : entries.map((entry, i) => {
              const isMe = user && entry.id === user.id;
              return (
                <motion.div
                  key={entry.id || i}
                  className={`lb-row ${isMe ? "is-me" : ""} ${i < 3 ? `top-${i + 1}` : ""}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                >
                  <span className="lb-rank">{i + 1}</span>
                  <div className="lb-avatar">
                    <div className="avatar-sm">
                      {(entry.display_name || "?")[0].toUpperCase()}
                    </div>
                  </div>
                  <div className="lb-info">
                    <span className="lb-name">
                      {entry.display_name}{" "}
                      {isMe && <span className="lb-you">(You)</span>}
                    </span>
                    <span className="lb-username">@{entry.username}</span>
                  </div>
                  <span
                    className="lb-value"
                    style={{ color: boardInfo?.color }}
                  >
                    {getValue(entry)}
                  </span>
                </motion.div>
              );
            })}
        {!loading && entries.length === 0 && (
          <div className="lb-empty">
            <FiAward size={48} />
            <h3>No entries yet</h3>
            <p>Be the first on the leaderboard!</p>
          </div>
        )}
      </div>
    </div>
  );
}
