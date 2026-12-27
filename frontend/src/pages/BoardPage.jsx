import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";

const COLUMNS = [
  { key: "TO_DO", label: "To Do", badge: "bg-slate-200 text-slate-700" },
  { key: "IN_PROGRESS", label: "In Progress", badge: "bg-blue-100 text-blue-700" },
  { key: "IN_REVIEW", label: "In Review", badge: "bg-amber-100 text-amber-700" },
  { key: "DONE", label: "Done", badge: "bg-emerald-100 text-emerald-700" },
];

const PRIORITY_STYLES = {
  HIGH: "bg-red-100 text-red-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-emerald-100 text-emerald-700",
};

export default function BoardPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("MEDIUM");
  const [error, setError] = useState("");

  // Modal & Comments state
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
      await loadBoard();
      if (selectedIssue?.id === issue.id) {
        const updated = await api.get(`/issues/${issue.id}`);
        setSelectedIssue(updated.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not move issue (refresh and retry).");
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
      setModalError(err.response?.data?.message || "You do not have permission to delete this issue.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-1">
          <Link to="/dashboard" className="text-sm font-medium text-blue-600 hover:underline w-fit">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {project ? `${project.projectKey} — ${project.name}` : "Loading Board..."}
          </h1>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Create Issue Bar */}
        <form onSubmit={handleCreateIssue} className="mb-6 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            placeholder="New issue title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Issue
          </button>
        </form>

        {/* Kanban Columns */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => {
            const colIssues = issues.filter((i) => i.status === col.key);
            return (
              <div
                key={col.key}
                className="flex min-h-[420px] flex-col rounded-xl bg-slate-100 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-sm font-semibold text-slate-700">{col.label}</h2>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${col.badge}`}>
                    {colIssues.length}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {colIssues.map((issue) => (
                    <div
                      key={issue.id}
                      onClick={() => openIssueModal(issue)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-300 hover:shadow"
                    >
                      <p className="mb-2 text-sm font-semibold text-slate-800">{issue.title}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                            PRIORITY_STYLES[issue.priority] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {issue.priority}
                        </span>
                        <select
                          value={issue.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleMoveIssue(issue, e.target.value)}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none"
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

      {/* Issue Details & Comments Modal */}
      {selectedIssue && (
        <div
          onClick={closeIssueModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-bold text-slate-900">{selectedIssue.title}</h3>
              <button
                onClick={closeIssueModal}
                className="cursor-pointer rounded-md px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={`rounded px-2.5 py-0.5 text-xs font-semibold ${
                  PRIORITY_STYLES[selectedIssue.priority] || "bg-slate-100 text-slate-700"
                }`}
              >
                {selectedIssue.priority}
              </span>

              <select
                value={selectedIssue.status}
                onChange={(e) => handleMoveIssue(selectedIssue, e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {COLUMNS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => handleDeleteIssue(selectedIssue.id)}
                className="ml-auto cursor-pointer rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100"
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

            <h4 className="mb-3 text-sm font-semibold text-slate-800">
              Comments ({comments.length})
            </h4>

            {modalError && (
              <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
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
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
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
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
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