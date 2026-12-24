import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";

const COLUMNS = [
  { key: "TO_DO", label: "To Do" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "IN_REVIEW", label: "In Review" },
  { key: "DONE", label: "Done" },
];

const PRIORITY_COLORS = {
  HIGH: "#dc2626",
  MEDIUM: "#d97706",
  LOW: "#16a34a",
};

export default function BoardPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("MEDIUM");
  const [error, setError] = useState("");

  const loadBoard = async () => {
    try {
      const [projRes, issuesRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/issues?page=0&size=100`),
      ]);
      setProject(projRes.data);
      setIssues(issuesRes.data.content || []);
    } catch {
      setError("Failed to load board.");
    }
  };

  useEffect(() => {
    loadBoard();
  }, [projectId]);

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/projects/${projectId}/issues`, {
        title: newTitle,
        priority: newPriority,
      });
      setNewTitle("");
      setNewPriority("MEDIUM");
      await loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create issue");
    }
  };

  const handleMoveIssue = async (issue, newStatus) => {
    if (issue.status === newStatus) return;
    setError("");
    try {
      await api.patch(`/issues/${issue.id}`, {
        status: newStatus,
        version: issue.version,
      });
      // Reload so we always get the incremented @Version from the server
      await loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "Could not move issue (refresh and retry).");
      await loadBoard();
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: "24px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <Link to="/dashboard" style={{ fontSize: 13 }}>← Back to Dashboard</Link>
          <h2 style={{ margin: "4px 0" }}>
            {project ? `${project.projectKey} — ${project.name}` : "Loading Board..."}
          </h2>
        </div>
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <form onSubmit={handleCreateIssue} style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="New issue title..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          required
          style={{ flex: 1, padding: 8 }}
        />
        <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)} style={{ padding: 8 }}>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
        <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
          + Add Issue
        </button>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {COLUMNS.map((col) => {
          const colIssues = issues.filter((i) => i.status === col.key);
          return (
            <div
              key={col.key}
              style={{
                background: "#f3f4f6",
                borderRadius: 8,
                padding: 12,
                minHeight: 400,
              }}
            >
              <h4 style={{ margin: "0 0 12px 0", display: "flex", justifyContent: "space-between" }}>
                <span>{col.label}</span>
                <span style={{ color: "#6b7280" }}>{colIssues.length}</span>
              </h4>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {colIssues.map((issue) => (
                  <div
                    key={issue.id}
                    style={{
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: 6,
                      padding: 10,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{issue.title}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }}>
                      <span style={{ color: PRIORITY_COLORS[issue.priority] || "#374151", fontWeight: 600 }}>
                        {issue.priority}
                      </span>
                      <select
                        value={issue.status}
                        onChange={(e) => handleMoveIssue(issue, e.target.value)}
                        style={{ fontSize: 11, padding: "2px 4px" }}
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}