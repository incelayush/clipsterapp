"use client";

import React, { useState } from "react";
import {
  Bookmark,
  Check,
  ChevronLeft,
  Info,
  MessageSquare,
  Share2,
  Trophy,
  X,
} from "lucide-react";
import { CampaignItem, ConnectedAccount } from "@/types/clipster";
import { formatCurrency, parseJsonArray, PlatformIcon } from "./PlatformIcons";
import { apiFetch } from "@/lib/serverConfig";

interface CampaignDetailSheetProps {
  campaign: CampaignItem;
  currencySymbol: string;
  isBookmarked: boolean;
  connectedAccounts: ConnectedAccount[];
  onClose: () => void;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  onSubmitted: () => void;
  onGoProfile: () => void;
}

export function CampaignDetailSheet({
  campaign,
  currencySymbol,
  isBookmarked,
  connectedAccounts,
  onClose,
  onToggleBookmark,
  onSubmitted,
  onGoProfile,
}: CampaignDetailSheetProps) {
  const platforms = parseJsonArray(campaign.platforms);
  const reqDo = parseJsonArray(campaign.requirementsDo);
  const reqDont = parseJsonArray(campaign.requirementsDont);
  const rules = parseJsonArray(campaign.rules);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(
    platforms[0] || "tiktok"
  );
  const activeAccountsForPlatform = connectedAccounts.filter(
    (a) => a.connected && a.platform.toLowerCase() === selectedPlatform.toLowerCase()
  );
  const anyActiveAccount = connectedAccounts.some((a) => a.connected);

  const [selectedAccount, setSelectedAccount] = useState(
    connectedAccounts.find((a) => a.connected)?.handle || ""
  );
  const [clipUrl, setClipUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const spent = Math.max(0, campaign.totalBudget - campaign.remainingBudget);
  const pct =
    campaign.totalBudget > 0
      ? Math.min(100, Math.max(4, (spent / campaign.totalBudget) * 100))
      : 0;

  async function handleSubmitClip(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!clipUrl.trim()) {
      setError("Please paste your clip link");
      return;
    }
    setSubmitting(true);
    try {
      const handleToSend = activeAccountsForPlatform.some(
        (a) => a.handle === selectedAccount
      )
        ? selectedAccount
        : activeAccountsForPlatform[0]?.handle || selectedAccount;

      const res = await apiFetch("/api/submissions", {
        method: "POST",
        body: JSON.stringify({
          campaignId: campaign.id,
          platform: selectedPlatform,
          accountHandle: handleToSend,
          clipUrl: clipUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit clip");
      } else {
        setShowSubmitModal(false);
        setClipUrl("");
        onSubmitted();
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#f7f7f8] flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden">
      {/* Top Overlay Header */}
      <div className="relative h-52 bg-zinc-900 shrink-0">
        <img
          src={campaign.bannerUrl || campaign.thumbnailUrl}
          alt={campaign.title}
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/40" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-zinc-900 shadow"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-zinc-900 shadow"
              title="Share campaign"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
            <div className="w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-zinc-900 shadow">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-7 left-4 right-4 text-white">
          <span className="text-[11px] uppercase tracking-wider font-semibold bg-white/20 backdrop-blur px-2 py-0.5 rounded-full">
            {campaign.category}
          </span>
          <h2 className="text-[17px] font-bold mt-1.5 leading-snug drop-shadow">
            {campaign.title}
          </h2>
        </div>
      </div>

      {/* Scrollable Sheet Content */}
      <div className="flex-1 bg-[#f7f7f8] -mt-4 rounded-t-[24px] overflow-y-auto px-4 pt-5 pb-28 space-y-4 relative z-10">
        {/* CPM & Budget Card */}
        <div className="bg-white rounded-[20px] border border-[#ececee] p-4 space-y-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-extrabold text-[#111113]">
              {formatCurrency(campaign.cpmRate, currencySymbol)}
            </span>
            <span className="text-[14px] text-zinc-500 font-medium">
              per {campaign.cpmUnit === "1k" ? "1k" : "1M"} views
            </span>
          </div>

          <div className="flex items-center gap-6 text-[13px]">
            <div>
              <div className="text-zinc-500 text-[12px]">Max per post</div>
              <div className="font-bold text-[#111113]">
                {formatCurrency(campaign.maxPerPost, currencySymbol)}
              </div>
            </div>
            <div>
              <div className="text-zinc-500 text-[12px]">Max per account</div>
              <div className="font-bold text-[#111113]">
                {formatCurrency(campaign.maxPerAccount, currencySymbol)}
              </div>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              {platforms.map((p) => (
                <PlatformIcon key={p} platform={p} className="w-4 h-4 text-zinc-800" />
              ))}
            </div>
          </div>

          <div>
            <div className="w-full h-[6px] bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#d81b44] rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-[13px] font-semibold text-zinc-800 mt-2">
              {formatCurrency(Math.max(0, campaign.remainingBudget), currencySymbol)}{" "}
              <span className="font-normal text-zinc-500">
                left of {formatCurrency(campaign.totalBudget, currencySymbol)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-zinc-500 mt-2 pt-2 border-t border-zinc-100">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                Posts are paid once they pass{" "}
                {campaign.minViewsToPay.toLocaleString()} views (manually verified)
              </span>
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="space-y-2.5">
          <h3 className="text-[16px] font-bold text-[#111113] px-1">
            Requirements
          </h3>
          {campaign.audienceReq && (
            <div className="bg-white rounded-[16px] border border-[#ececee] px-4 py-3 text-[13px]">
              <div className="text-zinc-500 text-[12px]">
                Account audience requirements:
              </div>
              <div className="font-semibold text-zinc-900 mt-0.5">
                • {campaign.audienceReq}
              </div>
            </div>
          )}

          {reqDo.length > 0 && (
            <div className="bg-white rounded-[16px] border border-[#ececee] p-4 space-y-2.5">
              {reqDo.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-[13px]">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium text-zinc-800 leading-snug">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          )}

          {reqDont.length > 0 && (
            <div className="bg-white rounded-[16px] border border-[#ececee] p-4 space-y-2.5">
              {reqDont.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-[13px]">
                  <X className="w-4 h-4 text-[#d81b44] shrink-0 mt-0.5" />
                  <span className="font-medium text-zinc-800 leading-snug">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rules */}
        {rules.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-[16px] font-bold text-[#111113] px-1">Rules</h3>
            <div className="bg-white rounded-[16px] border border-[#ececee] p-4 space-y-2 text-[13px] text-zinc-700">
              {rules.map((rule, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Campaign Discord / Source Assets */}
        <div className="space-y-2">
          {campaign.sourceAssetUrl && (
            <a
              href={campaign.sourceAssetUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-white rounded-[16px] border border-[#ececee] py-3.5 px-4 flex items-center justify-center gap-2 text-[14px] font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              Open Source Assets / Audio
            </a>
          )}
          {campaign.discordUrl && (
            <a
              href={campaign.discordUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-white rounded-[16px] border border-[#ececee] py-3.5 px-4 flex items-center justify-center gap-2 text-[14px] font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              <MessageSquare className="w-4 h-4" />
              Campaign Discord
            </a>
          )}
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-[#ececee] px-4 py-3 flex items-center gap-3 z-20">
        <button
          type="button"
          onClick={(e) => onToggleBookmark(campaign.id, e)}
          className="w-12 h-12 rounded-2xl border border-[#ececee] flex items-center justify-center text-zinc-700 hover:bg-zinc-50 shrink-0"
        >
          <Bookmark
            className={`w-5 h-5 ${
              isBookmarked ? "fill-[#d81b44] text-[#d81b44]" : ""
            }`}
          />
        </button>
        <button
          type="button"
          disabled={campaign.status !== "ACTIVE"}
          onClick={() => setShowSubmitModal(true)}
          className="flex-1 h-12 rounded-2xl bg-[#d81b44] hover:bg-[#be123c] disabled:bg-zinc-300 text-white font-semibold text-[15px] shadow-sm transition-colors"
        >
          {campaign.status === "ACTIVE" ? "Submit Content" : "Campaign Ended"}
        </button>
      </div>

      {/* Submit Content Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold">Submit Clip</h3>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1 text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitClip} className="space-y-3.5">
              <div>
                <label className="text-[12px] font-semibold text-zinc-600 block mb-1.5">
                  Platform
                </label>
                <div className="flex gap-2">
                  {platforms.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPlatform(p)}
                      className={`flex-1 py-2.5 rounded-xl border text-[13px] font-semibold flex items-center justify-center gap-1.5 capitalize ${
                        selectedPlatform === p
                          ? "border-[#d81b44] bg-[#d81b44]/10 text-[#d81b44]"
                          : "border-[#ececee] text-zinc-700"
                      }`}
                    >
                      <PlatformIcon platform={p} className="w-4 h-4" />
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[12px] font-semibold text-zinc-600 block mb-1.5">
                  Account Handle
                </label>
                {activeAccountsForPlatform.length > 0 ? (
                  <select
                    value={
                      activeAccountsForPlatform.some(
                        (a) => a.handle === selectedAccount
                      )
                        ? selectedAccount
                        : activeAccountsForPlatform[0].handle
                    }
                    onChange={(e) => setSelectedAccount(e.target.value)}
                    className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px] bg-white"
                  >
                    {activeAccountsForPlatform.map((acc) => (
                      <option key={acc.id} value={acc.handle}>
                        {acc.handle} ({acc.platform})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2">
                    <p className="text-[13px] font-semibold text-[#d81b44]">
                      {anyActiveAccount
                        ? `No connected ${selectedPlatform} account.`
                        : "Your account is not linked yet."}{" "}
                      Please connect your {selectedPlatform} account in Profile before submitting content.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSubmitModal(false);
                        onGoProfile();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#d81b44] text-white text-[12px] font-semibold"
                    >
                      Connect Account in Profile
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[12px] font-semibold text-zinc-600 block mb-1.5">
                  Clip URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://www.tiktok.com/@user/video/..."
                  value={clipUrl}
                  onChange={(e) => setClipUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#ececee] px-3.5 py-2.5 text-[14px]"
                />
              </div>

              {error && (
                <p className="text-[13px] text-[#d81b44] font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting || activeAccountsForPlatform.length === 0}
                className="w-full h-12 rounded-2xl bg-[#d81b44] text-white font-semibold text-[15px] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit for Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
