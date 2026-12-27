"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  DollarSign,
  ExternalLink,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  AppSettingsData,
  CampaignItem,
  ConnectedAccount,
  PayoutItem,
  SubmissionItem,
} from "@/types/clipster";
import { formatCurrency, parseJsonArray } from "./PlatformIcons";
import { NICHE_GROUPS } from "./FiltersModal";
import { apiFetch } from "@/lib/serverConfig";

interface AdminStudioModalProps {
  role: "ADMIN" | "BRAND" | "CLIPPER";
  campaigns: CampaignItem[];
  submissions: SubmissionItem[];
  payouts: PayoutItem[];
  accounts: ConnectedAccount[];
  settings: AppSettingsData;
  onClose: () => void;
  onRefresh: () => void;
}

export function AdminStudioModal({
  role,
  campaigns,
  submissions,
  payouts,
  accounts,
  settings,
  onClose,
  onRefresh,
}: AdminStudioModalProps) {
  const [tab, setTab] = useState<
    "campaigns" | "clips" | "payouts" | "accounts" | "settings"
  >("campaigns");
  const [accountNotes, setAccountNotes] = useState<Record<string, string>>({});

  // Real-time polling for Admin Accounts tab every 3 seconds
  useEffect(() => {
    if (role !== "ADMIN" || tab !== "accounts") return;
    const timer = setInterval(() => {
      onRefresh();
    }, 3000);
    return () => clearInterval(timer);
  }, [role, tab, onRefresh]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New Campaign form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Clipping");
  const [niche, setNiche] = useState("Streamers / Creators");
  const [platforms, setPlatforms] = useState<string[]>([
    "tiktok",
    "instagram",
    "youtube",
  ]);
  const [cpmRate, setCpmRate] = useState("1000");
  const [cpmUnit, setCpmUnit] = useState<"1M" | "1k">("1M");
  const [totalBudget, setTotalBudget] = useState("2000");
  const [maxPerPost, setMaxPerPost] = useState("200");
  const [maxPerAccount, setMaxPerAccount] = useState("1000");
  const [minViewsToPay, setMinViewsToPay] = useState("1000");
  const [audienceReq, setAudienceReq] = useState("Europe + US ≥ 40%");
  const [doLines, setDoLines] = useState(
    "USE PROVIDED OVERLAY / AUDIO\nHIGH ENERGY EDITING"
  );
  const [dontLines, setDontLines] = useState(
    "NO SPAM OR LOW QUALITY\nNO AI SLOP"
  );
  const [ruleLines, setRuleLines] = useState(
    "Up to 20 posts per account\nMin video length 6 s"
  );
  const [discordUrl, setDiscordUrl] = useState("");
  const [sourceAssetUrl, setSourceAssetUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);

  // Manual view inputs per submission
  const [viewInputs, setViewInputs] = useState<Record<string, string>>({});
  const [payoutInputs, setPayoutInputs] = useState<Record<string, string>>({});

  // App Settings state
  const [appName, setAppName] = useState(settings.appName);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [minPayoutThreshold, setMinPayoutThreshold] = useState(
    String(settings.minPayoutThreshold)
  );
  const [heroBannerText, setHeroBannerText] = useState(
    settings.heroBannerText || ""
  );
  const [generalRulesText, setGeneralRulesText] = useState(
    settings.generalRulesText || ""
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  const allNiches = NICHE_GROUPS.flatMap((g) => g.items.map((i) => i.label));

  function togglePlatform(p: string) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  }

  function startEditCampaign(c: CampaignItem) {
    setEditingId(c.id);
    setTitle(c.title);
    setCategory(c.category);
    setNiche(c.niche);
    setPlatforms(parseJsonArray(c.platforms));
    setCpmRate(String(c.cpmRate));
    setCpmUnit(c.cpmUnit === "1k" ? "1k" : "1M");
    setTotalBudget(String(c.totalBudget));
    setMaxPerPost(String(c.maxPerPost));
    setMaxPerAccount(String(c.maxPerAccount));
    setMinViewsToPay(String(c.minViewsToPay));
    setAudienceReq(c.audienceReq || "");
    setDoLines(parseJsonArray(c.requirementsDo).join("\n"));
    setDontLines(parseJsonArray(c.requirementsDont).join("\n"));
    setRuleLines(parseJsonArray(c.rules).join("\n"));
    setSourceAssetUrl(c.sourceAssetUrl || "");
    setDiscordUrl(c.discordUrl || "");
    setIsFeatured(c.isFeatured);
    setShowNewForm(true);
  }

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        title,
        category,
        niche,
        platforms,
        cpmRate: Number(cpmRate),
        cpmUnit,
        totalBudget: Number(totalBudget),
        maxPerPost: Number(maxPerPost),
        maxPerAccount: Number(maxPerAccount),
        minViewsToPay: Number(minViewsToPay),
        audienceReq,
        requirementsDo: doLines
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        requirementsDont: dontLines
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        rules: ruleLines
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        discordUrl,
        sourceAssetUrl,
        isFeatured,
      };
      const res = await apiFetch("/api/campaigns", {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setEditingId(null);
        setTitle("");
        setSourceAssetUrl("");
        setShowNewForm(false);
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleCampaignStatus(c: CampaignItem) {
    const next = c.status === "ACTIVE" ? "ENDED" : "ACTIVE";
    await apiFetch("/api/campaigns", {
      method: "PATCH",
      body: JSON.stringify({ id: c.id, status: next }),
    });
    onRefresh();
  }

  async function toggleFeatured(c: CampaignItem) {
    await apiFetch("/api/campaigns", {
      method: "PATCH",
      body: JSON.stringify({ id: c.id, isFeatured: !c.isFeatured }),
    });
    onRefresh();
  }

  async function deleteCampaign(id: string) {
    await apiFetch(`/api/campaigns?id=${id}`, { method: "DELETE" });
    onRefresh();
  }

  async function reviewSubmission(
    sub: SubmissionItem,
    status: "APPROVED" | "REJECTED"
  ) {
    const rawViews = viewInputs[sub.id];
    const manualViews =
      rawViews !== undefined ? Number(rawViews) : sub.manualViews;
    const rawPayout = payoutInputs[sub.id];
    const earnedAmount =
      rawPayout !== undefined && rawPayout !== ""
        ? Number(rawPayout)
        : undefined;

    await apiFetch("/api/submissions", {
      method: "PATCH",
      body: JSON.stringify({
        id: sub.id,
        status,
        manualViews,
        earnedAmount,
      }),
    });
    onRefresh();
  }

  async function handleAccountModeration(
    acc: ConnectedAccount,
    connected: boolean
  ) {
    const note =
      accountNotes[acc.id] ??
      (connected ? "" : "Account disconnected by admin. Please reconnect.");
    await apiFetch("/api/accounts", {
      method: "PATCH",
      body: JSON.stringify({
        id: acc.id,
        connected,
        statusNote: note,
      }),
    });
    onRefresh();
  }

  async function handleDeleteAccount(id: string) {
    await apiFetch(`/api/accounts?id=${id}`, { method: "DELETE" });
    onRefresh();
  }

  async function handlePayoutAction(id: string, status: "PAID" | "REJECTED") {
    await apiFetch("/api/payouts", {
      method: "PATCH",
      body: JSON.stringify({ id, status }),
    });
    onRefresh();
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/api/settings", {
      method: "PATCH",
      body: JSON.stringify({
        appName,
        currencySymbol,
        minPayoutThreshold: Number(minPayoutThreshold),
        heroBannerText,
        generalRulesText,
      }),
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
    onRefresh();
  }

  const pendingClips = submissions.filter((s) => s.status === "PENDING").length;
  const pendingPayouts = payouts.filter((p) => p.status === "PENDING").length;

  return (
    <div className="fixed inset-0 z-50 bg-[#f7f7f8] flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white border-b border-[#ececee] px-4 py-3.5 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#d81b44]">
            {role} Studio (No-Code)
          </span>
          <h2 className="text-[18px] font-bold text-[#111113]">
            Manage {settings.appName}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Studio Tabs */}
      <div className="bg-white border-b border-[#ececee] px-3 py-2 flex gap-1.5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setTab("campaigns")}
          className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap ${
            tab === "campaigns"
              ? "bg-[#111113] text-white"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          Campaigns ({campaigns.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("clips")}
          className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap flex items-center gap-1.5 ${
            tab === "clips"
              ? "bg-[#111113] text-white"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          Clips & Views
          {pendingClips > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#d81b44] text-white text-[11px]">
              {pendingClips}
            </span>
          )}
        </button>
        {role === "ADMIN" && (
          <>
            <button
              type="button"
              onClick={() => setTab("payouts")}
              className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap flex items-center gap-1.5 ${
                tab === "payouts"
                  ? "bg-[#111113] text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              Payouts
              {pendingPayouts > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#d81b44] text-white text-[11px]">
                  {pendingPayouts}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab("accounts")}
              className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap ${
                tab === "accounts"
                  ? "bg-[#111113] text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              Accounts ({accounts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap flex items-center gap-1 ${
                tab === "settings"
                  ? "bg-[#111113] text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              App Settings
            </button>
          </>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "campaigns" && (
          <>
            <button
              type="button"
              onClick={() => {
                if (showNewForm) {
                  setEditingId(null);
                  setShowNewForm(false);
                } else {
                  setEditingId(null);
                  setTitle("");
                  setShowNewForm(true);
                }
              }}
              className="w-full py-3 rounded-2xl bg-[#d81b44] text-white font-semibold text-[14px] flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              {showNewForm
                ? editingId
                  ? "Cancel Edit"
                  : "Cancel New Campaign"
                : "Launch New Campaign"}
            </button>

            {showNewForm && (
              <form
                onSubmit={handleCreateCampaign}
                className="bg-white rounded-[20px] border border-[#ececee] p-4 space-y-3"
              >
                <h3 className="text-[15px] font-bold">
                  {editingId ? "Edit Campaign" : "Create Campaign"}
                </h3>
                <input
                  type="text"
                  required
                  placeholder="Campaign Title (e.g. Nike Air [CLIPPING])"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2.5 text-[14px]"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] bg-white mt-1"
                    >
                      <option value="Music">Music</option>
                      <option value="Clipping">Clipping</option>
                      <option value="Logo">Logo</option>
                      <option value="UGC">UGC</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Niche
                    </label>
                    <select
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] bg-white mt-1"
                    >
                      {allNiches.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                    Platforms
                  </label>
                  <div className="flex gap-2">
                    {["tiktok", "instagram", "youtube", "x"].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold border capitalize ${
                          platforms.includes(p)
                            ? "bg-[#111113] text-white border-[#111113]"
                            : "bg-white text-zinc-600 border-[#ececee]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      CPM Rate
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={cpmRate}
                      onChange={(e) => setCpmRate(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-2.5 py-2 text-[13px] mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Per Views
                    </label>
                    <select
                      value={cpmUnit}
                      onChange={(e) =>
                        setCpmUnit(e.target.value as "1M" | "1k")
                      }
                      className="w-full rounded-xl border border-[#ececee] px-2 py-2 text-[13px] bg-white mt-1"
                    >
                      <option value="1M">1M views</option>
                      <option value="1k">1k views</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Total Budget
                    </label>
                    <input
                      type="number"
                      value={totalBudget}
                      onChange={(e) => setTotalBudget(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-2.5 py-2 text-[13px] mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Max / Post
                    </label>
                    <input
                      type="number"
                      value={maxPerPost}
                      onChange={(e) => setMaxPerPost(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-2.5 py-2 text-[13px] mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Max / Acct
                    </label>
                    <input
                      type="number"
                      value={maxPerAccount}
                      onChange={(e) => setMaxPerAccount(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-2.5 py-2 text-[13px] mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-500">
                      Min Views
                    </label>
                    <input
                      type="number"
                      value={minViewsToPay}
                      onChange={(e) => setMinViewsToPay(e.target.value)}
                      className="w-full rounded-xl border border-[#ececee] px-2.5 py-2 text-[13px] mt-1"
                    />
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Audience Requirement (e.g. Europe + US ≥ 40%)"
                  value={audienceReq}
                  onChange={(e) => setAudienceReq(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px]"
                />

                <div>
                  <label className="text-[11px] font-semibold text-zinc-500">
                    Do Requirements (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={doLines}
                    onChange={(e) => setDoLines(e.target.value)}
                    className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-500">
                    Don&apos;t Requirements (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={dontLines}
                    onChange={(e) => setDontLines(e.target.value)}
                    className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-500">
                    Rules (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={ruleLines}
                    onChange={(e) => setRuleLines(e.target.value)}
                    className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
                  />
                </div>

                <input
                  type="url"
                  placeholder="Footage / Source Assets Link (Google Drive, Dropbox, etc.)"
                  value={sourceAssetUrl}
                  onChange={(e) => setSourceAssetUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px]"
                />

                <input
                  type="url"
                  placeholder="Discord URL (optional)"
                  value={discordUrl}
                  onChange={(e) => setDiscordUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px]"
                />

                <label className="flex items-center gap-2 text-[13px] font-medium">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded"
                  />
                  Pin in Featured Carousel
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full h-11 rounded-xl bg-[#111113] text-white font-semibold text-[14px]"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Campaign"}
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {campaigns.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-[18px] border border-[#ececee] p-3.5 flex items-center gap-3"
                >
                  <img
                    src={c.thumbnailUrl}
                    alt={c.title}
                    className="w-11 h-11 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold truncate">
                      {c.title}
                    </div>
                    <div className="text-[12px] text-zinc-500">
                      {formatCurrency(c.cpmRate, settings.currencySymbol)} /{" "}
                      {c.cpmUnit} •{" "}
                      {formatCurrency(
                        c.remainingBudget,
                        settings.currencySymbol
                      )}{" "}
                      left
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEditCampaign(c)}
                    title="Edit Campaign"
                    className="p-2 text-zinc-400 hover:text-[#111113]"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeatured(c)}
                    title="Toggle Featured"
                    className={`p-2 rounded-xl border ${
                      c.isFeatured
                        ? "border-amber-400 bg-amber-50 text-amber-600"
                        : "border-[#ececee] text-zinc-400"
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCampaignStatus(c)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                      c.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-zinc-100 text-zinc-500"
                    }`}
                  >
                    {c.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCampaign(c.id)}
                    className="p-2 text-zinc-400 hover:text-[#d81b44]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "clips" && (
          <div className="space-y-3">
            <p className="text-[12px] text-zinc-500 px-1">
              Enter the verified views you counted manually — payout auto-calculates
              from the campaign CPM (or enter a custom payout amount).
            </p>
            {submissions.length === 0 ? (
              <div className="bg-white rounded-[18px] border border-[#ececee] p-8 text-center text-zinc-500 text-[14px]">
                No clip submissions yet.
              </div>
            ) : (
              submissions.map((sub) => {
                const denom = sub.campaign?.cpmUnit === "1k" ? 1000 : 1_000_000;
                const viewsVal =
                  viewInputs[sub.id] !== undefined
                    ? Number(viewInputs[sub.id])
                    : sub.manualViews;
                const estPayout = sub.campaign
                  ? Math.min(
                      sub.campaign.maxPerPost || 99999,
                      Math.round(((viewsVal || 0) / denom) * sub.campaign.cpmRate * 100) /
                        100
                    )
                  : 0;

                return (
                  <div
                    key={sub.id}
                    className="bg-white rounded-[18px] border border-[#ececee] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold truncate">
                          {sub.campaign?.title}
                        </div>
                        <div className="text-[12px] text-zinc-500">
                          @{sub.user?.username} • {sub.platform} ({sub.accountHandle})
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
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

                    <a
                      href={sub.clipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12px] text-[#d81b44] font-medium flex items-center gap-1 truncate"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      {sub.clipUrl}
                    </a>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          Manual Views
                        </label>
                        <input
                          type="number"
                          placeholder="e.g. 50000"
                          value={
                            viewInputs[sub.id] ?? String(sub.manualViews || "")
                          }
                          onChange={(e) =>
                            setViewInputs((p) => ({
                              ...p,
                              [sub.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          Payout (Auto: {formatCurrency(estPayout, settings.currencySymbol)})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder={String(estPayout)}
                          value={payoutInputs[sub.id] ?? ""}
                          onChange={(e) =>
                            setPayoutInputs((p) => ({
                              ...p,
                              [sub.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewSubmission(sub, "APPROVED")}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold flex items-center justify-center gap-1"
                      >
                        <Check className="w-4 h-4" />
                        Approve & Credit
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewSubmission(sub, "REJECTED")}
                        className="px-4 py-2 rounded-xl bg-zinc-100 text-zinc-700 text-[13px] font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "payouts" && role === "ADMIN" && (
          <div className="space-y-3">
            {payouts.length === 0 ? (
              <div className="bg-white rounded-[18px] border border-[#ececee] p-8 text-center text-zinc-500 text-[14px]">
                No payout requests yet.
              </div>
            ) : (
              payouts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-[18px] border border-[#ececee] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[15px] font-bold">
                        {formatCurrency(p.amount, settings.currencySymbol)} •{" "}
                        {p.method}
                      </div>
                      <div className="text-[12px] text-zinc-500">
                        @{p.user?.username} → {p.destination}
                      </div>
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

                  {p.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePayoutAction(p.id, "PAID")}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold flex items-center justify-center gap-1"
                      >
                        <DollarSign className="w-4 h-4" />
                        Mark as Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePayoutAction(p.id, "REJECTED")}
                        className="px-4 py-2 rounded-xl bg-zinc-100 text-zinc-700 text-[13px] font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "accounts" && role === "ADMIN" && (
          <div className="space-y-3">
            <p className="text-[12px] text-zinc-500 px-1">
              Disconnect any user&apos;s social account and send them a custom error
              message explaining why it was disconnected or rejected.
            </p>
            {accounts.length === 0 ? (
              <div className="bg-white rounded-[18px] border border-[#ececee] p-8 text-center text-zinc-500 text-[14px]">
                No connected accounts yet.
              </div>
            ) : (
              accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-white rounded-[18px] border border-[#ececee] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold truncate">
                        {acc.handle}{" "}
                        <span className="text-[12px] font-medium text-zinc-500 capitalize">
                          ({acc.platform})
                        </span>
                      </div>
                      <div className="text-[12px] text-zinc-500">
                        User: @{acc.user?.username || "unknown"} •{" "}
                        {acc.followers.toLocaleString()} followers
                      </div>
                      {acc.metaCode && (
                        <div className="mt-1.5 inline-block px-2.5 py-1 rounded-lg bg-zinc-100 text-[#111113] text-[12px] font-bold">
                          Meta Code: {acc.metaCode}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        acc.connected
                          ? "bg-emerald-50 text-emerald-700"
                          : acc.statusNote === "Pending Review"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-[#d81b44]"
                      }`}
                    >
                      {acc.connected
                        ? "Connected"
                        : acc.statusNote === "Pending Review"
                        ? "Pending Review"
                        : "Disconnected"}
                    </span>
                  </div>

                  <input
                    type="text"
                    placeholder="Error / disconnect reason (e.g. Session expired, reconnect)"
                    value={accountNotes[acc.id] ?? acc.statusNote ?? ""}
                    onChange={(e) =>
                      setAccountNotes((p) => ({
                        ...p,
                        [acc.id]: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[12px]"
                  />

                  {!acc.connected && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const inputEl = e.currentTarget.elements.namedItem(
                          "redirectUrl"
                        ) as HTMLInputElement | null;
                        const val = inputEl?.value.trim() || "";
                        if (!val) return;
                        await apiFetch("/api/accounts", {
                          method: "PATCH",
                          body: JSON.stringify({
                            id: acc.id,
                            redirectUrl: val,
                          }),
                        });
                        onRefresh();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        name="redirectUrl"
                        type="url"
                        defaultValue={acc.redirectUrl || ""}
                        placeholder="Paste login/OAuth URL and press Enter..."
                        className="flex-1 rounded-xl border border-[#ececee] px-3 py-2 text-[12px]"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-[#111113] text-white text-[12px] font-semibold"
                      >
                        Send Link
                      </button>
                    </form>
                  )}

                  <div className="flex gap-2">
                    {acc.connected ? (
                      <button
                        type="button"
                        onClick={() => handleAccountModeration(acc, false)}
                        className="flex-1 py-2 rounded-xl bg-[#d81b44] text-white text-[12px] font-semibold"
                      >
                        Disconnect & Send Error
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAccountModeration(acc, true)}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-[12px] font-semibold"
                      >
                        Mark Connected
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(acc.id)}
                      className="px-3 py-2 rounded-xl bg-zinc-100 text-zinc-600 hover:text-[#d81b44]"
                      title="Delete Account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "settings" && role === "ADMIN" && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-[20px] border border-[#ececee] p-4 space-y-3.5"
          >
            <h3 className="text-[15px] font-bold">App Branding & Rules</h3>
            <div>
              <label className="text-[12px] font-semibold text-zinc-600">
                App Name
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[14px] mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-semibold text-zinc-600">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[14px] mt-1"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-zinc-600">
                  Min Payout Threshold
                </label>
                <input
                  type="number"
                  value={minPayoutThreshold}
                  onChange={(e) => setMinPayoutThreshold(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[14px] mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-zinc-600">
                Announcement Banner (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. New 2x CPM weekend bonus active!"
                value={heroBannerText}
                onChange={(e) => setHeroBannerText(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[14px] mt-1"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-zinc-600">
                General Campaign Rules
              </label>
              <textarea
                rows={3}
                value={generalRulesText}
                onChange={(e) => setGeneralRulesText(e.target.value)}
                className="w-full rounded-xl border border-[#ececee] px-3 py-2 text-[13px] mt-1"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#d81b44] text-white font-semibold text-[14px]"
            >
              {settingsSaved ? "Saved ✓" : "Save Settings"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
