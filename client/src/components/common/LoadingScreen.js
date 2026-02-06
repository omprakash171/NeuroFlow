import React from "react";
import { motion } from "framer-motion";
import "./LoadingScreen.css";

const LoadingScreen = () => (
  <div className="loading-screen">
    <motion.div
      className="loading-logo"
      animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    >
      <span className="loading-icon">🧠</span>
      <h1 className="text-gradient">NeuroFlow</h1>
    </motion.div>
    <div className="loading-bar">
      <motion.div
        className="loading-bar-fill"
        animate={{ x: ["-100%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
    <p className="loading-text">Initializing your neural network...</p>
  </div>
);

export default LoadingScreen;
