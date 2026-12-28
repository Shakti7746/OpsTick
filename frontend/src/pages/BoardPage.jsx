import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";

const COLUMNS = [
  { key: "TO_DO", label: "To Do", dot: "bg-slate-400", badge: "bg-slate-200/80 text-slate-700" },
  { key: "IN_PROGRESS", label: "In Progress", dot: "bg-blue-500", badge: "bg-blue-100 text-blue-700" },
  { key: "IN_REVIEW", label: "In Review", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700" },
  { key: "DONE", label: "Done", dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-700" },
];

const PRIORITY_STYLES = {
  HIGH: "bg-rose-50 text-rose-700 border-rose-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  LOW: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function OpsTickLogo({ className = "w-7 h-7", idSuffix = "" }) {
  const gradId = `opstickBoardGrad${idSuffix}`;
  const maskId = `opstickBoardMask${idSuffix}`;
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
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

export default function BoardPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("opstick_user") || "null");

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("MEDIUM");
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Drag-and-drop state
  const [draggedIssueId, setDraggedIssueId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Create Issue Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Issue Details & Comments Modal state
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [modalError, setModalError] = useState("");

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

  const openIssueModal = async (issue) => {
    setSelectedIssue(issue);
    setModalError("");
    setNewComment("");
    try {
      const { data } = await api.get(`/issues/${issue.id}/comments`);
      setComments(data);
    } catch {
      setModalError("Failed to load comments.");
      setComments([]);
    }
  };

  const closeIssueModal = () => {
    setSelectedIssue(null);
    setComments([]);
    setNewComment("");
    setModalError("");
  };

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setError("");
    try {
      await api.post(`/projects/${projectId}/issues`, {
        title: newTitle.trim(),
        priority: newPriority,
      });
      setNewTitle("");
      setNewPriority("MEDIUM");
      setShowCreateModal(false);
      await loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create issue.");
    }
  };

  const handleMoveIssue = async (issue, newStatus) => {
    if (!issue || issue.status === newStatus) return;
    setError("");
    try {
      await api.patch(`/issues/${issue.id}`, {
        status: newStatus,
        version: issue.version,
      });
      await loadBoard();
      if (selectedIssue?.id === issue.id) {
        const updated = await api.get(`/issues/${issue.id}`);
        setSelectedIssue(updated.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not move issue (refresh and retry)."
      );
      await loadBoard();
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setModalError("");
    try {
      const { data } = await api.post(`/issues/${selectedIssue.id}/comments`, {
        body: newComment.trim(),
      });
      setComments((prev) => [...prev, data]);
      setNewComment("");
    } catch (err) {
      setModalError(err.response?.data?.message || "Could not post comment.");
    }
  };

  const handleDeleteIssue = async (issueId) => {
    if (!window.confirm("Delete this issue permanently?")) return;
    setModalError("");
    try {
      await api.delete(`/issues/${issueId}`);
      closeIssueModal();
      await loadBoard();
    } catch (err) {
      setModalError(
        err.response?.data?.message || "You do not have permission to delete this issue."
      );
    }
  };

  const handleDropOnColumn = (colKey) => {
    setDragOverCol(null);
    if (!draggedIssueId) return;
    const issue = issues.find((i) => i.id === draggedIssueId);
    setDraggedIssueId(null);
    if (issue && issue.status !== colKey) {
      handleMoveIssue(issue, colKey);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("opstick_token");
    localStorage.removeItem("opstick_user");
    navigate("/login");
  };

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

        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Navigation
            </p>
            <nav className="space-y-1">
              <Link
                to="/dashboard"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
              >
                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Dashboard
              </Link>
              <div className="flex items-center gap-3 rounded-lg bg-blue-600/20 px-3 py-2 text-sm font-medium text-cyan-300">
                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                </svg>
                Kanban Board
              </div>
            </nav>
          </div>

          {project && (
            <div className="mx-1 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <span className="inline-block rounded bg-blue-500/20 px-2 py-0.5 text-[11px] font-mono font-semibold text-cyan-300">
                {project.projectKey}
              </span>
              <p className="mt-2 text-sm font-bold text-white">{project.name}</p>
              <p className="mt-1 text-xs text-slate-400">
                {issues.length} {issues.length === 1 ? "issue" : "issues"} on board
              </p>
            </div>
          )}
        </div>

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
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Board Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {project && (
                  <span className="hidden sm:inline-block rounded bg-blue-50 px-2 py-0.5 text-xs font-mono font-semibold text-[#2563EB]">
                    {project.projectKey}
                  </span>
                )}
                <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
                  {project ? project.name : "Loading Board..."}
                </h1>
              </div>
              <p className="hidden sm:block text-xs text-slate-500">
                Drag and drop cards between columns · Optimistic locking enabled
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            + New Issue
          </button>
        </header>

        {/* Board Canvas */}
        <main className="flex-1 overflow-x-auto px-4 py-6 sm:px-8">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Kanban Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 min-w-[280px]">
            {COLUMNS.map((col) => {
              const colIssues = issues.filter((i) => i.status === col.key);
              const isOver = dragOverCol === col.key;
              return (
                <div
                  key={col.key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCol(col.key);
                  }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnColumn(col.key);
                  }}
                  className={`flex min-h-[480px] flex-col rounded-2xl border p-3 transition-colors ${
                    isOver
                      ? "border-blue-400 bg-blue-50/70"
                      : "border-slate-200/80 bg-slate-100/70"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between px-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        {col.label}
                      </h2>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${col.badge}`}>
                      {colIssues.length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {colIssues.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300/80 bg-white/40 px-3 py-6 text-center text-xs text-slate-400">
                        Drop issues here
                      </div>
                    ) : (
                      colIssues.map((issue) => (
                        <div
                          key={issue.id}
                          draggable
                          onDragStart={() => setDraggedIssueId(issue.id)}
                          onDragEnd={() => {
                            setDraggedIssueId(null);
                            setDragOverCol(null);
                          }}
                          onClick={() => openIssueModal(issue)}
                          className={`group cursor-pointer rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition hover:border-blue-300 hover:shadow-md ${
                            draggedIssueId === issue.id ? "opacity-50" : ""
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono font-semibold text-slate-400">
                              {project?.projectKey ? `${project.projectKey}-${issue.id}` : `#${issue.id}`}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                                PRIORITY_STYLES[issue.priority] || "bg-slate-100 text-slate-700 border-slate-200"
                              }`}
                            >
                              {issue.priority}
                            </span>
                          </div>

                          <p className="mb-3 text-sm font-semibold text-slate-800 group-hover:text-[#2563EB] leading-snug">
                            {issue.title}
                          </p>

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-slate-400">
                              v{issue.version}
                            </span>
                            <select
                              value={issue.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleMoveIssue(issue, e.target.value)}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 focus:border-blue-400 focus:outline-none"
                            >
                              {COLUMNS.map((c) => (
                                <option key={c.key} value={c.key}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* Create Issue Modal */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create New Issue</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateIssue} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Issue Title</label>
                <input
                  type="text"
                  placeholder="e.g. Add pagination to sprint backlog"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Create Issue
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Issue Details & Comments Modal */}
      {selectedIssue && (
        <div
          onClick={closeIssueModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-semibold text-slate-400">
                  {project?.projectKey ? `${project.projectKey}-${selectedIssue.id}` : `#${selectedIssue.id}`} · v{selectedIssue.version}
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{selectedIssue.title}</h3>
              </div>
              <button
                type="button"
                onClick={closeIssueModal}
                className="cursor-pointer rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span
                className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${
                  PRIORITY_STYLES[selectedIssue.priority] || "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {selectedIssue.priority}
              </span>

              <select
                value={selectedIssue.status}
                onChange={(e) => handleMoveIssue(selectedIssue, e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {COLUMNS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleDeleteIssue(selectedIssue.id)}
                className="ml-auto cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100"
              >
                Delete Issue
              </button>
            </div>

            {selectedIssue.description && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {selectedIssue.description}
              </p>
            )}

            <hr className="my-5 border-slate-200" />

            <h4 className="mb-3 text-sm font-bold text-slate-800">
              Comments ({comments.length})
            </h4>

            {modalError && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {modalError}
              </div>
            )}

            <div className="mb-4 flex flex-col gap-2.5">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-500">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                  >
                    <div className="text-xs font-semibold text-slate-900">{c.authorName}</div>
                    <div className="mt-0.5 text-sm text-slate-700">{c.body}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                required
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}