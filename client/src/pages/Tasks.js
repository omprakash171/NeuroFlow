import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiCheck,
  FiTrash2,
  FiEdit3,
  FiClock,
  FiFlag,
  FiCalendar,
  FiZap,
  FiX,
  FiChevronDown,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Tasks.css";

const PRIORITIES = ["low", "medium", "high", "critical"];
const CATEGORIES = [
  "work",
  "personal",
  "learning",
  "health",
  "finance",
  "creative",
];
const ENERGY_LEVELS = ["low", "medium", "high"];

const priorityColors = {
  low: "#22c55e",
  medium: "#eab308",
  high: "#f97316",
  critical: "#ef4444",
};

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    category: "work",
    energy_level: "medium",
    estimated_minutes: 30,
    due_date: "",
    tags: "",
  });

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "medium",
        category: task.category || "work",
        energy_level: task.energy_level || "medium",
        estimated_minutes: task.estimated_minutes || 30,
        due_date: task.due_date ? task.due_date.split("T")[0] : "",
        tags: task.tags ? task.tags.join(", ") : "",
      });
    }
  }, [task]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    onSubmit({
      ...form,
      tags: form.tags
        ? form.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      due_date: form.due_date || null,
      estimated_minutes: parseInt(form.estimated_minutes) || 30,
    });
  };

  return (
    <motion.div
      className="task-form-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.form
        className="task-form glass-card"
        onSubmit={handleSubmit}
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
      >
        <div className="task-form-header">
          <h2>{task ? "Edit Task" : "New Task"}</h2>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            <FiX />
          </button>
        </div>
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What needs to be done?"
            autoFocus
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Add details..."
            rows={3}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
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
            <label>Energy Level</label>
            <select
              value={form.energy_level}
              onChange={(e) =>
                setForm({ ...form, energy_level: e.target.value })
              }
            >
              {ENERGY_LEVELS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Est. Minutes</label>
            <input
              type="number"
              value={form.estimated_minutes}
              onChange={(e) =>
                setForm({ ...form, estimated_minutes: e.target.value })
              }
              min={5}
              max={480}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="comma, separated"
            />
          </div>
        </div>
        <div className="task-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {task ? "Update" : "Create"} Task
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};

const TaskItem = ({ task, onToggle, onEdit, onDelete }) => {
  const isOverdue =
    task.due_date &&
    new Date(task.due_date) < new Date() &&
    task.status !== "completed";
  return (
    <motion.div
      className={`task-item ${task.status === "completed" ? "completed" : ""} ${isOverdue ? "overdue" : ""}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
    >
      <button
        className="task-check"
        onClick={() => onToggle(task)}
        style={{ borderColor: priorityColors[task.priority] }}
      >
        {task.status === "completed" && <FiCheck />}
      </button>
      <div className="task-content">
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          <span
            className="task-priority"
            style={{ color: priorityColors[task.priority] }}
          >
            <FiFlag size={12} /> {task.priority}
          </span>
          {task.category && (
            <span className="task-category">{task.category}</span>
          )}
          {task.due_date && (
            <span className={`task-due ${isOverdue ? "overdue-text" : ""}`}>
              <FiCalendar size={12} />{" "}
              {new Date(task.due_date).toLocaleDateString()}
            </span>
          )}
          {task.estimated_minutes && (
            <span className="task-time">
              <FiClock size={12} /> {task.estimated_minutes}m
            </span>
          )}
          {task.ai_score != null && (
            <span className="task-ai-score">
              <FiZap size={12} /> {Math.round(task.ai_score)}
            </span>
          )}
        </div>
        {task.tags && task.tags.length > 0 && (
          <div className="task-tags">
            {task.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="task-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
          <FiEdit3 />
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onDelete(task.id)}
        >
          <FiTrash2 />
        </button>
      </div>
    </motion.div>
  );
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("ai_score");
  const [showFilters, setShowFilters] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const params = {};
      if (filter !== "all") params.status = filter;
      if (search) params.search = search;
      if (sortBy) params.sort = sortBy;
      const { data } = await api.get("/api/tasks", { params });
      setTasks(data.data.tasks);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filter, search, sortBy]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (formData) => {
    try {
      await api.post("/api/tasks", formData);
      toast.success("Task created! +10 XP");
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create task");
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/api/tasks/${editingTask.id}`, formData);
      toast.success("Task updated");
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    }
  };

  const handleToggle = async (task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    try {
      await api.put(`/api/tasks/${task.id}`, { status: newStatus });
      if (newStatus === "completed") toast.success("Task completed! +25 XP 🎉");
      fetchTasks();
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      toast.success("Task deleted");
      fetchTasks();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handlePrioritize = async () => {
    try {
      await api.post("/api/ai/prioritize");
      toast.success("AI prioritization applied!");
      fetchTasks();
    } catch {
      toast.error("Prioritization failed");
    }
  };

  const active = tasks.filter((t) => t.status !== "completed");
  const completed = tasks.filter((t) => t.status === "completed");

  if (loading) {
    return (
      <div className="tasks-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="skeleton"
            style={{ height: 72, borderRadius: 12, marginTop: 12 }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="tasks-page">
      <div className="tasks-header">
        <div>
          <h1>Tasks</h1>
          <p className="tasks-subtitle">
            {active.length} active · {completed.length} completed
          </p>
        </div>
        <div className="tasks-header-actions">
          <button className="btn btn-secondary" onClick={handlePrioritize}>
            <FiZap /> AI Prioritize
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <FiPlus /> New Task
          </button>
        </div>
      </div>

      <div className="tasks-toolbar">
        <div className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className={`btn btn-ghost ${showFilters ? "active" : ""}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FiFilter /> Filters <FiChevronDown />
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="tasks-filters glass-card"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="filter-group">
              <label>Status</label>
              <div className="filter-chips">
                {["all", "pending", "in_progress", "completed"].map((f) => (
                  <button
                    key={f}
                    className={`chip ${filter === f ? "active" : ""}`}
                    onClick={() => setFilter(f)}
                  >
                    {f.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-group">
              <label>Sort By</label>
              <div className="filter-chips">
                {[
                  { v: "ai_score", l: "AI Score" },
                  { v: "due_date", l: "Due Date" },
                  { v: "priority", l: "Priority" },
                  { v: "createdAt", l: "Created" },
                ].map((s) => (
                  <button
                    key={s.v}
                    className={`chip ${sortBy === s.v ? "active" : ""}`}
                    onClick={() => setSortBy(s.v)}
                  >
                    {s.l}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="tasks-list">
        <AnimatePresence>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={(t) => setEditingTask(t)}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
        {tasks.length === 0 && (
          <div className="tasks-empty">
            <FiCheck size={48} />
            <h3>No tasks found</h3>
            <p>Create your first task to get started</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <TaskForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}
        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTask(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
