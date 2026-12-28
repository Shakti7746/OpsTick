import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

const ROLE_STYLES = {
  ADMIN: "bg-purple-100 text-purple-700 border-purple-200",
  PROJECT_MANAGER: "bg-blue-100 text-blue-700 border-blue-200",
  MEMBER: "bg-slate-100 text-slate-700 border-slate-200",
};

function OpsTickLogo({ className = "w-7 h-7", idSuffix = "" }) {
  const gradId = `opstickDashGrad${idSuffix}`;
  const maskId = `opstickDashMask${idSuffix}`;
  return (
    <svg
      className={`${className} -rotate-12`}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OpsTick Logo"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <mask id={maskId}>
          <rect x="0" y="0" width="64" height="64" fill="white" />
          <circle cx="4" cy="32" r="8" fill="black" />
          <circle cx="60" cy="32" r="8" fill="black" />
          <line x1="20" y1="14" x2="20" y2="50" stroke="black" strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M28 33L36 41L50 24" stroke="black" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <rect x="4" y="14" width="56" height="36" rx="6" fill={`url(#${gradId})`} mask={`url(#${maskId})`} />
    </svg>
  );
}

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";
}

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWs, setSelectedWs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("overview"); // overview | projects | members
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modal states
  const [showWsModal, setShowWsModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);

  // Form states
  const [newWsName, setNewWsName] = useState("");
  const [newWsSlug, setNewWsSlug] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectKey, setNewProjectKey] = useState("");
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
      setShowWsModal(false);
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
      setShowProjectModal(false);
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
      setShowMemberModal(false);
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

  const canManageProjects =
    selectedWs?.role === "ADMIN" || selectedWs?.role === "PROJECT_MANAGER";
  const isAdmin = selectedWs?.role === "ADMIN";

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Dark Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#070E20] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <OpsTickLogo className="w-7 h-7" idSuffix="Side" />
            <span className="text-xl font-extrabold tracking-tight text-white">
              Ops<span className="text-[#06B6D4]">Tick</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Menu
            </p>
            <nav className="space-y-1">
              {[
                { key: "overview", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
                { key: "projects", label: "Projects", icon: "M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" },
                { key: "members", label: "Team Members", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
              ].map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-blue-600/20 text-cyan-300"
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                    }`}
                  >
                    <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Workspaces List */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Workspaces
              </p>
              <button
                type="button"
                onClick={() => setShowWsModal(true)}
                title="Create Workspace"
                className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-400"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <div className="space-y-1">
              {workspaces.length === 0 ? (
                <p className="px-3 text-xs text-slate-500">No workspaces yet</p>
              ) : (
                workspaces.map((ws) => {
                  const isActive = selectedWs?.id === ws.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setSelectedWs(ws);
                        setError("");
                        setSuccess("");
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                        isActive
                          ? "bg-slate-800/90 font-semibold text-white"
                          : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                      }`}
                    >
                      <span className="truncate">{ws.name}</span>
                      <span className="ml-2 h-2 w-2 shrink-0 rounded-full bg-cyan-400 opacity-80" />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-xs font-bold text-white">
              {getInitials(user?.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.fullName || "User"}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                {selectedWs ? selectedWs.name : "Welcome to OpsTick"}
              </h1>
              {selectedWs && (
                <p className="text-xs text-slate-500">
                  Workspace slug: <span className="font-mono text-slate-600">{selectedWs.slug}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {selectedWs && isAdmin && (
              <button
                type="button"
                onClick={() => setShowMemberModal(true)}
                className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                + Add Member
              </button>
            )}
            {selectedWs && canManageProjects && (
              <button
                type="button"
                onClick={() => setShowProjectModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                + New Project
              </button>
            )}
            {!selectedWs && (
              <button
                type="button"
                onClick={() => setShowWsModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                + New Workspace
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Body */}
        <main className="flex-1 px-4 py-6 sm:px-8 max-w-6xl w-full mx-auto">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          {!selectedWs ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <OpsTickLogo className="w-7 h-7" idSuffix="Empty" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">No workspaces yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create your first isolated workspace to start managing projects and sprints.
              </p>
              <button
                type="button"
                onClick={() => setShowWsModal(true)}
                className="mt-5 cursor-pointer rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                + Create Workspace
              </button>
            </div>
          ) : (
            <>
              {/* Summary Stat Cards */}
              {activeTab === "overview" && (
                <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <p className="text-xs font-medium text-slate-500">Workspaces</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{workspaces.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <p className="text-xs font-medium text-slate-500">Projects</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{projects.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <p className="text-xs font-medium text-slate-500">Team Members</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{members.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <p className="text-xs font-medium text-slate-500">Your Role</p>
                    <span
                      className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        ROLE_STYLES[selectedWs.role] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {selectedWs.role}
                    </span>
                  </div>
                </div>
              )}

              {/* Projects Section */}
              {(activeTab === "overview" || activeTab === "projects") && (
                <section className="mb-10">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Projects ({projects.length})
                    </h2>
                    {canManageProjects && (
                      <button
                        type="button"
                        onClick={() => setShowProjectModal(true)}
                        className="cursor-pointer text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        + Create project
                      </button>
                    )}
                  </div>

                  {projects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                      No projects in this workspace yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {projects.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => navigate(`/projects/${p.id}/board`)}
                          className="group cursor-pointer rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-mono font-semibold text-[#2563EB]">
                              {p.projectKey}
                            </span>
                            <span className="h-2 w-2 rounded-full bg-emerald-400" title="Active" />
                          </div>
                          <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-[#2563EB]">
                            {p.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                            {p.description || "Kanban board & sprint workflow"}
                          </p>
                          <div className="mt-4 flex items-center text-xs font-semibold text-[#2563EB]">
                            Open Board
                            <svg className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Members Section */}
              {(activeTab === "overview" || activeTab === "members") && (
                <section>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Team Members ({members.length})
                    </h2>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setShowMemberModal(true)}
                        className="cursor-pointer text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        + Invite member
                      </button>
                    )}
                  </div>

                  <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
                    <ul className="divide-y divide-slate-100">
                      {members.map((m) => (
                        <li
                          key={m.userId}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                              {getInitials(m.fullName)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{m.fullName}</p>
                              <p className="text-xs text-slate-500">{m.email}</p>
                            </div>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              ROLE_STYLES[m.role] || "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {m.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* Create Workspace Modal */}
      {showWsModal && (
        <div
          onClick={() => setShowWsModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create Workspace</h3>
              <button type="button" onClick={() => setShowWsModal(false)} className="cursor-pointer text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Workspace Name</label>
                <input
                  type="text"
                  placeholder="e.g. OpsTick Engineering"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">URL Slug</label>
                <input
                  type="text"
                  placeholder="e.g. opstick-eng"
                  value={newWsSlug}
                  onChange={(e) => setNewWsSlug(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Create Workspace
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {showProjectModal && (
        <div
          onClick={() => setShowProjectModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create Project</h3>
              <button type="button" onClick={() => setShowProjectModal(false)} className="cursor-pointer text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Project Name</label>
                <input
                  type="text"
                  placeholder="e.g. Core API"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Project Key</label>
                <input
                  type="text"
                  placeholder="e.g. OPS"
                  value={newProjectKey}
                  onChange={(e) => setNewProjectKey(e.target.value)}
                  maxLength={10}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono uppercase focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Create Project
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showMemberModal && (
        <div
          onClick={() => setShowMemberModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Add Workspace Member</h3>
              <button type="button" onClick={() => setShowMemberModal(false)} className="cursor-pointer text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>
            <form onSubmit={handleInviteMember} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Registered User Email
                </label>
                <input
                  type="email"
                  placeholder="teammate@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="PROJECT_MANAGER">PROJECT_MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Add Member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}