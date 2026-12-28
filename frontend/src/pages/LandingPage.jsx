import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_ISSUES = [
  { id: "OPS-101", title: "Add tenant-id filter to JWT SecurityFilterChain", priority: "High", status: "todo", assignee: "AK", color: "bg-blue-600" },
  { id: "OPS-102", title: "Enforce @Version optimistic locking on PATCH /issues", priority: "Critical", status: "inprogress", assignee: "SR", color: "bg-cyan-600" },
  { id: "OPS-103", title: "Threaded comment markdown preview component", priority: "Medium", status: "todo", assignee: "MJ", color: "bg-indigo-600" },
  { id: "OPS-104", title: "Flyway V4 migration for workspace_invites table", priority: "High", status: "done", assignee: "DK", color: "bg-emerald-600" },
  { id: "OPS-105", title: "Configure GitHub Actions Docker build to AWS ECR", priority: "Low", status: "inprogress", assignee: "AK", color: "bg-blue-600" },
];

const COLUMNS = [
  { key: "todo", title: "To Do", dot: "bg-slate-400" },
  { key: "inprogress", title: "In Progress", dot: "bg-[#2563EB]" },
  { key: "done", title: "Done", dot: "bg-emerald-500" },
];

const PRIORITY_STYLES = {
  Critical: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400",
  High: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400",
  Medium: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400",
  Low: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const TECH_STACK = [
  "Java",
  "Spring Boot",
  "React",
  "Tailwind CSS",
  "MySQL",
  "Flyway",
  "Docker",
  "GitHub Actions",
  "AWS",
  "Swagger OpenAPI",
];

function OpsTickLogo({ className = "w-9 h-9", idSuffix = "" }) {
  const gradId = `opstickGrad${idSuffix}`;
  const maskId = `ticketCutout${idSuffix}`;
  return (
    <svg
      className={`${className} transform -rotate-12 group-hover:-rotate-6 transition-transform duration-200`}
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

export default function LandingPage() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("opstick-theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAnnual, setIsAnnual] = useState(false);

  // Interactive Kanban Preview state
  const [issues, setIssues] = useState(DEFAULT_ISSUES);
  const [lockVersion, setLockVersion] = useState(14);
  const [isSyncing, setIsSyncing] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Toast state
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => {
    const htmlEl = document.documentElement;
    if (darkMode) {
      htmlEl.classList.add("dark");
      localStorage.setItem("opstick-theme", "dark");
    } else {
      htmlEl.classList.remove("dark");
      localStorage.setItem("opstick-theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message) => {
    setToastMsg(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3000);
  };

  const triggerOptimisticSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setLockVersion((v) => v + 1);
      setIsSyncing(false);
    }, 420);
  };

  const moveIssue = (id, targetStatus) => {
    setIssues((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target || target.status === targetStatus) return prev;
      triggerOptimisticSync();
      return prev.map((i) => (i.id === id ? { ...i, status: targetStatus } : i));
    });
  };

  const cycleIssueStatus = (id) => {
    const order = ["todo", "inprogress", "done"];
    const issue = issues.find((i) => i.id === id);
    if (!issue) return;
    const nextStatus = order[(order.indexOf(issue.status) + 1) % order.length];
    moveIssue(id, nextStatus);
  };

  const resetBoard = () => {
    setIssues(DEFAULT_ISSUES);
    setLockVersion(14);
    setIsSyncing(false);
  };

  return (
    <div className="min-h-screen scroll-smooth bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 antialiased transition-colors duration-200 selection:bg-blue-600 selection:text-white">
      {/* 1. Sticky Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-[#0B1120]/80 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <a href="#" className="flex items-center gap-2.5 group focus:outline-none">
              <OpsTickLogo className="w-9 h-9" idSuffix="Nav" />
              <span className="text-2xl font-extrabold tracking-tight">
                <span className="text-slate-900 dark:text-white">Ops</span>
                <span className="text-[#2563EB]">Tick</span>
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
              <a href="#features" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
                Features
              </a>
              <a href="#preview" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
                Preview
              </a>
              <a href="#architecture" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
                Architecture
              </a>
              <a href="#pricing" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
                Pricing
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Toggle Dark Mode"
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {darkMode ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="5" />
                    <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                  </svg>
                )}
              </button>

              <Link
                to="/login"
                className="hidden sm:inline-flex items-center px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:opacity-95 shadow-sm shadow-blue-500/20 transition-all"
              >
                Start Free
              </Link>

              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-3 space-y-2">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Features
            </a>
            <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Preview
            </a>
            <a href="#architecture" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Architecture
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Pricing
            </a>
            <Link to="/login" className="block py-2 text-sm font-medium text-[#2563EB] dark:text-cyan-400">
              Log in
            </Link>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-grid pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-r from-blue-600/15 via-cyan-500/15 to-blue-600/15 blur-3xl rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/70 text-xs font-semibold text-[#2563EB] dark:text-cyan-400 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#06B6D4] animate-pulse" />
            Multi-Tenant Issue &amp; Sprint Tracker
          </div>

          <h1 className="max-w-4xl mx-auto text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Track issues, run sprints, and ship faster—
            <span className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] bg-clip-text text-transparent">
              together.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            OpsTick brings isolated workspaces, conflict-free issue editing, and role-based access control into one lightweight platform engineered for modern teams.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:opacity-95 shadow-lg shadow-blue-600/20 transition-all"
            >
              Launch Workspace
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <button
              type="button"
              onClick={() => showToast("Opening Swagger OpenAPI v3 documentation preview...")}
              className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Explore API Docs
            </button>
          </div>

          {/* Interactive Hero Mockup: Mini Kanban Board */}
          <div
            id="preview"
            className="mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-2xl shadow-slate-900/10 dark:shadow-black/40 overflow-hidden text-left"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-100">
                    acme-eng
                  </span>
                  <span className="text-slate-400">/</span>
                  <span>Sprint 24: Q4 Core API</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/70 transition-all">
                <span
                  className={
                    isSyncing
                      ? "w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"
                      : "w-1.5 h-1.5 rounded-full bg-emerald-500"
                  }
                />
                <span>
                  {isSyncing
                    ? "Syncing PATCH (checking @Version)..."
                    : `Optimistic Locking Synced · v${lockVersion}`}
                </span>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-2 bg-blue-50/60 dark:bg-blue-950/20 border-b border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>
                Interactive preview: <strong>Drag &amp; drop</strong> cards or click the arrow button to move tickets across columns.
              </span>
              <button
                type="button"
                onClick={resetBoard}
                className="cursor-pointer text-[#2563EB] dark:text-cyan-400 font-medium hover:underline whitespace-nowrap ml-3"
              >
                Reset Board
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 sm:p-5 bg-slate-100/60 dark:bg-[#0B1120]/60">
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
                      setDragOverCol(null);
                      if (draggedId) moveIssue(draggedId, col.key);
                    }}
                    className={`kanban-col rounded-xl p-3 bg-slate-50/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 transition-colors min-h-[220px] ${
                      isOver ? "drag-over" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
                          {col.title}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        {colIssues.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {colIssues.map((item) => (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={() => setDraggedId(item.id)}
                          onDragEnd={() => {
                            setDraggedId(null);
                            setDragOverCol(null);
                          }}
                          className={`animate-card cursor-grab active:cursor-grabbing p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:border-[#2563EB]/60 transition-all ${
                            draggedId === item.id ? "opacity-50" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                              {item.id}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${PRIORITY_STYLES[item.priority]}`}>
                              {item.priority}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug mb-3">
                            {item.title}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className={`w-6 h-6 rounded-full ${item.color} text-white text-[10px] font-bold flex items-center justify-center`}>
                              {item.assignee}
                            </span>
                            <button
                              type="button"
                              onClick={() => cycleIssueStatus(item.id)}
                              title="Move to next status"
                              className="cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-blue-100 dark:hover:bg-blue-900/50 hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors"
                            >
                              Move →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Key Features Grid */}
      <section id="features" className="py-20 lg:py-28 bg-white dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-cyan-400">
              Engineered for Reliability
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Everything your engineering team needs to ship
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400 text-base">
              No sluggish page loads or accidental overwrites. OpsTick combines clean UX with rock-solid backend architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-blue-100/80 dark:bg-blue-950/80 text-[#2563EB] dark:text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Multi-Tenant Workspaces</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Completely isolated team workspaces with easy member switching and invite management.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-cyan-100/80 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Conflict-Free Editing</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Built-in optimistic locking on issue PATCH updates prevents team members from accidentally overwriting each other&apos;s work.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-indigo-100/80 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Role-Based Access Control</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Fine-grained permissions tailored for{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-xs font-mono">
                  PROJECT_MANAGER
                </code>{" "}
                and{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-xs font-mono">
                  MEMBER
                </code>{" "}
                roles across workspaces and projects.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-sky-100/80 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Sprint &amp; Kanban Workflows</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Organize backlogs, track ticket statuses seamlessly, and keep sprints moving without bloat.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-teal-100/80 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Threaded Comments</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Contextual discussions right inside every issue ticket so decisions stay attached to the work.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#2563EB]/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all">
              <div className="w-11 h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Enterprise-Grade Security</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Stateless JWT authentication backed by Spring Security and reliable relational data integrity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Built for Scale / Tech Stack Strip */}
      <section id="architecture" className="py-16 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-8">
            Built for scale with a battle-tested full-stack architecture
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {TECH_STACK.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing Section */}
      <section id="pricing" className="py-20 lg:py-28 bg-white dark:bg-slate-900/40 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-cyan-400">
              Pricing
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Simple, transparent plans for every team
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400 text-base">
              Start free and scale your isolated workspaces as your engineering organization grows.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setIsAnnual(false)}
                className={`cursor-pointer px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  !isAnnual
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                className={`cursor-pointer px-4 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isAnnual
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Annual
                <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400">
                  -20%
                </span>
              </button>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Free Starter */}
            <div className="flex flex-col p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Free Starter</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">For small teams &amp; side projects.</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$0</span>
                <span className="text-sm text-slate-500 dark:text-slate-400">/ user / month</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300 flex-1">
                {["Up to 5 team members", "1 isolated workspace", "Unlimited issues & Kanban boards", "Optimistic locking built-in"].map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-[#06B6D4] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="mt-8 w-full text-center py-2.5 px-4 rounded-xl text-sm font-semibold text-slate-800 dark:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Team */}
            <div className="relative flex flex-col p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#2563EB] shadow-xl shadow-blue-600/10">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-sm">
                Most Popular
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pro Team</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">For growing engineering orgs.</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {isAnnual ? "$9.60" : "$12"}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">/ user / month</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {isAnnual ? "Billed annually ($115.20/yr)" : "Billed monthly"}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300 flex-1">
                {["Unlimited team members", "Up to 10 isolated workspaces", "Full RBAC (PM & Member roles)", "Swagger OpenAPI & Webhooks"].map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-[#06B6D4] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="mt-8 w-full text-center py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:opacity-95 shadow-md shadow-blue-600/20 transition-all"
              >
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Enterprise */}
            <div className="flex flex-col p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Enterprise</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Dedicated infrastructure &amp; compliance.</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {isAnnual ? "$23" : "$29"}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">/ user / month</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {isAnnual ? "Billed annually ($276/yr)" : "Billed monthly"}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300 flex-1">
                {["Unlimited workspaces & projects", "Dedicated AWS VPC & MySQL cluster", "Custom SSO / SAML & Audit Logs", "99.99% SLA & Priority Support"].map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-[#06B6D4] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {feat}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => showToast("Our solutions team will reach out within 2 business hours.")}
                className="mt-8 w-full cursor-pointer py-2.5 px-4 rounded-xl text-sm font-semibold text-slate-800 dark:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final CTA Banner */}
      <section className="py-16 lg:py-24 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#1E3A8A] to-[#0E7490] px-6 py-14 sm:px-12 sm:py-16 text-center shadow-2xl">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Ready to streamline your next sprint?
              </h2>
              <p className="mt-4 text-blue-100 text-base sm:text-lg">
                Create your first isolated OpsTick workspace in seconds—no credit card required.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm font-bold text-[#0B132B] bg-white hover:bg-blue-50 shadow-lg transition-colors"
                >
                  Create Free Workspace
                </Link>
                <a
                  href="#preview"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm font-semibold text-white border border-white/30 hover:bg-white/10 transition-colors"
                >
                  View Live Demo
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <OpsTickLogo className="w-7 h-7" idSuffix="Footer" />
            <span className="text-lg font-extrabold tracking-tight">
              <span className="text-slate-900 dark:text-white">Ops</span>
              <span className="text-[#2563EB]">Tick</span>
            </span>
            <span className="text-xs text-slate-400 ml-2">&copy; 2026 OpsTick. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <a href="#features" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
              Features
            </a>
            <a href="#architecture" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
              Architecture
            </a>
            <a href="#pricing" className="hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors">
              Pricing
            </a>
            <button
              type="button"
              onClick={() => showToast("API Status: All systems operational (99.99%)")}
              className="cursor-pointer hover:text-[#2563EB] dark:hover:text-cyan-400 transition-colors"
            >
              Status
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-medium shadow-xl border border-slate-700 animate-card">
          <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}