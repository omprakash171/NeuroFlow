import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiCheck,
  FiX,
  FiTrendingUp,
  FiCalendar,
  FiTarget,
  FiZap,
  FiTrash2,
  FiEdit3,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Habits.css";

const FREQUENCIES = ["daily", "weekly", "monthly"];
const CATEGORIES = [
  "health",
  "productivity",
  "learning",
  "mindfulness",
  "fitness",
  "social",
  "creative",
];
const ICONS = [
  "🏃",
  "📖",
  "🧘",
  "💧",
  "🎯",
  "💪",
  "🎨",
  "✍️",
  "🎵",
  "😴",
  "🍎",
  "📝",
  "🧠",
  "☀️",
  "🌙",
];

const HabitForm = ({ habit, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    frequency: "daily",
    category: "health",
    target_count: 1,
    icon: "🎯",
    color: "#6366f1",
  });

  useEffect(() => {
    if (habit) {
      setForm({
        name: habit.name || "",
        description: habit.description || "",
        frequency: habit.frequency || "daily",
        category: habit.category || "health",
        target_count: habit.target_count || 1,
        icon: habit.icon || "🎯",
        color: habit.color || "#6366f1",
      });
    }
  }, [habit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required");
    onSubmit(form);
  };

  return (
    <motion.div
      className="habit-form-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.form
        className="habit-form glass-card"
        onSubmit={handleSubmit}
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
      >
        <div className="habit-form-header">
          <h2>{habit ? "Edit Habit" : "New Habit"}</h2>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            <FiX />
          </button>
        </div>
        <div className="form-group">
          <label>Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Morning meditation"
            autoFocus
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Why is this habit important?"
            rows={2}
          />
        </div>
        <div className="form-group">
          <label>Icon</label>
          <div className="icon-picker">
            {ICONS.map((ic) => (
              <button
                key={ic}
                type="button"
                className={`icon-option ${form.icon === ic ? "active" : ""}`}
                onClick={() => setForm({ ...form, icon: ic })}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Frequency</label>
            <select
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Daily Target</label>
            <input
              type="number"
              value={form.target_count}
              min={1}
              max={20}
              onChange={(e) =>
                setForm({
                  ...form,
                  target_count: parseInt(e.target.value) || 1,
                })
              }
            />
          </div>
          <div className="form-group">
            <label>Color</label>
            <input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </div>
        </div>
        <div className="habit-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {habit ? "Update" : "Create"} Habit
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};

const HabitCard = ({ habit, onLog, onEdit, onDelete, prediction }) => {
  const completedToday = habit.HabitLogs?.some(
    (l) =>
      new Date(l.completed_at).toDateString() === new Date().toDateString(),
  );

  const weekDays = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const logged = habit.HabitLogs?.some(
      (l) => new Date(l.completed_at).toDateString() === d.toDateString(),
    );
    return { date: d, logged };
  });

  return (
    <motion.div
      className="habit-card glass-card"
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="habit-card-top">
        <div
          className="habit-icon"
          style={{ background: habit.color + "22", color: habit.color }}
        >
          {habit.icon || "🎯"}
        </div>
        <div className="habit-info">
          <h3>{habit.name}</h3>
          <span className="habit-freq">
            {habit.frequency} · {habit.category}
          </span>
        </div>
        <div className="habit-card-actions">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(habit)}
          >
            <FiEdit3 />
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onDelete(habit.id)}
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      <div className="habit-week">
        {weekDays.map((d, i) => (
          <div
            key={i}
            className={`week-day ${d.logged ? "logged" : ""}`}
            style={
              d.logged
                ? { background: habit.color, borderColor: habit.color }
                : {}
            }
          >
            <span className="week-day-label">
              {d.date.toLocaleDateString("en", { weekday: "narrow" })}
            </span>
          </div>
        ))}
      </div>

      <div className="habit-stats-row">
        <div className="habit-stat">
          <FiTrendingUp size={14} />
          <span>{habit.current_streak || 0} streak</span>
        </div>
        <div className="habit-stat">
          <FiTarget size={14} />
          <span>{habit.best_streak || 0} best</span>
        </div>
        {prediction && (
          <div className="habit-stat">
            <FiZap size={14} />
            <span>{Math.round(prediction.probability * 100)}% likely</span>
          </div>
        )}
      </div>

      <button
        className={`btn habit-log-btn ${completedToday ? "btn-success" : "btn-primary"}`}
        onClick={() => !completedToday && onLog(habit.id)}
        disabled={completedToday}
      >
        {completedToday ? (
          <>
            <FiCheck /> Done Today
          </>
        ) : (
          <>
            <FiPlus /> Log Today
          </>
        )}
      </button>
    </motion.div>
  );
};

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const fetchHabits = useCallback(async () => {
    try {
      const { data } = await api.get("/api/habits");
      setHabits(data.data.habits);
    } catch {
      toast.error("Failed to load habits");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPredictions = useCallback(async () => {
    try {
      const { data } = await api.get("/api/ai/habit-predictions");
      setPredictions(data.data.predictions || []);
    } catch {}
  }, []);

  useEffect(() => {
    fetchHabits();
    fetchPredictions();
  }, [fetchHabits, fetchPredictions]);

  const handleCreate = async (formData) => {
    try {
      await api.post("/api/habits", formData);
      toast.success("Habit created! 🌱");
      setShowForm(false);
      fetchHabits();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create");
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/api/habits/${editingHabit.id}`, formData);
      toast.success("Habit updated");
      setEditingHabit(null);
      fetchHabits();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    }
  };

  const handleLog = async (habitId) => {
    try {
      const { data } = await api.post(`/api/habits/${habitId}/log`);
      toast.success(`Logged! +${data.data.xp_earned || 15} XP 🔥`);
      fetchHabits();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to log");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/habits/${id}`);
      toast.success("Habit deleted");
      fetchHabits();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const getPrediction = (habitId) =>
    predictions.find((p) => p.habitId === habitId);

  if (loading) {
    return (
      <div className="habits-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        <div className="habits-grid">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 220, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="habits-page">
      <div className="habits-header">
        <div>
          <h1>Habits</h1>
          <p className="habits-subtitle">{habits.length} habits tracked</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <FiPlus /> New Habit
        </button>
      </div>

      <div className="habits-grid">
        <AnimatePresence>
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              prediction={getPrediction(habit.id)}
              onLog={handleLog}
              onEdit={(h) => setEditingHabit(h)}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
      </div>

      {habits.length === 0 && (
        <div className="habits-empty">
          <FiCalendar size={48} />
          <h3>No habits yet</h3>
          <p>Build consistency by tracking your daily habits</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <FiPlus /> Create First Habit
          </button>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <HabitForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}
        {editingHabit && (
          <HabitForm
            habit={editingHabit}
            onSubmit={handleUpdate}
            onCancel={() => setEditingHabit(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
