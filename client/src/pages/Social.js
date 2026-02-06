import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUsers,
  FiUserPlus,
  FiSearch,
  FiMessageCircle,
  FiPlus,
  FiX,
  FiCheck,
  FiStar,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import "./Social.css";

const ConnectionCard = ({ connection, onAccept, onRemove }) => {
  const user = connection.ConnectedUser || connection.User || {};
  return (
    <motion.div
      className="connection-card glass-card"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="connection-avatar">
        {user.avatar_url ? (
          <img src={user.avatar_url} alt={user.display_name} />
        ) : (
          <div className="avatar-placeholder">
            {(user.display_name || "?")[0].toUpperCase()}
          </div>
        )}
        <span className="connection-level">Lv.{user.level || 1}</span>
      </div>
      <div className="connection-info">
        <h3>{user.display_name || "User"}</h3>
        <span className="connection-username">
          @{user.username || "unknown"}
        </span>
        {user.bio && <p className="connection-bio">{user.bio}</p>}
      </div>
      <div className="connection-actions">
        {connection.status === "pending" && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onAccept(connection.id)}
          >
            <FiCheck /> Accept
          </button>
        )}
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onRemove(connection.id)}
        >
          <FiX />
        </button>
      </div>
    </motion.div>
  );
};

const CollabRoomCard = ({ room, onJoin }) => (
  <motion.div
    className="room-card glass-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="room-header">
      <h3>{room.name}</h3>
      <span className="room-type">{room.type}</span>
    </div>
    {room.description && <p className="room-desc">{room.description}</p>}
    <div className="room-meta">
      <span>
        <FiUsers size={14} /> {room.CollabMembers?.length || 0} members
      </span>
      <span className="room-max">max {room.max_members}</span>
    </div>
    {room.topic && <div className="room-topic">{room.topic}</div>}
    <button className="btn btn-primary btn-sm" onClick={() => onJoin(room.id)}>
      <FiUserPlus /> Join Room
    </button>
  </motion.div>
);

const SkillMatch = ({ match }) => (
  <motion.div
    className="match-card glass-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="match-avatar">
      <div className="avatar-placeholder">
        {(match.display_name || "?")[0].toUpperCase()}
      </div>
    </div>
    <div className="match-info">
      <h3>{match.display_name}</h3>
      <div className="match-skills">
        {match.shared_skills?.map((s) => (
          <span key={s} className="match-skill-tag">
            <FiStar size={10} /> {s}
          </span>
        ))}
      </div>
      <span className="match-score">
        {Math.round(match.match_score * 100)}% match
      </span>
    </div>
  </motion.div>
);

