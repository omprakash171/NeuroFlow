import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  HiOutlineMenu,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineLogout,
  HiOutlineBell,
} from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import "./Header.css";

const Header = ({ onToggleSidebar, onToggleMobile }) => {
  const { user, logout, xpInfo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn btn-ghost" onClick={onToggleMobile}>
          <HiOutlineMenu size={22} />
        </button>
        <button
          className="header-collapse-btn btn-ghost"
          onClick={onToggleSidebar}
        >
          <HiOutlineMenu size={20} />
        </button>
      </div>

      <div className="header-right">
        {/* Level Badge */}
        <div className="header-level badge badge-primary">
          ⚡ Level {xpInfo.level}
        </div>

        {/* Notifications */}
        <button
          className="header-icon-btn btn-ghost"
          data-tooltip="Notifications"
        >
          <HiOutlineBell size={20} />
        </button>

        {/* Theme Toggle */}
        <button
          className="header-icon-btn btn-ghost"
          onClick={toggleTheme}
          data-tooltip={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <HiOutlineSun size={20} />
          ) : (
            <HiOutlineMoon size={20} />
          )}
        </button>

        {/* Logout */}
        <button
          className="header-icon-btn btn-ghost"
          onClick={handleLogout}
          data-tooltip="Logout"
        >
          <HiOutlineLogout size={20} />
        </button>
      </div>
    </header>
  );
};

export default Header;
