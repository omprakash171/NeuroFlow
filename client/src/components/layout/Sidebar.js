import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineViewGrid,
  HiOutlineClipboardCheck,
  HiOutlineRefresh,
  HiOutlineLightningBolt,
  HiOutlineStar,
  HiOutlineChartBar,
  HiOutlineUsers,
  HiOutlineTrendingUp,
  HiOutlineUser,
  HiOutlineSparkles,
  HiOutlineChevronLeft,
} from "react-icons/hi";
import "./Sidebar.css";

const navItems = [
  { path: "/dashboard", icon: HiOutlineViewGrid, label: "Dashboard" },
  { path: "/tasks", icon: HiOutlineClipboardCheck, label: "Tasks" },
  { path: "/habits", icon: HiOutlineRefresh, label: "Habits" },
  { path: "/skills", icon: HiOutlineLightningBolt, label: "Skills" },
  { path: "/achievements", icon: HiOutlineStar, label: "Achievements" },
  { path: "/analytics", icon: HiOutlineChartBar, label: "Analytics" },
  { path: "/social", icon: HiOutlineUsers, label: "Social" },
  { path: "/leaderboard", icon: HiOutlineTrendingUp, label: "Leaderboard" },
  { path: "/ai-insights", icon: HiOutlineSparkles, label: "AI Insights" },
  { path: "/profile", icon: HiOutlineUser, label: "Profile" },
];

const Sidebar = ({ collapsed, mobileOpen, onCloseMobile }) => {
  const { user, xpInfo } = useAuth();
  const location = useLocation();

  const xpPercent =
    xpInfo.xpForNext > 0 ? (xpInfo.xp / xpInfo.xpForNext) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">🧠</span>
          {!collapsed && (
            <motion.span
              className="sidebar-logo-text text-gradient"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              NeuroFlow
            </motion.span>
          )}
        </div>

        {/* User Card */}
        {!collapsed && user && (
          <motion.div
            className="sidebar-user glass-card"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="sidebar-user-avatar">
              {user.display_name?.[0]?.toUpperCase() ||
                user.username?.[0]?.toUpperCase() ||
                "?"}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name truncate">
                {user.display_name || user.username}
              </span>
              <span className="sidebar-user-level">Level {xpInfo.level}</span>
            </div>
            <div className="sidebar-xp">
              <div className="xp-bar">
                <div
                  className="xp-bar-fill"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
              <span className="sidebar-xp-text">
                {xpInfo.xp} / {xpInfo.xpForNext} XP
              </span>
            </div>
          </motion.div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item, idx) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-nav-item ${isActive ? "active" : ""}`
              }
              onClick={onCloseMobile}
              data-tooltip={collapsed ? item.label : undefined}
            >
              <motion.div
                className="sidebar-nav-icon"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <item.icon size={20} />
              </motion.div>
              {!collapsed && (
                <span className="sidebar-nav-label">{item.label}</span>
              )}
              {location.pathname === item.path && (
                <motion.div
                  className="sidebar-nav-indicator"
                  layoutId="activeNav"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="sidebar-footer">
            <span className="sidebar-footer-text">NeuroFlow v1.0</span>
          </div>
        )}
      </motion.aside>
    </AnimatePresence>
  );
};

export default Sidebar;
