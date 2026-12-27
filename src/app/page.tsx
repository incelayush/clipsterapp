"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bell,
  Compass,
  Megaphone,
  Plus,
  Search,
  SlidersHorizontal,
  User as UserIcon,
  Wallet,
} from "lucide-react";
import {
  AppSettingsData,
  CampaignItem,
  ConnectedAccount,
  MessageItem,
  NotificationItem,
  PayoutItem,
  SubmissionItem,
  UserProfile,
} from "@/types/clipster";
import { parseJsonArray } from "@/components/PlatformIcons";
import { CampaignCard } from "@/components/CampaignCard";
import { CampaignDetailSheet } from "@/components/CampaignDetailSheet";
import { FiltersModal } from "@/components/FiltersModal";
import { InboxView } from "@/components/InboxView";
import { AdminStudioModal } from "@/components/AdminStudioModal";
import {
  BalanceView,
  MyCampaignsView,
  ProfileView,
} from "@/components/WalletAndProfileViews";
import { LoginScreen } from "@/components/LoginScreen";
import { apiFetch } from "@/lib/serverConfig";

const CATEGORIES = ["All", "Music", "Clipping", "Logo", "UGC"] as const;

export default function ClipsterApp() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettingsData>({
    id: 1,
    appName: "Clipster",
    currencySymbol: "$",
    minPayoutThreshold: 50,
    heroBannerText: "",
    generalRulesText: "",
  });
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<SubmissionItem[]>(
    []
  );
  const [adminPayouts, setAdminPayouts] = useState<PayoutItem[]>([]);
  const [adminAccounts, setAdminAccounts] = useState<ConnectedAccount[]>([]);

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<
    "discover" | "campaigns" | "balance" | "profile"
  >("discover");
  const [selectedCampaign, setSelectedCampaign] =
    useState<CampaignItem | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [showStudio, setShowStudio] = useState(false);

  // Discover filters & sort
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");
  const [filterNiche, setFilterNiche] = useState<string>("");
  const [notifyToggle, setNotifyToggle] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<"newest" | "cpm" | "budget">(
    "newest"
  );

  const loadData = useCallback(async () => {
    try {
      const res = await apiFetch("/api/bootstrap");
      const data = await res.json();
      setUser(data.user ?? null);
      if (data.settings) setSettings(data.settings);
      setCampaigns(data.campaigns || []);
      setBookmarks(data.bookmarks || []);
      setSubmissions(data.submissions || []);
      setPayouts(data.payouts || []);
      setNotifications(data.notifications || []);
      setMessages(data.messages || []);
      setAdminSubmissions(data.adminSubmissions || []);
      setAdminPayouts(data.adminPayouts || []);
      setAdminAccounts(data.adminAccounts || []);
    } catch (err) {
      console.error("Bootstrap failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === "ACTIVE"),
    [campaigns]
  );

  const featuredCampaigns = useMemo(
    () => activeCampaigns.filter((c) => c.isFeatured),
    [activeCampaigns]
  );

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeCampaigns.filter((c) => {
      if (activeCategory !== "All" && c.category !== activeCategory) {
        return false;
      }
      if (q && !c.title.toLowerCase().includes(q)) {
        return false;
      }
      if (filterPlatform !== "all") {
        const plats = parseJsonArray(c.platforms);
        if (!plats.includes(filterPlatform)) return false;
      }
      if (filterNiche && c.niche !== filterNiche) {
        return false;
      }
      return true;
    });

    if (sortMode === "cpm") {
      return [...list].sort((a, b) => b.cpmRate - a.cpmRate);
    }
    if (sortMode === "budget") {
      return [...list].sort((a, b) => b.remainingBudget - a.remainingBudget);
    }
    return list;
  }, [
    activeCampaigns,
    activeCategory,
    searchQuery,
    filterPlatform,
    filterNiche,
    sortMode,
  ]);

  async function toggleBookmark(campaignId: string, e: React.MouseEvent) {
    e.stopPropagation();
    setBookmarks((prev) =>
      prev.includes(campaignId)
        ? prev.filter((id) => id !== campaignId)
        : [...prev, campaignId]
    );
    await apiFetch("/api/bookmarks", {
      method: "POST",
      body: JSON.stringify({ campaignId }),
    });
  }

  function cycleSort() {
    setSortMode((prev) =>
      prev === "newest" ? "cpm" : prev === "cpm" ? "budget" : "newest"
    );
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#f7f7f8] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#5B090B] text-white flex items-center justify-center animate-pulse">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M4 10h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm-1.2-2.2 15.8-3.8a1.2 1.2 0 0 1 1.4.9l.6 2.5L3.4 9.5l-.6-1.7z" />
            </svg>
          </div>
          <p className="text-[13px] text-zinc-500 font-medium">
            Loading {settings.appName}...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        appName={settings.appName}
        onAuthenticated={loadData}
      />
    );
  }

  const showFeaturedSection =
    activeCategory === "All" &&
    !searchQuery.trim() &&
    filterPlatform === "all" &&
    !filterNiche &&
    featuredCampaigns.length > 0;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#f7f7f8] relative shadow-[0_0_40px_rgba(0,0,0,0.05)]">
      {/* ==================== DISCOVER TAB ==================== */}
      {activeTab === "discover" && (
        <div className="pt-4 pb-28 space-y-4">
          {/* Top Header */}
          <div className="px-4 flex items-center justify-between">
            <h1 className="text-[24px] font-bold tracking-tight">Discover</h1>
            <div className="flex items-center gap-1.5">
              {(user?.role === "ADMIN" || user?.role === "BRAND") && (
                <button
                  type="button"
                  onClick={() => setShowStudio(true)}
                  className="px-3 py-1.5 rounded-full bg-[#111113] text-white text-[12px] font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Studio
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowInbox(true)}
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
          </div>

          {/* Optional Admin Announcement Banner */}
          {settings.heroBannerText && (
            <div className="mx-4 px-4 py-2.5 rounded-2xl bg-[#d81b44]/10 border border-[#d81b44]/20 text-[#d81b44] text-[13px] font-semibold">
              {settings.heroBannerText}
            </div>
          )}

          {/* Search + Filter */}
          <div className="px-4 flex items-center gap-2.5">
            <div className="flex-1 bg-white rounded-full border border-[#ececee] px-4 py-2.5 flex items-center gap-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                type="text"
                placeholder="Search campaigns"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-[14px] bg-transparent outline-none placeholder:text-zinc-400"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                filterPlatform !== "all" || filterNiche
                  ? "bg-[#111113] text-white border-[#111113]"
                  : "bg-white text-zinc-800 border-[#ececee]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Category Tabs */}
          <div className="px-4 border-b border-[#ececee] flex items-center justify-between">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`pb-2.5 text-[14px] font-semibold relative transition-colors ${
                    active ? "text-[#111113]" : "text-zinc-400"
                  }`}
                >
                  {cat}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#111113] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Enable Campaign Notifications Toggle */}
          <div className="px-4">
            <div className="bg-white rounded-[18px] border border-[#ececee] px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <span className="text-[13px] font-semibold text-zinc-800">
                  Enable campaign notifications
                </span>
              </div>
              <button
                type="button"
                onClick={() => setNotifyToggle(!notifyToggle)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  notifyToggle ? "bg-[#d81b44]" : "bg-zinc-200"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    notifyToggle ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Featured Carousel */}
          {showFeaturedSection && (
            <div className="space-y-2.5">
              <h2 className="px-4 text-[16px] font-bold text-[#111113]">
                Featured
              </h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
                {featuredCampaigns.map((c) => (
                  <CampaignCard
                    key={c.id}
                    campaign={c}
                    currencySymbol={settings.currencySymbol}
                    isBookmarked={bookmarks.includes(c.id)}
                    onToggleBookmark={toggleBookmark}
                    onSelect={setSelectedCampaign}
                    compact
                  />
                ))}
              </div>
            </div>
          )}

          {/* For You / All Campaigns */}
          <div className="px-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#111113]">
                {activeCategory === "All"
                  ? "For You"
                  : `All campaigns  ${filteredCampaigns.length}`}
              </h2>
              <button
                type="button"
                onClick={cycleSort}
                className="w-8 h-8 rounded-full bg-white border border-[#ececee] flex items-center justify-center text-zinc-700"
                title={`Sorted by: ${sortMode}`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {filteredCampaigns.length === 0 ? (
              <div className="bg-white rounded-[20px] border border-[#ececee] p-8 text-center text-zinc-500 text-[14px]">
                No campaigns match your filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCampaigns.map((c) => (
                  <CampaignCard
                    key={c.id}
                    campaign={c}
                    currencySymbol={settings.currencySymbol}
                    isBookmarked={bookmarks.includes(c.id)}
                    onToggleBookmark={toggleBookmark}
                    onSelect={setSelectedCampaign}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MY CAMPAIGNS TAB ==================== */}
      {activeTab === "campaigns" && (
        <MyCampaignsView
          campaigns={campaigns}
          submissions={submissions}
          currencySymbol={settings.currencySymbol}
          unreadCount={unreadCount}
          onOpenInbox={() => setShowInbox(true)}
          onSelectCampaign={setSelectedCampaign}
          onGoDiscover={() => setActiveTab("discover")}
        />
      )}

      {/* ==================== BALANCE TAB ==================== */}
      {activeTab === "balance" && user && (
        <BalanceView
          user={user}
          settings={settings}
          payouts={payouts}
          unreadCount={unreadCount}
          onOpenInbox={() => setShowInbox(true)}
          onGoDiscover={() => setActiveTab("discover")}
          onRefresh={loadData}
        />
      )}

      {/* ==================== PROFILE TAB ==================== */}
      {activeTab === "profile" && user && (
        <ProfileView
          user={user}
          settings={settings}
          unreadCount={unreadCount}
          onOpenInbox={() => setShowInbox(true)}
          onOpenStudio={() => setShowStudio(true)}
          onRefresh={loadData}
        />
      )}

      {/* ==================== FLOATING PILL BOTTOM NAV ==================== */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[400px] z-30">
        <nav className="bg-white/95 backdrop-blur-md border border-[#ececee] rounded-full px-6 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab("discover")}
            className={`p-2 rounded-full transition-colors ${
              activeTab === "discover" ? "text-[#d81b44]" : "text-zinc-500"
            }`}
            aria-label="Discover"
          >
            <Compass className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("campaigns")}
            className={`p-2 rounded-full transition-colors ${
              activeTab === "campaigns" ? "text-[#d81b44]" : "text-zinc-500"
            }`}
            aria-label="My Campaigns"
          >
            <Megaphone className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("balance")}
            className={`p-2 rounded-full transition-colors ${
              activeTab === "balance" ? "text-[#d81b44]" : "text-zinc-500"
            }`}
            aria-label="Balance"
          >
            <Wallet className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`p-2 rounded-full transition-colors ${
              activeTab === "profile" ? "text-[#d81b44]" : "text-zinc-500"
            }`}
            aria-label="Profile"
          >
            <UserIcon className="w-6 h-6" />
          </button>
        </nav>
      </div>

      {/* ==================== MODALS & SHEETS ==================== */}
      {selectedCampaign && (
        <CampaignDetailSheet
          campaign={selectedCampaign}
          currencySymbol={settings.currencySymbol}
          isBookmarked={bookmarks.includes(selectedCampaign.id)}
          connectedAccounts={user?.connectedAccounts || []}
          onClose={() => setSelectedCampaign(null)}
          onToggleBookmark={toggleBookmark}
          onSubmitted={() => {
            loadData();
            setSelectedCampaign(null);
            setActiveTab("campaigns");
          }}
          onGoProfile={() => {
            setSelectedCampaign(null);
            setActiveTab("profile");
          }}
        />
      )}

      {showFilters && (
        <FiltersModal
          selectedPlatform={filterPlatform}
          selectedNiche={filterNiche}
          matchCount={filteredCampaigns.length}
          onSelectPlatform={setFilterPlatform}
          onSelectNiche={setFilterNiche}
          onClear={() => {
            setFilterPlatform("all");
            setFilterNiche("");
          }}
          onClose={() => setShowFilters(false)}
        />
      )}

      {showInbox && (
        <InboxView
          notifications={notifications}
          messages={messages}
          onClose={() => setShowInbox(false)}
          onRefresh={loadData}
        />
      )}

      {showStudio && user && (
        <AdminStudioModal
          role={user.role}
          campaigns={campaigns}
          submissions={adminSubmissions}
          payouts={adminPayouts}
          accounts={adminAccounts}
          settings={settings}
          onClose={() => setShowStudio(false)}
          onRefresh={loadData}
        />
      )}
    </div>
  );
}
