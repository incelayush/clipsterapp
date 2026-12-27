"use client";

import React, { useState } from "react";
import { ChevronLeft, MessageSquare } from "lucide-react";
import { MessageItem, NotificationItem } from "@/types/clipster";
import { timeAgo } from "./PlatformIcons";
import { apiFetch } from "@/lib/serverConfig";

interface InboxViewProps {
  notifications: NotificationItem[];
  messages: MessageItem[];
  onClose: () => void;
  onRefresh: () => void;
}

export function InboxView({
  notifications,
  messages,
  onClose,
  onRefresh,
}: InboxViewProps) {
  const [subTab, setSubTab] = useState<"notifications" | "messages">(
    "notifications"
  );
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const displayed =
    filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  async function markAllRead() {
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ markAll: true }),
    });
    onRefresh();
  }

  async function markOneRead(id: string) {
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ id }),
    });
    onRefresh();
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#f7f7f8] flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 -ml-1.5 text-zinc-700"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-[20px] font-bold">Inbox</h1>
      </div>

      {/* Segmented Toggle */}
      <div className="px-4 mb-3">
        <div className="bg-[#ececee] p-1 rounded-2xl grid grid-cols-2">
          <button
            type="button"
            onClick={() => setSubTab("notifications")}
            className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
              subTab === "notifications"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500"
            }`}
          >
            Notifications
          </button>
          <button
            type="button"
            onClick={() => setSubTab("messages")}
            className={`py-2 rounded-xl text-[13px] font-semibold transition-all ${
              subTab === "messages"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500"
            }`}
          >
            Messages
          </button>
        </div>
      </div>

      {subTab === "notifications" ? (
        <>
          <div className="px-4 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold ${
                  filter === "all"
                    ? "bg-white text-zinc-900 border border-[#ececee] shadow-xs"
                    : "text-zinc-500"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5 ${
                  filter === "unread"
                    ? "bg-white text-zinc-900 border border-[#ececee] shadow-xs"
                    : "text-zinc-500"
                }`}
              >
                Unread
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#d81b44] text-white text-[11px]">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {unreadCount > 0 && (
            <div className="px-4 mb-3">
              <button
                type="button"
                onClick={markAllRead}
                className="w-full py-2.5 rounded-2xl bg-white border border-[#ececee] text-[13px] font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                Mark all as read
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-4 pb-8 space-y-2.5">
            {displayed.length === 0 ? (
              <div className="text-center py-16 text-zinc-500 text-[14px]">
                No notifications here.
              </div>
            ) : (
              displayed.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && markOneRead(n.id)}
                  className="bg-white rounded-[18px] border border-[#ececee] p-3.5 flex items-start gap-3 cursor-pointer"
                >
                  <div className="relative w-10 h-10 rounded-full bg-[#d81b44]/10 flex items-center justify-center shrink-0 text-[#d81b44] font-bold text-[14px]">
                    {!n.isRead && (
                      <span className="absolute -top-0.5 -left-0.5 w-2.5 h-2.5 rounded-full bg-[#d81b44] ring-2 ring-white" />
                    )}
                    C
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold text-[#111113]">
                      {n.title}
                    </div>
                    <p className="text-[13px] text-zinc-600 mt-0.5 leading-snug">
                      {n.body}
                    </p>
                    <div className="text-[11px] text-zinc-400 mt-1.5">
                      {timeAgo(n.createdAt)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          {messages.length === 0 ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#ececee] flex items-center justify-center text-zinc-500 mb-3">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-bold text-zinc-900">
                No messages yet
              </h3>
              <p className="text-[13px] text-zinc-500 mt-1 leading-relaxed">
                Clipster&apos;s team will message you here about campaigns and
                your account. Only Clipster can start a conversation, and you
                can reply to it here.
              </p>
            </>
          ) : (
            <div className="w-full space-y-2.5 self-start mt-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="bg-white rounded-[18px] border border-[#ececee] p-4 text-left"
                >
                  <div className="text-[13px] font-bold">{m.senderName}</div>
                  <p className="text-[13px] text-zinc-700 mt-1">{m.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
