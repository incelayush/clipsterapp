"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  ChevronRight,
  ExternalLink,
  Gift,
  Info,
  LogOut,
  Pencil,
  Plus,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import {
  AppSettingsData,
  CampaignItem,
  PayoutItem,
  SubmissionItem,
  UserProfile,
} from "@/types/clipster";
import { formatCurrency, PlatformIcon } from "./PlatformIcons";
import {
  apiFetch,
  getServerUrl,
  setServerUrl,
  setStoredUserId,
} from "@/lib/serverConfig";

/* ===================== MY CAMPAIGNS VIEW ===================== */
export function MyCampaignsView({
  campaigns,
  submissions,
  currencySymbol,
  unreadCount,
  onOpenInbox,
  onSelectCampaign,
  onGoDiscover,
}: {
  campaigns: CampaignItem[];
  submissions: SubmissionItem[];
  currencySymbol: string;
  unreadCount: number;
  onOpenInbox: () => void;
  onSelectCampaign: (c: CampaignItem) => void;
  onGoDiscover: () => void;
}) {
  const [subTab, setSubTab] = useState<"campaigns" | "posts">("campaigns");

  // Campaigns the user submitted to + ended campaigns as history
  const submittedCampaignIds = new Set(submissions.map((s) => s.campaignId));
  const myCampaigns = campaigns.filter(
    (c) => submittedCampaignIds.has(c.id) || c.status === "ENDED"
  );

  return (
    <div className="px-4 pt-4 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[24px] font-bold tracking-tight">My Campaigns</h1>
        <button
          type="button"
          onClick={onOpenInbox}
          className="relative p-2 text-zinc-800"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#d81b44] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Segmented Toggle */}
      <div className="bg-[#ececee] p-1 rounded-2xl grid grid-cols-2">
        <button
          type="button"
          onClick={() => setSubTab("campaigns")}
          className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
            subTab === "campaigns"
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-500"
          }`}
        >
          Campaigns
        </button>
        <button
          type="button"
          onClick={() => setSubTab("posts")}
          className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
            subTab === "posts"
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-500"
          }`}
        >
          Posts ({submissions.length})
        </button>
      </div>

      {subTab === "campaigns" ? (
        myCampaigns.length === 0 ? (
          <div className="bg-white rounded-[20px] border border-[#ececee] p-8 text-center space-y-3">
            <p className="text-[14px] text-zinc-500">
              You haven&apos;t joined any campaigns yet.
            </p>
            <button
              type="button"
              onClick={onGoDiscover}
              className="px-5 py-2.5 rounded-xl bg-[#d81b44] text-white text-[13px] font-semibold"
            >
              Discover Campaigns
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myCampaigns.some((c) => c.status === "ACTIVE") && (
              <div className="space-y-2.5">
                <h2 className="text-[13px] font-semibold text-zinc-500 px-1">
                  Active
                </h2>
                {myCampaigns
                  .filter((c) => c.status === "ACTIVE")
                  .map((c) => {
                    const earned = submissions
                      .filter((s) => s.campaignId === c.id && s.status === "APPROVED")
                      .reduce((sum, s) => sum + s.earnedAmount, 0);
                    return (
                      <div
                        key={c.id}
                        onClick={() => onSelectCampaign(c)}
                        className="bg-white rounded-[18px] border border-[#ececee] p-3.5 flex items-center gap-3 cursor-pointer"
                      >
                        <img
                          src={c.thumbnailUrl}
                          alt={c.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-bold truncate">
                            {c.title}
                          </div>
                          <div className="text-[12px] text-zinc-500 mt-0.5">
                            Active • {formatCurrency(earned, currencySymbol)} earned
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-zinc-400" />
                      </div>
                    );
                  })}
              </div>
            )}

            {myCampaigns.some((c) => c.status === "ENDED") && (
              <div className="space-y-2.5">
                <h2 className="text-[13px] font-semibold text-zinc-500 px-1">
                  Ended
                </h2>
                {myCampaigns
                  .filter((c) => c.status === "ENDED")
                  .map((c) => (
                    <div
                      key={c.id}
                      onClick={() => onSelectCampaign(c)}
                      className="bg-white rounded-[18px] border border-[#ececee] p-3.5 flex items-center gap-3 cursor-pointer"
                    >
                      <img
                        src={c.thumbnailUrl}
                        alt={c.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 opacity-80"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-bold truncate">
                          {c.title}
                        </div>
                        <div className="text-[12px] text-zinc-500 mt-0.5">
                          Ended • {formatCurrency(0, currencySymbol)} earned
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )
      ) : submissions.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#ececee] p-8 text-center space-y-3">
          <p className="text-[14px] text-zinc-500">
            No submitted clips yet. Pick a campaign and submit your first clip!
          </p>
          <button
            type="button"
            onClick={onGoDiscover}
            className="px-5 py-2.5 rounded-xl bg-[#d81b44] text-white text-[13px] font-semibold"
          >
            Find a campaign
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-white rounded-[18px] border border-[#ececee] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold truncate">
                    {sub.campaign?.title}
                  </div>
                  <div className="text-[12px] text-zinc-500 capitalize">
                    {sub.platform} • {sub.accountHandle}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    sub.status === "APPROVED"
                      ? "bg-emerald-50 text-emerald-700"
                      : sub.status === "REJECTED"
                      ? "bg-rose-50 text-[#d81b44]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {sub.status}
                </span>
              </div>

              <div className="flex items-center justify-between text-[12px] pt-1">
                <a
                  href={sub.clipUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-600 hover:text-[#d81b44] flex items-center gap-1 truncate max-w-[65%]"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  {sub.clipUrl}
                </a>
                <span className="font-bold text-zinc-900">
                  {sub.manualViews.toLocaleString()} views •{" "}
                  {formatCurrency(sub.earnedAmount, currencySymbol)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===================== BALANCE / WALLET VIEW ===================== */
const PAYOUT_METHODS = [
  { id: "PayPal", label: "PayPal", badge: "P", color: "text-blue-600 bg-blue-50" },
  { id: "Amazon Gift Card", label: "Amazon Gift Card", badge: "a", color: "text-amber-600 bg-amber-50" },
  { id: "Visa Prepaid Card", label: "Visa Prepaid Card", badge: "VISA", color: "text-indigo-700 bg-indigo-50" },
  { id: "USDT (ERC20)", label: "USDT (ERC20)", badge: "₮", color: "text-emerald-600 bg-emerald-50" },
  { id: "Bank Transfer", label: "Bank Transfer", badge: "🏦", color: "text-zinc-700 bg-zinc-100" },
];

export function BalanceView({
  user,
  settings,
  payouts,
  unreadCount,
  onOpenInbox,
  onGoDiscover,
  onRefresh,
}: {
  user: UserProfile;
  settings: AppSettingsData;
  payouts: PayoutItem[];
  unreadCount: number;
  onOpenInbox: () => void;
  onGoDiscover: () => void;
  onRefresh: () => void;
}) {
  const [withdrawMethod, setWithdrawMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const threshold = settings.minPayoutThreshold || 50;
  const remainingToGoal = Math.max(0, threshold - user.balance);
  const pct = Math.min(100, (user.balance / threshold) * 100);
  const canWithdraw = user.balance >= threshold;

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/payouts", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          method: withdrawMethod,
          destination,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to request payout");
      } else {
        setWithdrawMethod(null);
        setAmount("");
        setDestination("");
        onRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="px-4 pt-4 pb-28 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[24px] font-bold tracking-tight">Balance</h1>
        <button
          type="button"
          onClick={onOpenInbox}
          className="relative p-2 text-zinc-800"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#d81b44] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Main Balance Card */}
      <div className="bg-white rounded-[24px] border border-[#ececee] p-5 text-center space-y-4">
        <div>
          <div className="text-[13px] text-zinc-500 font-medium">Available</div>
          <div className="text-[40px] font-extrabold text-[#111113] tracking-tight mt-0.5">
            {formatCurrency(user.balance, settings.currencySymbol)}
          </div>
        </div>

        <div>
          <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#d81b44] rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[12px] text-zinc-500 mt-2">
            <span>
              {formatCurrency(user.balance, settings.currencySymbol)} of{" "}
              {formatCurrency(threshold, settings.currencySymbol)}
            </span>
            <span>
              {canWithdraw
                ? "Ready to withdraw!"
                : `${formatCurrency(remainingToGoal, settings.currencySymbol)} to go`}
            </span>
          </div>
        </div>

        <p className="text-[12px] text-zinc-500">
          Your earnings land here once your posts are approved.
        </p>

        {canWithdraw ? (
          <button
            type="button"
            onClick={() => {
              setWithdrawMethod("PayPal");
              setAmount(String(user.balance));
            }}
            className="w-full h-12 rounded-2xl bg-[#d81b44] text-white font-semibold text-[15px]"
          >
            Withdraw Funds
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoDiscover}
            className="w-full h-12 rounded-2xl bg-[#d81b44] text-white font-semibold text-[15px]"
          >
            Find a campaign
          </button>
        )}
      </div>

      {/* Rank Card */}
      <div className="bg-white rounded-[20px] border border-[#ececee] p-4 flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-500 font-bold">
          🛡️
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-bold">
            {user.lifetimeEarnings >= 500
              ? "Gold Clipper"
              : user.lifetimeEarnings >= 100
              ? "Silver Clipper"
              : "Unranked"}
          </div>
          <div className="text-[12px] text-zinc-500">
            {formatCurrency(user.lifetimeEarnings, settings.currencySymbol)}{" "}
            lifetime earnings
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-zinc-400" />
      </div>

      {/* How you get paid */}
      <div className="space-y-2.5">
        <h2 className="text-[16px] font-bold px-1">How you get paid</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {PAYOUT_METHODS.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setWithdrawMethod(m.id);
                setAmount(String(Math.max(threshold, user.balance)));
              }}
              className={`bg-white rounded-[18px] border border-[#ececee] p-4 flex flex-col items-center justify-center gap-2 hover:border-zinc-300 transition-colors ${
                idx === 4 ? "col-span-2" : ""
              }`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-extrabold ${m.color}`}
              >
                {m.badge}
              </span>
              <span className="text-[13px] font-semibold text-zinc-800">
                {m.label}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-start gap-2 text-[12px] text-zinc-500 px-1 pt-1">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            We don&apos;t store payout details. You enter them each time you
            withdraw.
          </span>
        </div>
      </div>

      {/* Payout History */}
      {payouts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-[16px] font-bold px-1">Payout History</h2>
          {payouts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-[18px] border border-[#ececee] p-3.5 flex items-center justify-between"
            >
              <div>
                <div className="text-[14px] font-bold">
                  {formatCurrency(p.amount, settings.currencySymbol)} • {p.method}
                </div>
                <div className="text-[12px] text-zinc-500">{p.destination}</div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  p.status === "PAID"
                    ? "bg-emerald-50 text-emerald-700"
                    : p.status === "REJECTED"
                    ? "bg-rose-50 text-[#d81b44]"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {p.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Withdraw Modal */}
      {withdrawMethod && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold">
                Withdraw via {withdrawMethod}
              </h3>
              <button
                type="button"
                onClick={() => setWithdrawMethod(null)}
                className="p-1 text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleWithdraw} className="space-y-3">
              <div>
                <label className="text-[12px] font-semibold text-zinc-600">
                  Amount ({settings.currencySymbol} — min {threshold})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2.5 text-[14px] mt-1"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-zinc-600">
                  {withdrawMethod} Details (Email / Wallet / UPI / Account)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter payout destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2.5 text-[14px] mt-1"
                />
              </div>
              {error && (
                <p className="text-[13px] text-[#d81b44] font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-2xl bg-[#d81b44] text-white font-semibold text-[15px]"
              >
                {submitting ? "Requesting..." : "Request Withdrawal"}
              </button>
            </form>
          </div>
        </div>
      )}


    </div>
  );
}

/* ===================== PROFILE VIEW ===================== */
export function ProfileView({
  user,
  settings,
  unreadCount,
  onOpenInbox,
  onOpenStudio,
  onRefresh,
}: {
  user: UserProfile;
  settings: AppSettingsData;
  unreadCount: number;
  onOpenInbox: () => void;
  onOpenStudio: () => void;
  onRefresh: () => void;
}) {
  const [showConnectSheet, setShowConnectSheet] = useState(false);
  const [connectPlatform, setConnectPlatform] = useState("tiktok");
  const [connectHandle, setConnectHandle] = useState("");
  const [connectFollowers, setConnectFollowers] = useState("");
  const [connectError, setConnectError] = useState("");
  const [awaitingWebLogin, setAwaitingWebLogin] = useState(false);
  const [showMetaCodeModal, setShowMetaCodeModal] = useState(false);
  const [metaCodeInput, setMetaCodeInput] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [waitingAccountId, setWaitingAccountId] = useState<string | null>(null);
  const [waitingPlatform, setWaitingPlatform] = useState<string>("");
  const [tunnelUrlInput, setTunnelUrlInput] = useState(() => getServerUrl());
  const [tunnelSaved, setTunnelSaved] = useState(false);

  useEffect(() => {
    if (!waitingAccountId) return;
    const interval = setInterval(() => {
      onRefresh();
    }, 2000);
    return () => clearInterval(interval);
  }, [waitingAccountId, onRefresh]);

  useEffect(() => {
    if (!waitingAccountId) return;
    const pending = user.connectedAccounts.find((a) => a.id === waitingAccountId);
    if (pending && pending.redirectUrl) {
      const targetUrl = pending.redirectUrl;
      const targetId = pending.id;
      const targetPlatform = pending.platform;
      setWaitingAccountId(null);

      const win = window as unknown as {
        ClipsterNative?: {
          openSocialLogin: (platform: string, url: string) => void;
        };
        onSocialLoginResult?: (loggedIn: boolean, platform: string) => void;
      };

      if (win.ClipsterNative) {
        win.onSocialLoginResult = async (loggedIn: boolean) => {
          if (loggedIn) {
            await apiFetch("/api/accounts", {
              method: "PATCH",
              body: JSON.stringify({ id: targetId, connected: true }),
            });
            onRefresh();
          } else {
            setConnectError("Login was not completed. Please sign in and tap Allow.");
          }
        };
        win.ClipsterNative.openSocialLogin(targetPlatform, targetUrl);
      } else {
        window.open(targetUrl, "_blank", "noopener,noreferrer");
      }
    }
  }, [waitingAccountId, user.connectedAccounts, onRefresh]);

  const SOCIAL_LOGIN_URLS: Record<string, string> = {
    instagram: "https://www.instagram.com/accounts/login/",
    tiktok: "https://www.tiktok.com/login",
    youtube: "https://accounts.google.com/ServiceLogin?service=youtube",
    x: "https://x.com/i/flow/login",
  };

  async function submitMetaCode(e: React.FormEvent) {
    e.preventDefault();
    if (!metaCodeInput.trim()) return;
    setSendingCode(true);
    try {
      await apiFetch("/api/accounts", {
        method: "POST",
        body: JSON.stringify({
          platform: connectPlatform,
          handle: connectHandle,
          followers: Number(connectFollowers) || 0,
          metaCode: metaCodeInput.trim(),
        }),
      });
      setConnectHandle("");
      setConnectFollowers("");
      setMetaCodeInput("");
      setConnectError("");
      setAwaitingWebLogin(false);
      setShowMetaCodeModal(false);
      setShowConnectSheet(false);
      onRefresh();
    } finally {
      setSendingCode(false);
    }
  }

  async function handleConnectAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!connectHandle.trim()) return;
    setConnectError("");
    try {
      const res = await apiFetch("/api/accounts", {
        method: "POST",
        body: JSON.stringify({
          platform: connectPlatform,
          handle: connectHandle,
          followers: Number(connectFollowers) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start connection");
      setConnectHandle("");
      setConnectFollowers("");
      setShowConnectSheet(false);
      setWaitingPlatform(connectPlatform);
      setWaitingAccountId(data.account.id);
      onRefresh();
    } catch (err) {
      setConnectError(err instanceof Error ? err.message : "Failed to start connection");
    }
  }

  async function handleReconnectAccount(accId: string, platform: string) {
    const loginUrl =
      SOCIAL_LOGIN_URLS[platform.toLowerCase()] ||
      "https://www.instagram.com/accounts/login/";
    const win = window as unknown as {
      ClipsterNative?: {
        openSocialLogin: (platform: string, url: string) => void;
      };
      onSocialLoginResult?: (loggedIn: boolean, platform: string) => void;
    };

    const markReconnected = async () => {
      await apiFetch("/api/accounts", {
        method: "PATCH",
        body: JSON.stringify({ id: accId, connected: true }),
      });
      onRefresh();
    };

    if (win.ClipsterNative) {
      win.onSocialLoginResult = (loggedIn: boolean) => {
        if (loggedIn) {
          markReconnected();
        }
      };
      win.ClipsterNative.openSocialLogin(platform, loginUrl);
    } else {
      window.open(loginUrl, "_blank");
      await markReconnected();
    }
  }

  async function handleDisconnect(id: string) {
    await apiFetch(`/api/accounts?id=${id}`, { method: "DELETE" });
    onRefresh();
  }

  function handleLogout() {
    setStoredUserId(null);
    onRefresh();
  }

  async function switchRole(role: "ADMIN" | "BRAND" | "CLIPPER") {
    const res = await apiFetch("/api/auth", {
      method: "POST",
      body: JSON.stringify({ action: "switch_role", role }),
    });
    const data = await res.json();
    if (res.ok && data.userId) {
      setStoredUserId(data.userId);
      onRefresh();
    }
  }

  function handleSaveTunnelUrl() {
    setServerUrl(tunnelUrlInput);
    setTunnelSaved(true);
    setTimeout(() => setTunnelSaved(false), 1500);
    onRefresh();
  }

  const memberDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  return (
    <div className="px-4 pt-4 pb-28 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[24px] font-bold tracking-tight">Profile</h1>
        <button
          type="button"
          onClick={onOpenInbox}
          className="relative p-2 text-zinc-800"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#d81b44] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Studio Card (Only visible to ADMIN / BRAND accounts) */}
      {(user.role === "ADMIN" || user.role === "BRAND") && (
        <div className="bg-white rounded-[20px] border border-[#ececee] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#d81b44]" />
            <span className="text-[13px] font-bold">
              {user.role === "ADMIN" ? "Admin Studio" : "Brand Studio"}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-3.5 py-1.5 rounded-xl bg-[#d81b44] text-white text-[12px] font-semibold"
          >
            Open Studio
          </button>
        </div>
      )}

      {/* Avatar & Stats */}
      <div className="flex flex-col items-center text-center pt-1">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-[#e9d5ff] text-[#6b21a8] flex items-center justify-center text-[30px] font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white border border-[#ececee] flex items-center justify-center shadow-xs">
            <Pencil className="w-3.5 h-3.5 text-zinc-700" />
          </span>
        </div>
        <h2 className="text-[18px] font-bold mt-3">@{user.username}</h2>
        <p className="text-[12px] text-zinc-500">Member since {memberDate}</p>

        <div className="grid grid-cols-3 w-full mt-5 bg-white rounded-[20px] border border-[#ececee] py-3.5">
          <div>
            <div className="text-[16px] font-bold">
              {formatCurrency(user.lifetimeEarnings, settings.currencySymbol)}
            </div>
            <div className="text-[11px] text-zinc-500">Earned</div>
          </div>
          <div className="border-x border-[#ececee]">
            <div className="text-[16px] font-bold">{user.totalPosts}</div>
            <div className="text-[11px] text-zinc-500">Posts</div>
          </div>
          <div>
            <div className="text-[16px] font-bold">
              {user.totalViews.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500">Views</div>
          </div>
        </div>
      </div>

      {/* Connected Accounts */}
      <div className="space-y-2.5">
        <div>
          <h3 className="text-[16px] font-bold px-1">Connected accounts</h3>
          <p className="text-[12px] text-zinc-500 px-1">
            Link the accounts you post campaign clips from.
          </p>
        </div>

        <div className="bg-white rounded-[20px] border border-[#ececee] divide-y divide-[#ececee]">
          {user.connectedAccounts.map((acc) => (
            <div key={acc.id} className="px-4 py-3.5 space-y-2">
              <div className="flex items-center gap-3">
                <PlatformIcon
                  platform={acc.platform}
                  className="w-5 h-5 text-zinc-800 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold truncate">
                    {acc.handle}
                  </div>
                  {acc.followers > 0 && (
                    <div className="text-[11px] text-zinc-500">
                      {acc.followers.toLocaleString()} followers
                    </div>
                  )}
                </div>
                {acc.connected ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                    Connected
                  </span>
                ) : acc.statusNote === "Pending Review" ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold">
                    Pending Review
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleReconnectAccount(acc.id, acc.platform)}
                    className="px-2.5 py-1 rounded-full bg-rose-50 text-[#d81b44] text-[11px] font-bold border border-rose-200"
                  >
                    Reconnect
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDisconnect(acc.id)}
                  className="p-1 text-zinc-400 hover:text-[#d81b44]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {!acc.connected && acc.statusNote !== "Pending Review" && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[12px] text-[#d81b44] font-medium">
                  {acc.statusNote ||
                    "Account disconnected. Please reconnect to submit clips."}
                </div>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setShowConnectSheet(true)}
            className="w-full px-4 py-3.5 flex items-center gap-2 text-[14px] font-semibold text-zinc-800 hover:bg-zinc-50 rounded-b-[20px]"
          >
            <Plus className="w-4 h-4" />
            Connect an account
          </button>
        </div>
      </div>

      {/* Invite Banner */}
      <div className="bg-white rounded-[20px] border border-[#ececee] p-4 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#d81b44]/10 text-[#d81b44] flex items-center justify-center shrink-0">
          <Gift className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="text-[14px] font-bold">
            Invite creators, earn 10%
          </div>
          <div className="text-[12px] text-zinc-500">No invites yet</div>
        </div>
        <ChevronRight className="w-4 h-4 text-zinc-400" />
      </div>

      {/* General Rules & Footer */}
      <div className="bg-white rounded-[20px] border border-[#ececee] divide-y divide-[#ececee] text-[14px] font-medium">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <span>Language</span>
          <span className="text-zinc-500 text-[13px]">English</span>
        </div>
        <div className="px-4 py-3.5">
          <div className="font-semibold mb-1">General Campaign Rules</div>
          <p className="text-[12px] text-zinc-500 leading-relaxed">
            {settings.generalRulesText}
          </p>
        </div>
        {user.role === "ADMIN" && (
          <div className="px-4 py-3.5 space-y-2">
            <div className="font-semibold">Server / Cloudflare Tunnel URL</div>
            <div className="flex gap-2">
              <input
                type="url"
                value={tunnelUrlInput}
                onChange={(e) => setTunnelUrlInput(e.target.value)}
                placeholder="https://....trycloudflare.com"
                className="flex-1 rounded-xl border border-[#ececee] px-3 py-2 text-[12px]"
              />
              <button
                type="button"
                onClick={handleSaveTunnelUrl}
                className="px-3.5 py-2 rounded-xl bg-[#111113] text-white text-[12px] font-semibold"
              >
                {tunnelSaved ? "Synced ✓" : "Save & Sync"}
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full px-4 py-3.5 flex items-center gap-2 text-[#d81b44] font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>

      <p className="text-center text-[11px] text-zinc-400">
        {settings.appName} • Version 0.2.91
      </p>

      {/* Connect Account Modal */}
      {showConnectSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold">Connect an account</h3>
              <button
                type="button"
                onClick={() => setShowConnectSheet(false)}
                className="p-1 text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConnectAccount} className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {["tiktok", "instagram", "youtube", "x"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setConnectPlatform(p)}
                    className={`py-2.5 rounded-xl border flex flex-col items-center gap-1 text-[11px] font-semibold capitalize ${
                      connectPlatform === p
                        ? "border-[#d81b44] bg-[#d81b44]/10 text-[#d81b44]"
                        : "border-[#ececee] text-zinc-700"
                    }`}
                  >
                    <PlatformIcon platform={p} className="w-4 h-4" />
                    {p}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                placeholder="@username"
                value={connectHandle}
                onChange={(e) => setConnectHandle(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px]"
              />
              <input
                type="number"
                placeholder="Followers count (optional)"
                value={connectFollowers}
                onChange={(e) => setConnectFollowers(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px]"
              />
              {connectError && (
                <p className="text-[13px] text-[#d81b44] font-medium">
                  {connectError}
                </p>
              )}
              {awaitingWebLogin ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowConnectSheet(false);
                      setShowMetaCodeModal(true);
                    }}
                    className="flex-1 h-12 rounded-2xl bg-emerald-600 text-white font-semibold text-[14px]"
                  >
                    I&apos;ve Logged In — Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setAwaitingWebLogin(false)}
                    className="px-4 h-12 rounded-2xl bg-zinc-100 text-zinc-700 font-semibold text-[14px]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full h-12 rounded-2xl bg-[#111113] text-white font-semibold text-[15px]"
                >
                  Connect
                </button>
              )}
            </form>
          </div>
        </div>
      )}
      {/* Type Meta Code Modal */}
      {showMetaCodeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold">Type Meta Code</h3>
              <button
                type="button"
                onClick={() => setShowMetaCodeModal(false)}
                className="p-1 text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13px] text-zinc-500">
              You logged into <span className="font-semibold capitalize">{connectPlatform}</span>! Enter your Meta / verification code below to send it to the Admin for review.
            </p>
            <form onSubmit={submitMetaCode} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Type Meta Code"
                value={metaCodeInput}
                onChange={(e) => setMetaCodeInput(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3.5 py-3 text-[15px] font-semibold tracking-wider text-center"
              />
              <button
                type="submit"
                disabled={sendingCode}
                className="w-full h-12 rounded-2xl bg-[#d81b44] text-white font-semibold text-[15px] disabled:opacity-60"
              >
                {sendingCode ? "Sending..." : "Send Code"}
              </button>
            </form>
          </div>
        </div>
      )}

      {waitingAccountId && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5">
          <div className="bg-white w-full max-w-[360px] rounded-[28px] p-6 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full border-4 border-[#f2f2f4] border-t-[#d81b44] animate-spin mx-auto mb-4" />
            <h3 className="text-[18px] font-bold mb-1">Please wait...</h3>
            <p className="text-[13px] text-[#7c7c85] mb-5">
              Preparing your {waitingPlatform} connection. You will be redirected automatically in a moment.
            </p>
            <button
              type="button"
              onClick={() => setWaitingAccountId(null)}
              className="w-full h-11 rounded-2xl bg-[#f4f4f6] text-[#111113] font-semibold text-[14px]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
