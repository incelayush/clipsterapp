"use client";

import React from "react";
import { Bookmark, Globe, Lock, Play } from "lucide-react";
import { CampaignItem } from "@/types/clipster";
import {
  formatCurrency,
  parseJsonArray,
  PlatformIcon,
  timeAgo,
} from "./PlatformIcons";

interface CampaignCardProps {
  campaign: CampaignItem;
  currencySymbol: string;
  isBookmarked: boolean;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  onSelect: (campaign: CampaignItem) => void;
  compact?: boolean;
}

export function CampaignCard({
  campaign,
  currencySymbol,
  isBookmarked,
  onToggleBookmark,
  onSelect,
  compact = false,
}: CampaignCardProps) {
  const platforms = parseJsonArray(campaign.platforms);
  const spent = Math.max(0, campaign.totalBudget - campaign.remainingBudget);
  const pct =
    campaign.totalBudget > 0
      ? Math.min(100, Math.max(4, (spent / campaign.totalBudget) * 100))
      : 0;

  return (
    <div
      onClick={() => onSelect(campaign)}
      className={`bg-white rounded-[20px] border border-[#ececee] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] active:scale-[0.99] transition-transform cursor-pointer ${
        compact ? "min-w-[295px] max-w-[310px] shrink-0" : "w-full"
      }`}
    >
      {/* Top row: Thumbnail + Title + Bookmark */}
      <div className="flex items-start gap-3.5">
        <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-zinc-100 shrink-0 border border-zinc-200/70">
          <img
            src={campaign.thumbnailUrl}
            alt={campaign.title}
            className="w-full h-full object-cover"
          />
          {campaign.category === "Music" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/15">
              <div className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-sm">
                <Play className="w-3.5 h-3.5 text-zinc-900 fill-zinc-900 ml-0.5" />
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[12px] text-zinc-500 font-medium">
            {campaign.category} • {timeAgo(campaign.createdAt)}
          </p>
          <h3 className="text-[15px] font-semibold text-[#111113] leading-snug line-clamp-2 mt-0.5">
            {campaign.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={(e) => onToggleBookmark(campaign.id, e)}
          aria-label="Bookmark campaign"
          className="p-1.5 -mr-1 -mt-1 text-zinc-400 hover:text-[#d81b44] transition-colors"
        >
          <Bookmark
            className={`w-5 h-5 ${
              isBookmarked ? "fill-[#d81b44] text-[#d81b44]" : ""
            }`}
          />
        </button>
      </div>

      {/* Middle row: Platform icons + CPM rate */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-2 text-zinc-800">
          {campaign.isRestricted && (
            <span className="inline-flex items-center gap-1 text-[#d81b44]">
              <Lock className="w-3.5 h-3.5" />
              <Globe className="w-3.5 h-3.5 text-zinc-500" />
            </span>
          )}
          {platforms.map((p) => (
            <PlatformIcon key={p} platform={p} className="w-4 h-4 text-zinc-800" />
          ))}
        </div>

        <div className="text-right">
          <div className="text-[18px] font-bold text-[#111113] leading-none">
            {formatCurrency(campaign.cpmRate, currencySymbol)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Per {campaign.cpmUnit === "1k" ? "1k" : "1M"} views
          </div>
        </div>
      </div>

      {/* Progress bar + Left */}
      <div className="mt-3">
        <div className="w-full h-[5px] bg-zinc-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#d81b44] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[12px]">
          <span className="font-semibold text-zinc-700">
            {formatCurrency(Math.max(0, campaign.remainingBudget), currencySymbol)} left
          </span>
          {campaign.status !== "ACTIVE" && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500">
              {campaign.status}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
