import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("opstick_user") || "null");

  useEffect(() => {
    const loadWorkspaces = async () => {
      try {
        const { data } = await api.get("/workspaces");
        setWorkspaces(data);
      } catch {
        setError("Failed to load workspaces. Please log in again.");
      }
    };
    loadWorkspaces();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("opstick_token");
    localStorage.removeItem("opstick_user");
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 800, margin: "40px auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Welcome, {user?.fullName}</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <h3>Your Workspaces</h3>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {workspaces.length === 0 ? (
        <p>No workspaces yet.</p>
      ) : (
        <ul>
          {workspaces.map((ws) => (
            <li key={ws.id}>
              <strong>{ws.name}</strong> ({ws.slug}) — Role: <code>{ws.role}</code>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}