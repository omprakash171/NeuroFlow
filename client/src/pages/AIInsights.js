import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiZap,
  FiAlertTriangle,
  FiTrendingUp,
  FiTarget,
  FiFileText,
  FiRefreshCw,
  FiShield,
  FiActivity,
  FiCpu,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./AIInsights.css";

const InsightSection = ({ icon: Icon, title, color, children, loading }) => (
  <motion.div
    className="ai-section glass-card"
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="ai-section-header" style={{ borderLeftColor: color }}>
      <Icon size={20} style={{ color }} />
      <h2>{title}</h2>
    </div>
    {loading ? (
      <div className="ai-section-loading">
        <div className="ai-pulse" />
        <span>Analyzing...</span>
      </div>
    ) : (
      <div className="ai-section-content">{children}</div>
    )}
  </motion.div>
);

export default function AIInsights() {
  const [insights, setInsights] = useState(null);
  const [burnout, setBurnout] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = async () => {
    try {
      const [insightsRes, burnoutRes, predictionsRes] =
        await Promise.allSettled([
          api.get("/api/ai/insights"),
          api.get("/api/ai/burnout-check"),
          api.get("/api/ai/habit-predictions"),
        ]);
      if (insightsRes.status === "fulfilled")
        setInsights(insightsRes.value.data.data);
      if (burnoutRes.status === "fulfilled")
        setBurnout(burnoutRes.value.data.data);
      if (predictionsRes.status === "fulfilled")
        setPredictions(predictionsRes.value.data.data);
    } catch {
      toast.error("Failed to load insights");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAll();
  };

  const handlePrioritize = async () => {
    try {
      await api.post("/api/ai/prioritize");
      toast.success("Tasks re-prioritized by AI!");
      fetchAll();
    } catch {
      toast.error("Prioritization failed");
    }
  };

  const burnoutLevel = burnout?.burnout_risk || "low";
  const burnoutColor =
    burnoutLevel === "high"
      ? "#ef4444"
      : burnoutLevel === "medium"
        ? "#eab308"
        : "#22c55e";
  const burnoutScore = burnout?.score || 0;

  return (
    <div className="ai-page">
      <div className="ai-header">
        <div className="ai-header-left">
          <div className="ai-logo">
            <FiCpu />
          </div>
          <div>
            <h1>AI Insights</h1>
            <p className="ai-subtitle">
              Powered by NeuroFlow Intelligence Engine
            </p>
          </div>
        </div>
        <div className="ai-header-actions">
          <button className="btn btn-secondary" onClick={handlePrioritize}>
            <FiZap /> Re-Prioritize
          </button>
          <button
            className="btn btn-primary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FiRefreshCw className={refreshing ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <div className="ai-grid">
        {/* Burnout Detection */}
        <InsightSection
          icon={FiShield}
          title="Burnout Analysis"
          color={burnoutColor}
          loading={loading}
        >
          {burnout && (
            <>
              <div className="burnout-gauge">
                <div className="burnout-meter">
                  <svg viewBox="0 0 120 70" className="burnout-svg">
                    <path
                      d="M 10 65 A 50 50 0 0 1 110 65"
                      fill="none"
                      stroke="var(--glass-border)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 65 A 50 50 0 0 1 110 65"
                      fill="none"
                      stroke={burnoutColor}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${burnoutScore * 1.57} 157`}
                    />
                  </svg>
                  <div
                    className="burnout-value"
                    style={{ color: burnoutColor }}
                  >
                    {burnoutScore}%
                  </div>
                </div>
                <span className="burnout-label" style={{ color: burnoutColor }}>
                  {burnoutLevel.toUpperCase()} RISK
                </span>
              </div>
              {burnout.signals && burnout.signals.length > 0 && (
                <div className="burnout-signals">
                  <h4>Warning Signals</h4>
                  {burnout.signals.map((sig, i) => (
                    <div key={i} className="signal-item">
                      <FiAlertTriangle
                        size={14}
                        style={{ color: burnoutColor }}
                      />
                      <span>{sig}</span>
                    </div>
                  ))}
                </div>
              )}
              {burnout.recommendations &&
                burnout.recommendations.length > 0 && (
                  <div className="burnout-recommendations">
                    <h4>Recommendations</h4>
                    {burnout.recommendations.map((rec, i) => (
                      <div key={i} className="rec-item">
                        <span className="rec-number">{i + 1}</span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                )}
            </>
          )}
        </InsightSection>

        {/* Task Prioritization */}
        <InsightSection
          icon={FiZap}
          title="Task Priorities"
          color="#6366f1"
          loading={loading}
        >
          {insights?.prioritizedTasks && (
            <div className="priority-list">
              {insights.prioritizedTasks.slice(0, 5).map((task, i) => (
                <div key={task.id || i} className="priority-item">
                  <span className="priority-rank">{i + 1}</span>
                  <div className="priority-info">
                    <span className="priority-title">{task.title}</span>
                    <span className="priority-meta">
                      Score: {Math.round(task.ai_score || 0)} · {task.priority}
                    </span>
                  </div>
                </div>
              ))}
              {(!insights.prioritizedTasks ||
                insights.prioritizedTasks.length === 0) && (
                <p className="ai-empty">No tasks to prioritize</p>
              )}
            </div>
          )}
        </InsightSection>

        {/* Habit Predictions */}
        <InsightSection
          icon={FiActivity}
          title="Habit Predictions"
          color="#22c55e"
          loading={loading}
        >
          {predictions?.predictions && (
            <div className="prediction-list">
              {predictions.predictions.map((pred, i) => (
                <div key={i} className="prediction-item">
                  <div className="prediction-bar-container">
                    <span className="prediction-name">{pred.habitName}</span>
                    <div className="prediction-bar">
                      <motion.div
                        className="prediction-fill"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.round(pred.probability * 100)}%`,
                        }}
                        style={{
                          background:
                            pred.probability > 0.7
                              ? "#22c55e"
                              : pred.probability > 0.4
                                ? "#eab308"
                                : "#ef4444",
                        }}
                      />
                    </div>
                    <span className="prediction-pct">
                      {Math.round(pred.probability * 100)}%
                    </span>
                  </div>
                  {pred.factors && (
                    <div className="prediction-factors">
                      {pred.factors.slice(0, 2).map((f, j) => (
                        <span key={j} className="factor-tag">
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {predictions.predictions.length === 0 && (
                <p className="ai-empty">Log more habits for predictions</p>
              )}
            </div>
          )}
        </InsightSection>

        {/* Quick Actions */}
        <InsightSection
          icon={FiTarget}
          title="AI Actions"
          color="#8b5cf6"
          loading={false}
        >
          <div className="ai-actions-grid">
            <button className="ai-action-card" onClick={handlePrioritize}>
              <FiZap size={24} />
              <span>Smart Prioritize</span>
              <p>Reorder tasks by AI score</p>
            </button>
            <button className="ai-action-card" onClick={handleRefresh}>
              <FiTrendingUp size={24} />
              <span>Refresh Analysis</span>
              <p>Update all AI insights</p>
            </button>
            <button
              className="ai-action-card"
              onClick={() => toast("Coming soon!")}
            >
              <FiFileText size={24} />
              <span>Resume Builder</span>
              <p>AI-optimized resume</p>
            </button>
            <button
              className="ai-action-card"
              onClick={() => toast("Coming soon!")}
            >
              <FiTarget size={24} />
              <span>Goal Setting</span>
              <p>AI-suggested goals</p>
            </button>
          </div>
        </InsightSection>
      </div>
    </div>
  );
}
