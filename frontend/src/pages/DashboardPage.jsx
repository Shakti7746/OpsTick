import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

const ROLE_STYLES = {
  ADMIN: "bg-purple-100 text-purple-700",
  PROJECT_MANAGER: "bg-blue-100 text-blue-700",
  MEMBER: "bg-slate-200 text-slate-700",
};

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">OpsTick</span>
            <p className="text-xs text-slate-500">Welcome back, {user?.fullName}</p>
          </div>
          <button
            onClick={handleLogout}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Workspaces Selector */}
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Workspaces
          </h2>
          {workspaces.length === 0 ? (
            <p className="text-sm text-slate-500">No workspaces yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {workspaces.map((ws) => {
                const isActive = selectedWs?.id === ws.id;
                return (
                  <button
                    key={ws.id}
                    onClick={() => setSelectedWs(ws)}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span>{ws.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        ROLE_STYLES[ws.role] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {ws.role}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Projects Grid */}
        {selectedWs && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Projects in {selectedWs.name}
            </h2>

            {projects.length === 0 ? (
              <p className="mb-6 text-sm text-slate-500">No projects in this workspace yet.</p>
            ) : (
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/projects/${p.id}/board`)}
                    className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow"
                  >
                    <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      {p.projectKey}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold text-slate-900 group-hover:text-blue-700">
                      {p.name}
                    </h3>
                    {p.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{p.description}</p>
                    )}
                    <div className="mt-4 text-xs font-semibold text-blue-600">
                      Open Kanban Board →
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(selectedWs.role === "ADMIN" || selectedWs.role === "PROJECT_MANAGER") && (
              <form
                onSubmit={handleCreateProject}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
              >
                <input
                  type="text"
                  placeholder="New project name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  required
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <input
                  type="text"
                  placeholder="Key (e.g. OPS)"
                  value={newProjectKey}
                  onChange={(e) => setNewProjectKey(e.target.value)}
                  maxLength={10}
                  required
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm uppercase focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 sm:w-36"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  + Create Project
                </button>
              </form>
            )}
          </section>
        )}
      </main>
    </div>
  );
}