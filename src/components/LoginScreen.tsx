"use client";

import React, { useEffect, useState } from "react";
import {
  apiFetch,
  getServerUrl,
  setServerUrl,
  setStoredUserId,
} from "@/lib/serverConfig";

const COLLAGE_CARDS = [
  { bg: "from-zinc-900 to-zinc-700", caption: "CATCH ME IF YOU CAN", views: "2.4M" },
  { bg: "from-rose-900 to-red-700", caption: "His Reaction ✅", views: "1.8M" },
  { bg: "from-sky-900 to-indigo-800", caption: "actual water.png", views: "940K" },
  { bg: "from-amber-900 to-orange-700", caption: "STABLE RONALDO", views: "3.1M" },
  { bg: "from-emerald-900 to-teal-700", caption: "GEOGUESSR CLIP", views: "1.2M" },
  { bg: "from-purple-900 to-fuchsia-800", caption: "UNREAL CLUTCH", views: "4.5M" },
];

export function LoginScreen({
  appName = "Clipster",
  onAuthenticated,
}: {
  appName?: string;
  onAuthenticated: () => void;
}) {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CLIPPER" | "BRAND">("CLIPPER");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showServerConfig, setShowServerConfig] = useState(false);
  const [tunnelInput, setTunnelInput] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setTunnelInput(getServerUrl());
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/auth", {
        method: "POST",
        body: JSON.stringify(
          mode === "login"
            ? { action: "login", email, password }
            : { action: "register", email, username, password, role }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
      } else {
        setStoredUserId(data.userId);
        onAuthenticated();
      }
    } catch {
      setError(
        `Cannot reach server (${getServerUrl()}). Check your Tunnel URL below.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSaveServerUrl() {
    setServerUrl(tunnelInput);
    setSavedMsg("Saved!");
    setTimeout(() => setSavedMsg(""), 1500);
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white flex flex-col justify-between overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.06)]">
      {/* Top 3-column Viral Clips Collage */}
      <div className="relative h-[30vh] min-h-[190px] overflow-hidden bg-zinc-100 px-2 pt-2">
        <div className="grid grid-cols-3 gap-2 h-full">
          {COLLAGE_CARDS.map((card, i) => (
            <div
              key={i}
              className={`rounded-2xl bg-gradient-to-br ${card.bg} p-2.5 flex flex-col justify-between text-white shadow-sm ${
                i % 3 === 1 ? "-translate-y-3" : ""
              }`}
            >
              <span className="self-end text-[10px] font-bold bg-black/40 backdrop-blur px-1.5 py-0.5 rounded-full">
                ▶ {card.views}
              </span>
              <span className="text-[11px] font-extrabold leading-tight drop-shadow uppercase">
                {card.caption}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/85 to-transparent" />
      </div>

      {/* Bottom Auth Content */}
      <div className="px-6 pb-7 pt-1 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-[#5B090B] flex items-center justify-center text-white">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M4 10h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm-1.2-2.2 15.8-3.8a1.2 1.2 0 0 1 1.4.9l.6 2.5L3.4 9.5l-.6-1.7z" />
              </svg>
            </div>
            <span className="text-[14px] font-extrabold tracking-widest uppercase text-[#111113]">
              {appName}
            </span>
          </div>

          <h1 className="text-[28px] font-extrabold tracking-tight text-[#111113] leading-tight">
            Get paid for every view.
          </h1>
          <p className="text-[14px] text-zinc-500 mt-1.5 leading-snug">
            Post clips for brands on TikTok, Instagram, YouTube and X.
          </p>

          <div className="mt-4 bg-[#f2f2f4] p-1 rounded-2xl grid grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
                mode === "signup"
                  ? "bg-white text-[#111113] shadow-xs"
                  : "text-zinc-500"
              }`}
            >
              Sign up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
                mode === "login"
                  ? "bg-white text-[#111113] shadow-xs"
                  : "text-zinc-500"
              }`}
            >
              Log in
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="text-[12px] font-semibold text-zinc-600 block mb-1">
                Email address
              </label>
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#d81b44]"
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="text-[12px] font-semibold text-zinc-600 block mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="@yourname"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#d81b44]"
                />
              </div>
            )}

            <div>
              <label className="text-[12px] font-semibold text-zinc-600 block mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#d81b44]"
              />
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setRole("CLIPPER")}
                  className={`py-2 rounded-xl border text-[12px] font-semibold ${
                    role === "CLIPPER"
                      ? "border-[#d81b44] bg-[#d81b44]/10 text-[#d81b44]"
                      : "border-[#ececee] text-zinc-600"
                  }`}
                >
                  Join as Clipper
                </button>
                <button
                  type="button"
                  onClick={() => setRole("BRAND")}
                  className={`py-2 rounded-xl border text-[12px] font-semibold ${
                    role === "BRAND"
                      ? "border-[#d81b44] bg-[#d81b44]/10 text-[#d81b44]"
                      : "border-[#ececee] text-zinc-600"
                  }`}
                >
                  Join as Brand
                </button>
              </div>
            )}

            {error && (
              <p className="text-[13px] text-[#d81b44] font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-2xl bg-[#d81b44] hover:bg-[#be123c] text-white font-semibold text-[15px] transition-colors mt-1 disabled:opacity-60"
            >
              {submitting
                ? "Connecting..."
                : mode === "signup"
                ? "Create Account"
                : "Log in"}
            </button>
          </form>
        </div>

        <div className="pt-4 text-center">
          <p className="text-[11px] text-zinc-400">
            By continuing, you agree to our{" "}
            <span className="underline">Terms of Use</span> and{" "}
            <span className="underline">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