export default function Social() {
  const [connections, setConnections] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("connections");
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
    type: "study",
    max_members: 10,
    topic: "",
  });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [connRes, roomRes, matchRes] = await Promise.allSettled([
          api.get("/api/social/connections"),
          api.get("/api/social/rooms"),
          api.get("/api/social/skill-matches"),
        ]);
        if (connRes.status === "fulfilled")
          setConnections(connRes.value.data.data.connections || []);
        if (roomRes.status === "fulfilled")
          setRooms(roomRes.value.data.data.rooms || []);
        if (matchRes.status === "fulfilled")
          setMatches(matchRes.value.data.data.matches || []);
      } catch {
        toast.error("Failed to load social data");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleAccept = async (id) => {
    try {
      await api.put(`/api/social/connections/${id}`, { status: "accepted" });
      toast.success("Connection accepted!");
      const { data } = await api.get("/api/social/connections");
      setConnections(data.data.connections || []);
    } catch {
      toast.error("Failed to accept");
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/api/social/connections/${id}`);
      toast.success("Connection removed");
      setConnections((prev) => prev.filter((c) => c.id !== id));
    } catch {
      toast.error("Failed to remove");
    }
  };

  const handleJoinRoom = async (id) => {
    try {
      await api.post(`/api/social/rooms/${id}/join`);
      toast.success("Joined room!");
      const { data } = await api.get("/api/social/rooms");
      setRooms(data.data.rooms || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to join");
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomForm.name.trim()) return toast.error("Name required");
    try {
      await api.post("/api/social/rooms", roomForm);
      toast.success("Room created!");
      setShowCreate(false);
      setRoomForm({
        name: "",
        description: "",
        type: "study",
        max_members: 10,
        topic: "",
      });
      const { data } = await api.get("/api/social/rooms");
      setRooms(data.data.rooms || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create");
    }
  };

  if (loading) {
    return (
      <div className="social-page">
        <div
          className="skeleton skeleton-text"
          style={{ width: "40%", height: 32 }}
        />
        <div className="social-grid">
          {[...Array(4)].map((_, i) => (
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
    <div className="social-page">
      <div className="social-header">
        <div>
          <h1>Social</h1>
          <p className="social-subtitle">
            {connections.length} connections · {rooms.length} rooms
          </p>
        </div>
        {activeTab === "rooms" && (
          <button
            className="btn btn-primary"
            onClick={() => setShowCreate(true)}
          >
            <FiPlus /> Create Room
          </button>
        )}
      </div>

      <div className="social-tabs">
        {[
          { key: "connections", icon: FiUsers, label: "Connections" },
          { key: "rooms", icon: FiMessageCircle, label: "Rooms" },
          { key: "matches", icon: FiStar, label: "Skill Matches" },
        ].map((t) => (
          <button
            key={t.key}
            className={`tab ${activeTab === t.key ? "active" : ""}`}
            onClick={() => setActiveTab(t.key)}
          >
            <t.icon /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === "connections" && (
        <>
          <div className="search-bar">
            <FiSearch />
            <input
              type="text"
              placeholder="Search connections..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="social-grid">
            <AnimatePresence>
              {connections
                .filter((c) => {
                  if (!search) return true;
                  const u = c.ConnectedUser || c.User || {};
                  return (u.display_name || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());
                })
                .map((c) => (
                  <ConnectionCard
                    key={c.id}
                    connection={c}
                    onAccept={handleAccept}
                    onRemove={handleRemove}
                  />
                ))}
            </AnimatePresence>
            {connections.length === 0 && (
              <div className="social-empty">
                <FiUsers size={48} />
                <h3>No connections yet</h3>
                <p>Check skill matches to find people with similar interests</p>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === "rooms" && (
        <div className="social-grid">
          <AnimatePresence>
            {rooms.map((r) => (
              <CollabRoomCard key={r.id} room={r} onJoin={handleJoinRoom} />
            ))}
          </AnimatePresence>
          {rooms.length === 0 && (
            <div className="social-empty">
              <FiMessageCircle size={48} />
              <h3>No rooms yet</h3>
              <p>Create a room to collaborate with others</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "matches" && (
        <div className="social-grid">
          <AnimatePresence>
            {matches.map((m, i) => (
              <SkillMatch key={i} match={m} />
            ))}
          </AnimatePresence>
          {matches.length === 0 && (
            <div className="social-empty">
              <FiStar size={48} />
              <h3>No matches yet</h3>
              <p>Add skills to find people with similar interests</p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showCreate && (
          <motion.div
            className="room-form-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.form
              className="room-form glass-card"
              onSubmit={handleCreateRoom}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <div className="room-form-header">
                <h2>Create Room</h2>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowCreate(false)}
                >
                  <FiX />
                </button>
              </div>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={roomForm.name}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, name: e.target.value })
                  }
                  placeholder="Room name"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={roomForm.description}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, description: e.target.value })
                  }
                  rows={2}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={roomForm.type}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, type: e.target.value })
                    }
                  >
                    <option value="study">Study</option>
                    <option value="accountability">Accountability</option>
                    <option value="project">Project</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Max Members</label>
                  <input
                    type="number"
                    value={roomForm.max_members}
                    min={2}
                    max={50}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        max_members: parseInt(e.target.value) || 10,
                      })
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Topic</label>
                <input
                  type="text"
                  value={roomForm.topic}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, topic: e.target.value })
                  }
                  placeholder="Current focus topic"
                />
              </div>
              <div className="room-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
