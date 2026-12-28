import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import logoImg from "../assets/opstick_logo.png";

const ROLE_STYLES = {
  ADMIN: "bg-purple-100 text-purple-700",
  PROJECT_MANAGER: "bg-blue-100 text-blue-700",
  MEMBER: "bg-slate-200 text-slate-700",
};

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWs, setSelectedWs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  // Create Workspace state
  const [newWsName, setNewWsName] = useState("");
  const [newWsSlug, setNewWsSlug] = useState("");

  // Create Project state
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectKey, setNewProjectKey] = useState("");

  // Invite Member state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("MEMBER");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("opstick_user") || "null");

  const loadWorkspaces = async (selectId = null) => {
    try {
      const { data } = await api.get("/workspaces");
      setWorkspaces(data);
      if (selectId) {
        const match = data.find((w) => w.id === selectId);
        if (match) setSelectedWs(match);
      } else if (data.length > 0 && !selectedWs) {
        setSelectedWs(data[0]);
      }
    } catch {
      setError("Failed to load workspaces. Please log in again.");
    }
  };

  useEffect(() => {
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (!selectedWs) return;
    const loadWorkspaceDetails = async () => {
      try {
        const [projRes, memRes] = await Promise.all([
          api.get(`/workspaces/${selectedWs.id}/projects`),
          api.get(`/workspaces/${selectedWs.id}/members`),
        ]);
        setProjects(projRes.data);
        setMembers(memRes.data);
      } catch {
        setError("Failed to load workspace details.");
      }
    };
    loadWorkspaceDetails();
  }, [selectedWs]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await api.post("/workspaces", {
        name: newWsName,
        slug: newWsSlug.toLowerCase().trim(),
      });
      setNewWsName("");
      setNewWsSlug("");
      setSuccess(`Workspace "${data.name}" created!`);
      await loadWorkspaces(data.id);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create workspace.");
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await api.post(`/workspaces/${selectedWs.id}/projects`, {
        name: newProjectName,
        projectKey: newProjectKey.toUpperCase(),
        description: "",
      });
      setProjects((prev) => [...prev, data]);
      setNewProjectName("");
      setNewProjectKey("");
      setSuccess(`Project "${data.name}" created!`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create project.");
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await api.post(`/workspaces/${selectedWs.id}/members`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setMembers((prev) => [...prev, data]);
      setInviteEmail("");
      setInviteRole("MEMBER");
      setSuccess(`Added ${data.email} as ${data.role}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add member.");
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
  <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
    <div className="flex items-center gap-3">
      {/* Logo Image */}
      <img src={logoImg} alt="OpsTick Logo" className="h-9 w-auto object-contain" />
      <div className="border-l border-slate-200 pl-3">
        <p className="text-xs text-slate-500 font-medium">Welcome back, {user?.fullName}</p>
      </div>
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
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Workspaces Selector + Create Workspace */}
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Workspaces
          </h2>
          {workspaces.length === 0 ? (
            <p className="mb-4 text-sm text-slate-500">No workspaces yet. Create one below.</p>
          ) : (
            <div className="mb-4 flex flex-wrap gap-2.5">
              {workspaces.map((ws) => {
                const isActive = selectedWs?.id === ws.id;
                return (
                  <button
                    key={ws.id}
                    onClick={() => {
                      setSelectedWs(ws);
                      setError("");
                      setSuccess("");
                    }}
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

          {/* Create Workspace Form */}
          <form
            onSubmit={handleCreateWorkspace}
            className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
          >
            <input
              type="text"
              placeholder="New workspace name"
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              required
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <input
              type="text"
              placeholder="Slug (e.g. my-team)"
              value={newWsSlug}
              onChange={(e) => setNewWsSlug(e.target.value)}
              required
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 sm:w-44"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              + New Workspace
            </button>
          </form>
        </section>

        {selectedWs && (
          <>
            {/* Projects Grid */}
            <section className="mb-10">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Projects in {selectedWs.name}
              </h2>

              {projects.length === 0 ? (
                <p className="mb-4 text-sm text-slate-500">No projects in this workspace yet.</p>
              ) : (
                <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

            {/* Members & Invite Section */}
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Members ({members.length})
              </h2>

              <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <ul className="divide-y divide-slate-100">
                  {members.map((m) => (
                    <li key={m.userId} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <span className="font-semibold text-slate-900">{m.fullName}</span>
                        <span className="ml-2 text-slate-500">{m.email}</span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ROLE_STYLES[m.role] || "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {m.role}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedWs.role === "ADMIN" && (
                <form
                  onSubmit={handleInviteMember}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
                >
                  <input
                    type="email"
                    placeholder="Registered user email (e.g. pm@opstick.com)"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="MEMBER">MEMBER</option>
                    <option value="PROJECT_MANAGER">PROJECT_MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    + Add Member
                  </button>
                </form>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}