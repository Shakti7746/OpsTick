import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

function OpsTickLogo({ className = "w-8 h-8", idSuffix = "" }) {
  const gradId = `opstickRegGrad${idSuffix}`;
  const maskId = `opstickRegMask${idSuffix}`;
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

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!agreedTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { fullName, email, password });
      localStorage.setItem("opstick_token", data.accessToken);
      localStorage.setItem("opstick_user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialPlaceholder = (provider) => {
    setError("");
    setNotice(`${provider} OAuth sign-up isn't connected yet. Please register with your work email.`);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F8FAFC]">
      {/* Left Brand Showcase Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#070E20] p-12 text-white">
        {/* Ambient Glow Effects */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Top Brand Logo */}
        <Link to="/" className="relative z-10 flex items-center gap-3 w-fit">
          <OpsTickLogo className="w-9 h-9" idSuffix="Left" />
          <span className="text-2xl font-extrabold tracking-tight text-white">OpsTick</span>
        </Link>

        {/* Center Mockup Illustration */}
        <div className="relative z-10 my-8 flex items-center justify-center">
          <div className="relative w-full max-w-lg">
            {/* Floating Top-Right Auth Pill Card */}
            <div className="absolute -top-8 -right-4 z-20 hidden xl:block w-48 rounded-xl border border-slate-700/70 bg-slate-900/90 p-3 shadow-2xl backdrop-blur-md">
              <div className="flex gap-1.5 text-[10px] font-medium">
                <span className="rounded bg-slate-800 px-2 py-1 text-slate-200">Password</span>
                <span className="rounded px-2 py-1 text-slate-400">Passkey / SSO</span>
              </div>
              <svg viewBox="0 0 120 36" className="mt-2 h-8 w-full">
                <path
                  d="M0 30 C 25 28, 35 18, 60 22 C 85 26, 95 10, 120 6"
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Main Dashboard Window */}
            <div className="relative rounded-2xl border border-slate-700/60 bg-slate-900/80 shadow-2xl shadow-black/50 backdrop-blur-md overflow-hidden">
              {/* Top Window Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <OpsTickLogo className="w-4 h-4" idSuffix="Mini" />
                  <span className="text-xs font-bold text-slate-200">OpsTick</span>
                </div>
                <div className="flex-1 mx-4">
                  <div className="h-5 w-36 rounded-md border border-slate-700/70 bg-slate-800/80 px-2 flex items-center text-[9px] text-slate-400">
                    Search issues...
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400" />
                </div>
              </div>

              {/* Body: Sidebar + Kanban Columns */}
              <div className="grid grid-cols-12">
                {/* Sidebar */}
                <div className="col-span-3 border-r border-slate-800 bg-slate-950/40 p-3 space-y-2 text-[10px] text-slate-400">
                  <div className="rounded-md bg-blue-600/20 px-2 py-1.5 font-medium text-blue-300">
                    Dashboard
                  </div>
                  <div className="px-2 py-1">Sprints</div>
                  <div className="px-2 py-1">Reports</div>
                  <div className="px-2 py-1">To Do</div>
                  <div className="px-2 py-1">In Progress</div>
                  <div className="px-2 py-1">Notifications</div>
                  <div className="px-2 py-1">Settings</div>
                </div>

                {/* Kanban Content */}
                <div className="col-span-9 p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-100">Ticket Cards</span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[9px] text-slate-300">
                        Active ▾
                      </span>
                      <span className="rounded bg-blue-600 px-2 py-0.5 text-[9px] font-semibold text-white">
                        + New Issue
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* To Do Column */}
                    <div className="space-y-2 rounded-lg bg-slate-950/50 p-2">
                      <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        To Do
                      </div>
                      <div className="rounded-md border border-slate-700/60 bg-slate-800/80 p-2 space-y-1.5">
                        <div className="text-[9px] font-semibold text-slate-200">Bug #104</div>
                        <div className="h-1.5 w-full rounded bg-slate-700" />
                        <div className="h-1.5 w-2/3 rounded bg-slate-700" />
                        <div className="flex gap-1 pt-0.5">
                          <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[8px] text-blue-300">Sprint 4</span>
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[8px] text-rose-300">Critical</span>
                        </div>
                      </div>
                      <div className="rounded-md border border-slate-700/60 bg-slate-800/80 p-2 space-y-1.5">
                        <div className="text-[9px] font-semibold text-slate-200">OPS #108</div>
                        <div className="h-1.5 w-5/6 rounded bg-slate-700" />
                      </div>
                    </div>

                    {/* In Progress Column */}
                    <div className="space-y-2 rounded-lg bg-slate-950/50 p-2">
                      <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        In Progress
                      </div>
                      <div className="rounded-md border border-slate-700/60 bg-slate-800/80 p-2 space-y-1.5">
                        <div className="text-[9px] font-semibold text-slate-200">Bug #105</div>
                        <div className="h-1.5 w-full rounded bg-slate-700" />
                        <div className="flex gap-1 pt-0.5">
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[8px] text-amber-300">High</span>
                        </div>
                      </div>
                      <div className="rounded-md border border-slate-700/60 bg-slate-800/80 p-2 space-y-1.5">
                        <div className="text-[9px] font-semibold text-slate-200">Bug #113</div>
                        <div className="h-1.5 w-4/5 rounded bg-slate-700" />
                      </div>
                    </div>

                    {/* Done Column */}
                    <div className="space-y-2 rounded-lg bg-slate-950/50 p-2">
                      <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Done
                      </div>
                      <div className="rounded-md border border-slate-700/60 bg-slate-800/80 p-2 space-y-1.5">
                        <div className="text-[9px] font-semibold text-slate-200">Bug #102</div>
                        <div className="h-1.5 w-full rounded bg-slate-700" />
                        <div className="h-1.5 w-1/2 rounded bg-slate-700" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Bottom-Left Team & Velocity Pill */}
            <div className="absolute -bottom-8 -left-4 z-20 hidden sm:block">
              <div className="mb-2 flex -space-x-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#070E20] bg-blue-600 text-[10px] font-bold">
                  SK
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#070E20] bg-cyan-600 text-[10px] font-bold">
                  PM
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#070E20] bg-indigo-600 text-[10px] font-bold">
                  RM
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#070E20] bg-slate-800 text-[10px] text-slate-300">
                  +
                </span>
              </div>
              <div className="w-44 rounded-xl border border-slate-700/70 bg-slate-900/90 p-3 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Cycle Time</span>
                  <span className="text-sm font-bold text-white">1.4d</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800">
                  <div className="h-1.5 w-3/4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                </div>
              </div>
            </div>

            {/* Floating Bottom-Right Sparkline Card */}
            <div className="absolute -bottom-10 -right-3 z-20 hidden sm:block w-44 rounded-xl border border-slate-700/70 bg-slate-900/90 p-3 shadow-2xl backdrop-blur-md">
              <svg viewBox="0 0 120 40" className="h-10 w-full">
                <defs>
                  <linearGradient id="regSparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 32 L20 26 L40 29 L60 16 L80 20 L100 10 L120 12 L120 40 L0 40 Z"
                  fill="url(#regSparkGrad)"
                />
                <path
                  d="M0 32 L20 26 L40 29 L60 16 L80 20 L100 10 L120 12"
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Tagline */}
        <div className="relative z-10 max-w-md pt-6">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
            OpsTick: Ticket Operations &amp; Sprint Workflows
          </h2>
          <p className="mt-2.5 text-sm text-slate-400">
            Manage, track, and resolve issues conflict-free
          </p>
        </div>
      </div>

      {/* Right Registration Form Panel */}
      <div className="flex flex-col justify-between bg-[#F8FAFC] px-6 py-8 sm:px-12 lg:px-16">
        {/* Top Logo */}
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <OpsTickLogo className="w-8 h-8" idSuffix="Right" />
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">OpsTick</span>
          </Link>
        </div>

        {/* Center Form */}
        <div className="mx-auto my-8 w-full max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Get started with your collaborative ticketing workspace
          </p>

          {/* Social Sign-Up Buttons */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSocialPlaceholder("Google")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              Sign up with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialPlaceholder("GitHub")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <svg className="h-4 w-4 fill-slate-900" viewBox="0 0 24 24">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.04 11.04 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
              </svg>
              Sign up with GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>or register with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm text-blue-700">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
                <input
                  type="text"
                  placeholder="Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 shadow-xs transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            {/* Work Email */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Work Email
              </label>
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 shadow-xs transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 shadow-xs transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 0 0 2.84 2.84M9.88 4.24A9.12 9.12 0 0 1 12 4c5 0 9.27 3.11 11 7.5a11.77 11.77 0 0 1-2.16 3.19M6.61 6.61A11.77 11.77 0 0 0 1 11.5C2.73 15.89 7 19 12 19a9.1 9.1 0 0 0 5.39-1.61" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">At least 8 characters</p>
            </div>

            {/* Terms Checkbox */}
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                I agree to the{" "}
                <a href="#terms" onClick={(e) => e.preventDefault()} className="font-medium text-blue-600 hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#privacy" onClick={(e) => e.preventDefault()} className="font-medium text-blue-600 hover:underline">
                  Privacy Policy
                </a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "Creating account..." : "Create Account"}</span>
              {!loading && (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {/* Footer Links */}
        <footer className="mx-auto flex w-full max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-600">
            Privacy Policy
          </a>
          <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-slate-600">
            Terms of Service
          </a>
          <a href="#status" onClick={(e) => e.preventDefault()} className="hover:text-slate-600">
            Status
          </a>
          <a href="#support" onClick={(e) => e.preventDefault()} className="hover:text-slate-600">
            Contact Support
          </a>
        </footer>
      </div>
    </div>
  );
}