import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiBook,
  FiTrendingUp,
  FiCheck,
  FiChevronRight,
  FiPlus,
  FiStar,
  FiTarget,
  FiZap,
  FiX,
  FiAward,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Skills.css";

const SkillCard = ({ skill, userSkill, onAdd, onUpdate }) => {
  const progress = userSkill?.proficiency || 0;

  return (
    <motion.div
      className="skill-card glass-card"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="skill-card-header">
        <div className="skill-category-badge">{skill.category}</div>
        <div className="skill-difficulty">
          {[...Array(3)].map((_, i) => (
            <FiStar
              key={i}
              size={12}
              fill={
                i <
                ["beginner", "intermediate", "advanced"].indexOf(
                  skill.difficulty,
                ) +
                  1
                  ? "currentColor"
                  : "none"
              }
            />
          ))}
        </div>
      </div>
      <h3 className="skill-name">{skill.name}</h3>
      {skill.description && <p className="skill-desc">{skill.description}</p>}

      {userSkill ? (
        <>
          <div className="skill-progress">
            <div className="skill-progress-bar">
              <motion.div
                className="skill-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                style={{
                  background:
                    progress >= 80
                      ? "var(--success)"
                      : progress >= 40
                        ? "var(--warning)"
                        : "var(--accent-primary)",
                }}
              />
            </div>
            <span className="skill-progress-text">{progress}%</span>
          </div>
          <div className="skill-actions">
            {progress < 100 && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onUpdate(skill.id, Math.min(progress + 10, 100))}
              >
                <FiTrendingUp /> +10%
              </button>
            )}
            {progress >= 100 && (
              <span className="skill-mastered">
                <FiAward /> Mastered
              </span>
            )}
          </div>
        </>
      ) : (
        <button
          className="btn btn-primary btn-sm skill-add-btn"
          onClick={() => onAdd(skill.id)}
        >
          <FiPlus /> Start Learning
        </button>
      )}
    </motion.div>
  );
};

