"use client";

import React from "react";
import { X } from "lucide-react";
import { PlatformIcon } from "./PlatformIcons";

export const NICHE_GROUPS = [
  {
    title: "Clipping & Logo",
    items: [
      { label: "Streamers / Creators", emoji: "🎙️" },
      { label: "Podcasts & Interviews", emoji: "🎧" },
      { label: "Artists & Musicians", emoji: "🎵" },
      { label: "Brands & Products", emoji: "📦" },
      { label: "Tech & Apps", emoji: "💻" },
      { label: "Business & Finance", emoji: "💰" },
      { label: "Logo", emoji: "🏷️" },
      { label: "Gaming Accounts", emoji: "🎮" },
      { label: "Sports", emoji: "🏅" },
      { label: "Other", emoji: "✨" },
    ],
  },
  {
    title: "Edits",
    items: [
      { label: "Movie & TV-Show Edits", emoji: "🎬" },
      { label: "Manhwa / Comic / Manga", emoji: "📖" },
    ],
  },
  {
    title: "UGC",
    items: [
      { label: "Dance", emoji: "💃" },
      { label: "Lip sync", emoji: "👄" },
      { label: "Reactions", emoji: "😱" },
      { label: "Comedy & Skits", emoji: "🤡" },
      { label: "Slideshows", emoji: "🖼️" },
      { label: "Lifestyle & Fashion", emoji: "🛍️" },
      { label: "Gym & Fitness", emoji: "🏋️" },
      { label: "IRL Accounts", emoji: "📸" },
    ],
  },
];

interface FiltersModalProps {
  selectedPlatform: string;
  selectedNiche: string;
  matchCount: number;
  onSelectPlatform: (p: string) => void;
  onSelectNiche: (n: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function FiltersModal({
  selectedPlatform,
  selectedNiche,
  matchCount,
  onSelectPlatform,
  onSelectNiche,
  onClear,
  onClose,
}: FiltersModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center max-w-md mx-auto">
      <div className="w-full h-[88vh] bg-[#f7f7f8] rounded-t-[24px] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#ececee] flex items-center justify-between">
          <h2 className="text-[18px] font-bold">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-500 hover:text-zinc-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Platform */}
          <div>
            <h3 className="text-[14px] font-semibold text-zinc-700 mb-3">
              Platform
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectPlatform("all")}
                className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${
                  selectedPlatform === "all"
                    ? "bg-[#111113] text-white border-[#111113]"
                    : "bg-white text-zinc-700 border-[#ececee]"
                }`}
              >
                All platforms
              </button>
              {["tiktok", "instagram", "youtube", "x"].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() =>
                    onSelectPlatform(selectedPlatform === p ? "all" : p)
                  }
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                    selectedPlatform === p
                      ? "bg-[#111113] text-white border-[#111113]"
                      : "bg-white text-zinc-800 border-[#ececee]"
                  }`}
                >
                  <PlatformIcon platform={p} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Niches */}
          <div>
            <h3 className="text-[14px] font-semibold text-zinc-700 mb-3">
              Niches
            </h3>
            <div className="space-y-4">
              {NICHE_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-[12px] font-medium text-zinc-500 mb-2">
                    {group.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => {
                      const active = selectedNiche === item.label;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() =>
                            onSelectNiche(active ? "" : item.label)
                          }
                          className={`px-3 py-2 rounded-xl text-[13px] font-medium border flex items-center gap-1.5 transition-colors ${
                            active
                              ? "bg-[#111113] text-white border-[#111113]"
                              : "bg-white text-zinc-800 border-[#ececee]"
                          }`}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-[#ececee] px-5 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClear}
            className="text-[14px] font-semibold text-zinc-600 px-3 py-2"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-2xl bg-[#d81b44] text-white font-semibold text-[14px]"
          >
            Show {matchCount} campaigns
          </button>
        </div>
      </div>
    </div>
  );
}
