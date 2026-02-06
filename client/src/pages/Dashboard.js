import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  HiOutlineClipboardCheck,
  HiOutlineRefresh,
  HiOutlineLightningBolt,
  HiOutlineFire,
  HiOutlineTrendingUp,
  HiOutlineSparkles,
} from "react-icons/hi";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import "./Dashboard.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const Dashboard = () => {
  const { user, xpInfo } = useAuth();
  const [data, setData] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashRes, insightRes] = await Promise.all([
          api.get("/analytics/dashboard"),
          api
            .get("/ai/insights")
            .catch(() => ({ data: { data: { insights: [] } } })),
        ]);
        setData(dashRes.data.data);
        setInsights(insightRes.data.data.insights || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const xpPercent =
    xpInfo.xpForNext > 0 ? Math.round((xpInfo.xp / xpInfo.xpForNext) * 100) : 0;

  // Chart data
  const productivityChartData = {
    labels: data?.productivityTrend?.map((d) => d.date) || [],
    datasets: [
      {
        label: "Productivity",
        data: data?.productivityTrend?.map((d) => d.score) || [],
        borderColor: "#6c5ce7",
        backgroundColor: "rgba(108, 92, 231, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#6c5ce7",
        pointBorderWidth: 0,
        pointRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(26, 26, 62, 0.9)",
        titleColor: "#e8e8f0",
        bodyColor: "#a0a0c0",
        borderColor: "rgba(108, 92, 231, 0.3)",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(108, 92, 231, 0.05)" },
        ticks: { color: "#6b6b8d", font: { size: 11 } },
      },
      y: {
        grid: { color: "rgba(108, 92, 231, 0.05)" },
        ticks: { color: "#6b6b8d", font: { size: 11 } },
      },
    },
  };

  const categoryData = data?.categoryBreakdown || {};
  const doughnutData = {
    labels: Object.keys(categoryData),
    datasets: [
      {
        data: Object.values(categoryData),
        backgroundColor: [
          "#6c5ce7",
          "#00b894",
          "#fd79a8",
          "#fdcb6e",
          "#74b9ff",
          "#e17055",
        ],
        borderWidth: 0,
      },
    ],
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-skeleton">
          {[1, 2, 3, 4].map((i) => (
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
    <motion.div
      className="dashboard"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {/* Welcome Section */}
      <motion.div className="dashboard-welcome" variants={item}>
        <div className="welcome-text">
          <h1>
            Good{" "}
            {new Date().getHours() < 12
              ? "morning"
              : new Date().getHours() < 18
                ? "afternoon"
                : "evening"}
            ,{" "}
            <span className="text-gradient">
              {user?.display_name || user?.username}
            </span>{" "}
            👋
          </h1>
          <p>Here's your productivity overview</p>
        </div>
        <div className="welcome-level glass-card">
          <div className="welcome-level-badge">
            <span className="welcome-level-number">{xpInfo.level}</span>
            <span className="welcome-level-label">Level</span>
          </div>
          <div className="welcome-xp-info">
            <div className="xp-bar">
              <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }} />
            </div>
            <span className="welcome-xp-text">
              {xpInfo.xp} / {xpInfo.xpForNext} XP to next level
            </span>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div className="dashboard-stats grid grid-4" variants={item}>
        <StatCard
          icon={<HiOutlineClipboardCheck />}
          label="Tasks Today"
          value={data?.today?.tasksCompleted || 0}
          color="#6c5ce7"
          subtext={`${data?.week?.tasksCompleted || 0} this week`}
        />
        <StatCard
          icon={<HiOutlineRefresh />}
          label="Habits Today"
          value={data?.today?.habitsCompleted || 0}
          color="#00b894"
          subtext="Keep the streak!"
        />
        <StatCard
          icon={<HiOutlineLightningBolt />}
          label="Skills"
          value={data?.totalSkills || 0}
          color="#fdcb6e"
          subtext="Skills tracked"
        />
        <StatCard
          icon={<HiOutlineFire />}
          label="Streak"
          value={`${user?.streak_days || 0}d`}
          color="#fd79a8"
          subtext={`Best: ${user?.longest_streak || 0} days`}
        />
      </motion.div>

      {/* AI Insights */}
      {insights.length > 0 && (
        <motion.div className="dashboard-insights" variants={item}>
          <h2>
            <HiOutlineSparkles /> AI Insights
          </h2>
          <div className="insights-list">
            {insights.map((insight, idx) => (
              <motion.div
                key={idx}
                className={`insight-card glass-card insight-${insight.type}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="insight-icon">
                  {insight.type === "warning"
                    ? "⚠️"
                    : insight.type === "success"
                      ? "✅"
                      : insight.type === "action"
                        ? "🎯"
                        : "ℹ️"}
                </div>
                <div className="insight-content">
                  <h3>{insight.title}</h3>
                  <p>{insight.message}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Charts Row */}
      <motion.div className="dashboard-charts grid grid-2" variants={item}>
        <div className="chart-card glass-card">
          <h3>
            <HiOutlineTrendingUp /> Productivity Trend
          </h3>
          <div className="chart-container">
            <Line data={productivityChartData} options={chartOptions} />
          </div>
        </div>
        <div className="chart-card glass-card">
          <h3>Activity Breakdown</h3>
          <div className="chart-container chart-doughnut">
            {Object.keys(categoryData).length > 0 ? (
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        color: "#a0a0c0",
                        padding: 16,
                        font: { size: 12 },
                      },
                    },
                  },
                  cutout: "70%",
                }}
              />
            ) : (
              <div className="chart-empty">
                <p>Complete tasks and habits to see your activity breakdown</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div className="dashboard-activity glass-card" variants={item}>
        <h3>Recent Activity</h3>
        {data?.recentActivity?.length > 0 ? (
          <div className="activity-list">
            {data.recentActivity.map((event, idx) => (
              <div key={idx} className="activity-item">
                <div className="activity-dot" />
                <div className="activity-content">
                  <span className="activity-type">
                    {event.type.replace(/_/g, " ")}
                  </span>
                  <span className="activity-time">
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="activity-empty">
            No recent activity. Start completing tasks and habits!
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};

const StatCard = ({ icon, label, value, color, subtext }) => (
  <motion.div
    className="stat-card glass-card"
    whileHover={{ scale: 1.02, y: -4 }}
    transition={{ type: "spring", stiffness: 400 }}
  >
    <div className="stat-icon" style={{ color, background: `${color}15` }}>
      {icon}
    </div>
    <div className="stat-info">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {subtext && <span className="stat-subtext">{subtext}</span>}
    </div>
  </motion.div>
);

export default Dashboard;