const LearningPathCard = ({ path, onStepComplete }) => {
  const completedSteps =
    path.LearningSteps?.filter((s) => s.status === "completed").length || 0;
  const totalSteps = path.LearningSteps?.length || 0;
  const progressPct =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <motion.div
      className="path-card glass-card"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="path-header">
        <div className="path-icon">
          <FiTarget />
        </div>
        <div className="path-info">
          <h3>{path.title}</h3>
          <span className="path-role">{path.target_role}</span>
        </div>
        <div className="path-progress-badge">{progressPct}%</div>
      </div>

      <div className="path-progress-bar-container">
        <div className="path-progress-bar">
          <motion.div
            className="path-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="path-progress-label">
          {completedSteps}/{totalSteps} steps
        </span>
      </div>

      <div className="path-steps">
        {path.LearningSteps?.sort((a, b) => a.order_index - b.order_index).map(
          (step) => (
            <div
              key={step.id}
              className={`path-step ${step.status === "completed" ? "completed" : ""}`}
            >
              <button
                className="step-check"
                onClick={() =>
                  step.status !== "completed" &&
                  onStepComplete(path.id, step.id)
                }
                disabled={step.status === "completed"}
              >
                {step.status === "completed" ? (
                  <FiCheck />
                ) : (
                  <span className="step-number">{step.order_index + 1}</span>
                )}
              </button>
              <div className="step-info">
                <span className="step-title">{step.title}</span>
                {step.resource_url && (
                  <a
                    className="step-link"
                    href={step.resource_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Resource <FiChevronRight size={12} />
                  </a>
                )}
              </div>
              <span className="step-duration">{step.estimated_hours}h</span>
            </div>
          ),
        )}
      </div>
    </motion.div>
  );
};

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("skills");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showGenerate, setShowGenerate] = useState(false);
  const [targetRole, setTargetRole] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [skillsRes, userSkillsRes, pathsRes] = await Promise.all([
        api.get("/api/skills"),
        api.get("/api/skills/user/me"),
        api.get("/api/skills/paths/me"),
      ]);
      setSkills(skillsRes.data.data.skills || []);
      setUserSkills(userSkillsRes.data.data.userSkills || []);
      setPaths(pathsRes.data.data.paths || []);
    } catch {
      toast.error("Failed to load skills");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddSkill = async (skillId) => {
    try {
      await api.post("/api/skills/user", { skill_id: skillId });
      toast.success("Skill added! Start learning 📚");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add skill");
    }
  };

  const handleUpdateSkill = async (skillId, proficiency) => {
    try {
      await api.put(`/api/skills/user/${skillId}`, { proficiency });
      toast.success("Progress updated! +20 XP");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    }
  };

  const handleStepComplete = async (pathId, stepId) => {
    try {
      await api.put(`/api/skills/paths/${pathId}/steps/${stepId}`, {
        status: "completed",
      });
      toast.success("Step completed! 🎉");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to complete step");
    }
  };

  const handleGeneratePath = async () => {
    if (!targetRole.trim()) return toast.error("Enter a target role");
    try {
      await api.post("/api/ai/learning-path", { target_role: targetRole });
      toast.success("Learning path generated!");
      setShowGenerate(false);
      setTargetRole("");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to generate");
    }
  };

  const getUserSkill = (skillId) =>
    userSkills.find((us) => us.skill_id === skillId);
  const categories = [...new Set(skills.map((s) => s.category))];
  const filtered =
    categoryFilter === "all"
      ? skills
      : skills.filter((s) => s.category === categoryFilter);

  if (loading) {
    return (
      <div className="skills-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        <div className="skills-grid">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 180, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="skills-page">
      <div className="skills-header">
        <div>
          <h1>Skills & Learning</h1>
          <p className="skills-subtitle">
            {userSkills.length} skills tracked · {paths.length} paths
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowGenerate(true)}
        >
          <FiZap /> Generate Path
        </button>
      </div>

      <div className="skills-tabs">
        <button
          className={`tab ${activeTab === "skills" ? "active" : ""}`}
          onClick={() => setActiveTab("skills")}
        >
          <FiBook /> Skills
        </button>
        <button
          className={`tab ${activeTab === "paths" ? "active" : ""}`}
          onClick={() => setActiveTab("paths")}
        >
          <FiTarget /> Learning Paths
        </button>
      </div>

      {activeTab === "skills" && (
        <>
          <div className="category-filter">
            <button
              className={`chip ${categoryFilter === "all" ? "active" : ""}`}
              onClick={() => setCategoryFilter("all")}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                className={`chip ${categoryFilter === c ? "active" : ""}`}
                onClick={() => setCategoryFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="skills-grid">
            <AnimatePresence>
              {filtered.map((skill) => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  userSkill={getUserSkill(skill.id)}
                  onAdd={handleAddSkill}
                  onUpdate={handleUpdateSkill}
                />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {activeTab === "paths" && (
        <div className="paths-list">
          <AnimatePresence>
            {paths.map((path) => (
              <LearningPathCard
                key={path.id}
                path={path}
                onStepComplete={handleStepComplete}
              />
            ))}
          </AnimatePresence>
          {paths.length === 0 && (
            <div className="paths-empty">
              <FiTarget size={48} />
              <h3>No learning paths yet</h3>
              <p>Generate an AI-powered path for your target role</p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showGenerate && (
          <motion.div
            className="generate-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="generate-modal glass-card"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <div className="generate-header">
                <h2>
                  <FiZap /> Generate Learning Path
                </h2>
                <button
                  className="btn btn-ghost"
                  onClick={() => setShowGenerate(false)}
                >
                  <FiX />
                </button>
              </div>
              <p className="generate-desc">
                Enter your target career role and our AI will create a
                personalized learning path.
              </p>
              <div className="form-group">
                <label>Target Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                >
                  <option value="">Select a role...</option>
                  <option value="frontend_developer">Frontend Developer</option>
                  <option value="backend_developer">Backend Developer</option>
                  <option value="fullstack_developer">
                    Fullstack Developer
                  </option>
                  <option value="data_scientist">Data Scientist</option>
                  <option value="devops_engineer">DevOps Engineer</option>
                  <option value="mobile_developer">Mobile Developer</option>
                </select>
              </div>
              <div className="generate-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowGenerate(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleGeneratePath}
                >
                  <FiZap /> Generate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
