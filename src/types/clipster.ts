export interface ConnectedAccount {
  id: string;
  platform: "tiktok" | "instagram" | "youtube" | "x" | string;
  handle: string;
  followers: number;
  connected: boolean;
  metaCode?: string;
  statusNote?: string;
  redirectUrl?: string;
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "BRAND" | "CLIPPER";
  balance: number;
  lifetimeEarnings: number;
  totalPosts: number;
  totalViews: number;
  createdAt: string;
  connectedAccounts: ConnectedAccount[];
}

export interface CampaignItem {
  id: string;
  title: string;
  category: "Music" | "Clipping" | "Logo" | "UGC" | string;
  niche: string;
  platforms: string;
  thumbnailUrl: string;
  bannerUrl: string;
  sourceAssetUrl: string;
  cpmRate: number;
  cpmUnit: "1M" | "1k" | string;
  totalBudget: number;
  remainingBudget: number;
  maxPerPost: number;
  maxPerAccount: number;
  minViewsToPay: number;
  audienceReq: string;
  requirementsDo: string;
  requirementsDont: string;
  rules: string;
  discordUrl: string;
  isFeatured: boolean;
  isRestricted: boolean;
  status: "ACTIVE" | "PAUSED" | "ENDED" | string;
  creatorId: string;
  createdAt: string;
  endsAt: string | null;
  _count?: { submissions: number };
}

export interface SubmissionItem {
  id: string;
  campaignId: string;
  userId: string;
  platform: string;
  accountHandle: string;
  clipUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  manualViews: number;
  earnedAmount: number;
  reviewerNote: string;
  createdAt: string;
  campaign?: {
    id: string;
    title: string;
    category?: string;
    cpmRate: number;
    cpmUnit: string;
    thumbnailUrl?: string;
    maxPerPost?: number;
    remainingBudget?: number;
  };
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

export interface PayoutItem {
  id: string;
  userId: string;
  amount: number;
  method: string;
  destination: string;
  status: "PENDING" | "PAID" | "REJECTED" | string;
  createdAt: string;
  paidAt: string | null;
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  campaignId: string | null;
  createdAt: string;
}

export interface MessageItem {
  id: string;
  senderName: string;
  body: string;
  isFromTeam: boolean;
  createdAt: string;
}

export interface AppSettingsData {
  id: number;
  appName: string;
  currencySymbol: string;
  minPayoutThreshold: number;
  heroBannerText: string;
  generalRulesText: string;
}
