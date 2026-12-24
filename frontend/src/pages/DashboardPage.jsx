import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWs, setSelectedWs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectKey, setNewProjectKey] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("opstick_user") || "null");

  useEffect(() => {
    const loadWorkspaces = async () => {
      try {
        const { data } = await api.get("/workspaces");
        setWorkspaces(data);
        if (data.length > 0) setSelectedWs(data[0]);
      } catch {
        setError("Failed to load workspaces. Please log in again.");
      }
    };
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (!selectedWs) return;
    const loadProjects = async () => {
      try {
        const { data } = await api.get(`/workspaces/${selectedWs.id}/projects`);
        setProjects(data);
      } catch {
        setError("Failed to load projects.");
      }
    };
    loadProjects();
  }, [selectedWs]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post(`/workspaces/${selectedWs.id}/projects`, {
        name: newProjectName,
        projectKey: newProjectKey.toUpperCase(),
        description: "",
      });
      setProjects((prev) => [...prev, data]);
      setNewProjectName("");
      setNewProjectKey("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create project");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("opstick_token");
    localStorage.removeItem("opstick_user");
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Welcome, {user?.fullName}</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <h3>Workspaces</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
        {workspaces.map((ws) => (
          <button
            key={ws.id}
            onClick={() => setSelectedWs(ws)}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              fontWeight: selectedWs?.id === ws.id ? "bold" : "normal",
              border: selectedWs?.id === ws.id ? "2px solid #2563eb" : "1px solid #ccc",
              borderRadius: 6,
              background: selectedWs?.id === ws.id ? "#eff6ff" : "#fff",
            }}
          >
            {ws.name} ({ws.role})
          </button>
        ))}
      </div>

      {selectedWs && (
        <>
          <h3>Projects in {selectedWs.name}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => navigate(`/projects/${p.id}/board`)}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  padding: 16,
                  cursor: "pointer",
                  background: "#fafafa",
                }}
              >
                <div style={{ fontSize: 12, color: "#666" }}>{p.projectKey}</div>
                <div style={{ fontWeight: "bold", marginTop: 4 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: "#2563eb", marginTop: 8 }}>Open Board →</div>
              </div>
            ))}
          </div>

          {(selectedWs.role === "ADMIN" || selectedWs.role === "PROJECT_MANAGER") && (
            <form onSubmit={handleCreateProject} style={{ display: "flex", gap: 8, marginTop: 20 }}>
              <input
                type="text"
                placeholder="New project name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Key (e.g. OPS)"
                value={newProjectKey}
                onChange={(e) => setNewProjectKey(e.target.value)}
                maxLength={10}
                required
                style={{ width: 120 }}
              />
              <button type="submit">+ Create Project</button>
            </form>
          )}
        </>
      )}
    </div>
  );
}