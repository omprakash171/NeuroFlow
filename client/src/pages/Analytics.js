import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import {
  FiTrendingUp,
  FiActivity,
  FiClock,
  FiCalendar,
  FiTarget,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Analytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
);

const chartOptions = (title) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "rgba(15, 23, 42, 0.9)",
      titleColor: "#e2e8f0",
      bodyColor: "#94a3b8",
      borderColor: "rgba(99, 102, 241, 0.3)",
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: "#94a3b8", font: { size: 11 } },
    },
    y: {
      grid: { color: "rgba(148, 163, 184, 0.08)" },
      ticks: { color: "#94a3b8", font: { size: 11 } },
    },
  },
});

export default function Analytics() {
  const [dashboard, setDashboard] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [growth, setGrowth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("week");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, heatRes, growthRes] = await Promise.allSettled([
          api.get("/api/analytics/dashboard"),
          api.get("/api/analytics/heatmap", { params: { days: 90 } }),
          api.get("/api/analytics/growth"),
        ]);
        if (dashRes.status === "fulfilled")
          setDashboard(dashRes.value.data.data);
        if (heatRes.status === "fulfilled")
          setHeatmap(heatRes.value.data.data.heatmap || []);
        if (growthRes.status === "fulfilled")
          setGrowth(growthRes.value.data.data);
      } catch {
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="analytics-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        <div className="analytics-grid">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 100, borderRadius: 12 }}
            />
          ))}
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 300, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  const stats = dashboard || {};
  const productivityData = {
    labels: (growth?.snapshots || []).map((s) =>
      new Date(s.date).toLocaleDateString("en", {
        month: "short",
        day: "numeric",
      }),
    ),
    datasets: [
      {
        label: "Productivity",
        data: (growth?.snapshots || []).map((s) => s.productivity_score || 0),
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 2,
      },
    ],
  };

  const taskBreakdown = {
    labels: ["Completed", "Pending", "In Progress"],
    datasets: [
      {
        data: [
          stats.tasks_completed || 0,
          stats.tasks_pending || 0,
          stats.tasks_in_progress || 0,
        ],
        backgroundColor: ["#22c55e", "#eab308", "#6366f1"],
        borderWidth: 0,
      },
    ],
  };

  const xpData = {
    labels: (growth?.snapshots || [])
      .slice(-14)
      .map((s) =>
        new Date(s.date).toLocaleDateString("en", { weekday: "short" }),
      ),
    datasets: [
      {
        label: "XP",
        data: (growth?.snapshots || []).slice(-14).map((s) => s.xp || 0),
        backgroundColor: "rgba(99, 102, 241, 0.6)",
        borderRadius: 6,
      },
    ],
  };

  const maxActivity = Math.max(...heatmap.map((d) => d.count || 0), 1);

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p className="analytics-subtitle">Your productivity insights</p>
        </div>
      </div>

      <div className="analytics-stats">
        <motion.div
          className="analytics-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FiTarget
            className="analytics-stat-icon"
            style={{ color: "#6366f1" }}
          />
          <div className="analytics-stat-value">
            {stats.tasks_completed || 0}
          </div>
          <div className="analytics-stat-label">Tasks Done</div>
        </motion.div>
        <motion.div
          className="analytics-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <FiActivity
            className="analytics-stat-icon"
            style={{ color: "#22c55e" }}
          />
          <div className="analytics-stat-value">{stats.habits_logged || 0}</div>
          <div className="analytics-stat-label">Habit Logs</div>
        </motion.div>
        <motion.div
          className="analytics-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <FiTrendingUp
            className="analytics-stat-icon"
            style={{ color: "#f59e0b" }}
          />
          <div className="analytics-stat-value">
            {stats.current_streak || 0}d
          </div>
          <div className="analytics-stat-label">Streak</div>
        </motion.div>
        <motion.div
          className="analytics-stat glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <FiClock
            className="analytics-stat-icon"
            style={{ color: "#8b5cf6" }}
          />
          <div className="analytics-stat-value">
            {stats.total_minutes || 0}m
          </div>
          <div className="analytics-stat-label">Focus Time</div>
        </motion.div>
      </div>

      <div className="analytics-charts">
        <div className="analytics-chart glass-card">
          <h3>
            <FiTrendingUp /> Productivity Trend
          </h3>
          <div className="chart-container">
            {productivityData.labels.length > 0 ? (
              <Line
                data={productivityData}
                options={chartOptions("Productivity")}
              />
            ) : (
              <div className="chart-empty">Not enough data yet</div>
            )}
          </div>
        </div>

        <div className="analytics-chart glass-card">
          <h3>
            <FiTarget /> Task Breakdown
          </h3>
          <div className="chart-container chart-doughnut">
            <Doughnut
              data={taskBreakdown}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: { color: "#94a3b8", padding: 16 },
                  },
                },
                cutout: "65%",
              }}
            />
          </div>
        </div>

        <div className="analytics-chart glass-card full-width">
          <h3>
            <FiActivity /> XP Growth
          </h3>
          <div className="chart-container">
            {xpData.labels.length > 0 ? (
              <Bar data={xpData} options={chartOptions("XP")} />
            ) : (
              <div className="chart-empty">Not enough data yet</div>
            )}
          </div>
        </div>
      </div>

      {heatmap.length > 0 && (
        <div className="analytics-heatmap glass-card">
          <h3>
            <FiCalendar /> Activity Heatmap
          </h3>
          <div className="heatmap-grid">
            {heatmap.map((d, i) => (
              <div
                key={i}
                className="heatmap-cell"
                title={`${d.date}: ${d.count} activities`}
                style={{ opacity: 0.15 + (d.count / maxActivity) * 0.85 }}
              />
            ))}
          </div>
          <div className="heatmap-legend">
            <span>Less</span>
            {[0.2, 0.4, 0.6, 0.8, 1].map((o) => (
              <div
                key={o}
                className="heatmap-cell legend-cell"
                style={{ opacity: o }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      )}
    </div>
  );
}
