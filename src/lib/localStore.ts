import {
  AppSettingsData,
  CampaignItem,
  MessageItem,
  NotificationItem,
  PayoutItem,
  SubmissionItem,
  UserProfile,
} from "@/types/clipster";

interface StoredUser extends UserProfile {
  password: string;
}

interface ClipsterDatabase {
  users: StoredUser[];
  currentUserId: string | null;
  settings: AppSettingsData;
  campaigns: CampaignItem[];
  bookmarks: Record<string, string[]>; // userId -> campaignIds
  submissions: SubmissionItem[];
  payouts: PayoutItem[];
  notifications: (NotificationItem & { userId: string })[];
  messages: (MessageItem & { userId: string })[];
}

const STORAGE_KEY = "clipster_standalone_db_v1";

function svgThumb(bg: string, fg: string, text: string, sub = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${bg}"/>
    <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="48">${text}</text>
    ${
      sub
        ? `<text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" opacity="0.8" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="22">${sub}</text>`
        : ""
    }
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createInitialDb(): ClipsterDatabase {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

  const adminId = "user_admin_1";
  const brandId = "user_brand_1";
  const clipperId = "user_clipper_1";

  const users: StoredUser[] = [
    {
      id: adminId,
      username: "admin",
      email: "admin@clipster.app",
      password: "admin123",
      role: "ADMIN",
      balance: 0,
      lifetimeEarnings: 0,
      totalPosts: 0,
      totalViews: 0,
      createdAt: daysAgo(60),
      connectedAccounts: [],
    },
    {
      id: brandId,
      username: "thrill_brand",
      email: "brand@clipster.app",
      password: "brand123",
      role: "BRAND",
      balance: 0,
      lifetimeEarnings: 0,
      totalPosts: 0,
      totalViews: 0,
      createdAt: daysAgo(45),
      connectedAccounts: [],
    },
    {
      id: clipperId,
      username: "goathub10",
      email: "clipper@clipster.app",
      password: "clipper123",
      role: "CLIPPER",
      balance: 0,
      lifetimeEarnings: 0,
      totalPosts: 0,
      totalViews: 0,
      createdAt: daysAgo(30),
      connectedAccounts: [
        {
          id: "acc_1",
          platform: "youtube",
          handle: "@forgegui.real1",
          followers: 8,
          connected: true,
        },
        {
          id: "acc_2",
          platform: "youtube",
          handle: "@pbblakereal",
          followers: 120,
          connected: true,
        },
        {
          id: "acc_3",
          platform: "instagram",
          handle: "@arjunn1010134",
          followers: 450,
          connected: true,
        },
      ],
    },
  ];

  const campaigns: CampaignItem[] = [
    {
      id: "camp_1",
      title: "umbrella - duskydemise [EDITS]",
      category: "Music",
      niche: "Artists & Musicians",
      platforms: JSON.stringify(["tiktok"]),
      thumbnailUrl: svgThumb("#111113", "#FFFFFF", "4N4", "duskydemise"),
      bannerUrl: svgThumb("#18181B", "#FFFFFF", "umbrella", "duskydemise [EDITS]"),
      sourceAssetUrl: "https://example.com/assets/umbrella-audio",
      cpmRate: 1000,
      cpmUnit: "1M",
      totalBudget: 1500,
      remainingBudget: 689,
      maxPerPost: 250,
      maxPerAccount: 1000,
      minViewsToPay: 1000,
      audienceReq: "Global ≥ 50%",
      requirementsDo: JSON.stringify([
        "USE OFFICIAL UMBRELLA AUDIO TRACK",
        "INCLUDE #DUSKYDEMISE IN CAPTION",
        "HIGH ENERGY ANIME / GAMING / MOVIE EDITS",
      ]),
      requirementsDont: JSON.stringify([
        "NO REPOSTED EDITS",
        "NO STATIC IMAGE SLIDESHOWS",
      ]),
      rules: JSON.stringify([
        "Up to 20 posts per account",
        "Min video length 7 s",
        "Min engagement rate 0.5%",
      ]),
      discordUrl: "https://discord.gg/clipster",
      isFeatured: true,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(19),
      endsAt: null,
    },
    {
      id: "camp_2",
      title: "Jello - Game On Steam Sale [UGC]",
      category: "UGC",
      niche: "Gaming Accounts",
      platforms: JSON.stringify(["instagram", "tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#FACC15", "#1E293B", "JELLO", "-60% SALE"),
      bannerUrl: svgThumb("#0F172A", "#FACC15", "JELLO WINTER SALE", "-60% ON STEAM"),
      sourceAssetUrl: "https://store.steampowered.com",
      cpmRate: 6000,
      cpmUnit: "1M",
      totalBudget: 8000,
      remainingBudget: 1920,
      maxPerPost: 500,
      maxPerAccount: 2000,
      minViewsToPay: 1000,
      audienceReq: "Europe + US ≥ 40%",
      requirementsDo: JSON.stringify([
        "SHOW GAMEPLAY + STEAM SALE BANNER",
        "MENTION 60% DISCOUNT IN FIRST 3 SECONDS",
      ]),
      requirementsDont: JSON.stringify([
        "NO AI VOICEOVER SPAM",
        "NO MISLEADING CLAIMS",
      ]),
      rules: JSON.stringify([
        "Up to 10 posts per account",
        "Min video length 10 s",
        "At least 100 followers per account",
      ]),
      discordUrl: "https://discord.gg/clipster",
      isFeatured: true,
      isRestricted: true,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(2),
      endsAt: null,
    },
    {
      id: "camp_3",
      title: "Clipster [CLIPPING]",
      category: "Clipping",
      niche: "Streamers / Creators",
      platforms: JSON.stringify(["instagram", "tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#D81B44", "#FFFFFF", "CLIP", "CLIPSTER"),
      bannerUrl: svgThumb("#D81B44", "#FFFFFF", "Clipster Official", "CLIPPING CAMPAIGN"),
      sourceAssetUrl: "https://clipster.gg/assets",
      cpmRate: 2000,
      cpmUnit: "1M",
      totalBudget: 12000,
      remainingBudget: 9657,
      maxPerPost: 300,
      maxPerAccount: 1500,
      minViewsToPay: 1000,
      audienceReq: "Tier 1 Countries ≥ 35%",
      requirementsDo: JSON.stringify([
        "CLIP CREATOR PODCASTS & STREAMS",
        "ADD CLEAN SUBTITLES + HOOK",
      ]),
      requirementsDont: JSON.stringify([
        "NO WATERMARKS FROM OTHER APPS",
        "NO UNEDITED RAW CLIPS",
      ]),
      rules: JSON.stringify(["Up to 30 posts per account", "Min video length 8 s"]),
      discordUrl: "https://discord.gg/clipster",
      isFeatured: false,
      isRestricted: true,
      status: "ACTIVE",
      creatorId: adminId,
      createdAt: daysAgo(30),
      endsAt: null,
    },
    {
      id: "camp_4",
      title: "Thrill Sports & Fighting [NOTIFICATION STYLE LOGO]",
      category: "Logo",
      niche: "Sports",
      platforms: JSON.stringify(["instagram", "tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#09090B", "#FFFFFF", "thrill", "SPORTS"),
      bannerUrl: svgThumb("#18181B", "#FFFFFF", "LeBron / UFC", "NOTIFICATION OVERLAY"),
      sourceAssetUrl: "https://thrill.com/overlay",
      cpmRate: 100,
      cpmUnit: "1M",
      totalBudget: 2000,
      remainingBudget: 1981,
      maxPerPost: 200,
      maxPerAccount: 1000,
      minViewsToPay: 1000,
      audienceReq: "Europe + US ≥ 40%",
      requirementsDo: JSON.stringify([
        "POST ANY ENGLISH SPORTS OR FIGHTING CONTENT",
        "NOTIFICATION MUST INCLUDE CODE : SF4Z",
        "ADD PROVIDED NOTIFICATION → OVERLAY",
        "0.4% MINIMUM ENGAGEMENT",
      ]),
      requirementsDont: JSON.stringify([
        "POST SPAM / LOW QUALITY",
        "T3 FOCUSED CONTENT / AI SLOP / SIMILAR",
      ]),
      rules: JSON.stringify([
        "Up to 50 posts per account",
        "Up to 10 posts per day per account",
        "Min video length 6 s",
        "At least 100 followers per account",
        "Min engagement rate 0.4%",
      ]),
      discordUrl: "https://discord.gg/thrill",
      isFeatured: false,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(1),
      endsAt: null,
    },
    {
      id: "camp_5",
      title: "Skin.club [CS2] MID-ROLL 2",
      category: "Logo",
      niche: "Gaming Accounts",
      platforms: JSON.stringify(["instagram", "tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#1E1B4B", "#EC4899", "SKIN", "CLUB"),
      bannerUrl: svgThumb("#1E1B4B", "#FFFFFF", "Skin.club CS2", "MID-ROLL 2"),
      sourceAssetUrl: "",
      cpmRate: 400,
      cpmUnit: "1M",
      totalBudget: 3000,
      remainingBudget: 2289,
      maxPerPost: 250,
      maxPerAccount: 1000,
      minViewsToPay: 1000,
      audienceReq: "Europe + US ≥ 30%",
      requirementsDo: JSON.stringify([
        "INCLUDE MID-ROLL LOGO OVERLAY FOR 3+ SECONDS",
        "CS2 OR FPS GAMING CONTENT",
      ]),
      requirementsDont: JSON.stringify(["NO FAKE GIVEAWAYS", "NO BOT VIEWS"]),
      rules: JSON.stringify(["Up to 25 posts per account", "Min video length 8 s"]),
      discordUrl: "https://discord.gg/skinclub",
      isFeatured: false,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(1),
      endsAt: null,
    },
    {
      id: "camp_6",
      title: "Vintage Vuitton [CELEB EDITS V2]",
      category: "Music",
      niche: "Artists & Musicians",
      platforms: JSON.stringify(["tiktok"]),
      thumbnailUrl: svgThumb("#292524", "#FDE68A", "VV", "CELEB EDITS"),
      bannerUrl: svgThumb("#292524", "#FDE68A", "Vintage Vuitton", "CELEB EDITS V2"),
      sourceAssetUrl: "",
      cpmRate: 1000,
      cpmUnit: "1M",
      totalBudget: 2500,
      remainingBudget: 1313,
      maxPerPost: 200,
      maxPerAccount: 800,
      minViewsToPay: 1000,
      audienceReq: "US + UK + CA ≥ 35%",
      requirementsDo: JSON.stringify([
        "USE VINTAGE VUITTON SOUND",
        "CELEBRITY / FASHION / LUXURY EDIT",
      ]),
      requirementsDont: JSON.stringify(["NO LOW-RES CLIPS"]),
      rules: JSON.stringify(["Up to 15 posts per account", "Min video length 6 s"]),
      discordUrl: "",
      isFeatured: false,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(1),
      endsAt: null,
    },
    {
      id: "camp_7",
      title: "#CrackTheEgg Clipping",
      category: "Clipping",
      niche: "Comedy & Skits",
      platforms: JSON.stringify(["instagram", "tiktok"]),
      thumbnailUrl: svgThumb("#E2E8F0", "#0F172A", "EGG", "CRACK"),
      bannerUrl: svgThumb("#E2E8F0", "#0F172A", "#CrackTheEgg", "CLIPPING"),
      sourceAssetUrl: "",
      cpmRate: 1500,
      cpmUnit: "1M",
      totalBudget: 2000,
      remainingBudget: 506,
      maxPerPost: 200,
      maxPerAccount: 600,
      minViewsToPay: 1000,
      audienceReq: "Global",
      requirementsDo: JSON.stringify([
        "USE #CRACKTHEEGG HASHTAG",
        "INCLUDE REACTION CLIP",
      ]),
      requirementsDont: JSON.stringify(["NO DUPLICATE UPLOADS"]),
      rules: JSON.stringify(["Up to 10 posts per account"]),
      discordUrl: "",
      isFeatured: false,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(3),
      endsAt: null,
    },
    {
      id: "camp_8",
      title: "OneState | Open-World RP Mobile Game",
      category: "Clipping",
      niche: "Gaming Accounts",
      platforms: JSON.stringify(["instagram", "tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#0F172A", "#38BDF8", "1S", "ONESTATE"),
      bannerUrl: svgThumb("#0F172A", "#38BDF8", "OneState RP", "MOBILE GAME"),
      sourceAssetUrl: "",
      cpmRate: 4000,
      cpmUnit: "1M",
      totalBudget: 5000,
      remainingBudget: 850,
      maxPerPost: 400,
      maxPerAccount: 1200,
      minViewsToPay: 1000,
      audienceReq: "Global",
      requirementsDo: JSON.stringify([
        "SHOW ONESTATE RP GAMEPLAY",
        "PIN LINK IN BIO OR COMMENT",
      ]),
      requirementsDont: JSON.stringify(["NO EMULATOR WATERMARKS"]),
      rules: JSON.stringify(["Up to 20 posts per account", "Min video length 10 s"]),
      discordUrl: "",
      isFeatured: false,
      isRestricted: false,
      status: "ACTIVE",
      creatorId: brandId,
      createdAt: daysAgo(3),
      endsAt: null,
    },
    {
      id: "camp_9",
      title: "Jake Paul [CLIPPING]",
      category: "Clipping",
      niche: "Sports",
      platforms: JSON.stringify(["tiktok", "youtube"]),
      thumbnailUrl: svgThumb("#451A03", "#FBBF24", "JP", "ENDED"),
      bannerUrl: svgThumb("#451A03", "#FBBF24", "Jake Paul", "CLIPPING"),
      sourceAssetUrl: "",
      cpmRate: 1200,
      cpmUnit: "1M",
      totalBudget: 5000,
      remainingBudget: 0,
      maxPerPost: 300,
      maxPerAccount: 1000,
      minViewsToPay: 1000,
      audienceReq: "US + UK ≥ 40%",
      requirementsDo: JSON.stringify(["BOXING HIGHLIGHTS & PODCAST CLIPS"]),
      requirementsDont: JSON.stringify(["NO SPAM"]),
      rules: JSON.stringify(["Campaign ended 10 Dec"]),
      discordUrl: "",
      isFeatured: false,
      isRestricted: false,
      status: "ENDED",
      creatorId: brandId,
      createdAt: daysAgo(25),
      endsAt: daysAgo(14),
    },
  ];

  const notifications = [
    {
      id: "notif_1",
      userId: clipperId,
      title: "Instagram reconnection required",
      body: "Reconnect your account to stay eligible for restricted campaigns.",
      type: "SYSTEM",
      isRead: false,
      campaignId: null,
      createdAt: daysAgo(2),
    },
    {
      id: "notif_2",
      userId: clipperId,
      title: "New campaign for you",
      body: "Thrill Sports & Fighting [NOTIFICATION STYLE LOGO] just launched — $0.1/1k views.",
      type: "CAMPAIGN",
      isRead: false,
      campaignId: "camp_4",
      createdAt: daysAgo(1),
    },
    {
      id: "notif_3",
      userId: clipperId,
      title: "New campaign for you",
      body: "Clipster [CLIPPING] just launched — $2/1k views.",
      type: "CAMPAIGN",
      isRead: false,
      campaignId: "camp_3",
      createdAt: daysAgo(3),
    },
    {
      id: "notif_4",
      userId: clipperId,
      title: "New campaign for you",
      body: "Jello - Game On Steam Sale [UGC] just launched — $6/1k views.",
      type: "CAMPAIGN",
      isRead: false,
      campaignId: "camp_2",
      createdAt: daysAgo(2),
    },
  ];

  return {
    users,
    currentUserId: null, // Always start on Login screen for new users!
    settings: {
      id: 1,
      appName: "Clipster",
      currencySymbol: "$",
      minPayoutThreshold: 50,
      heroBannerText: "",
      generalRulesText:
        "All clips must be original edits, follow campaign requirements, and remain public for at least 30 days after payout.",
    },
    campaigns,
    bookmarks: {},
    submissions: [],
    payouts: [],
    notifications,
    messages: [],
  };
}

function readDb(): ClipsterDatabase {
  if (typeof window === "undefined") return createInitialDb();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw) as ClipsterDatabase;
  } catch {
    return createInitialDb();
  }
}

function writeDb(db: ClipsterDatabase) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function getBootstrapData() {
  const db = readDb();
  const user = db.currentUserId
    ? db.users.find((u) => u.id === db.currentUserId) || null
    : null;

  const campaigns = [...db.campaigns].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (!user) {
    return {
      user: null,
      settings: db.settings,
      campaigns,
      bookmarks: [],
      submissions: [],
      payouts: [],
      notifications: [],
      messages: [],
      adminSubmissions: [],
      adminPayouts: [],
    };
  }

  const safeUser: UserProfile = {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    balance: user.balance,
    lifetimeEarnings: user.lifetimeEarnings,
    totalPosts: user.totalPosts,
    totalViews: user.totalViews,
    createdAt: user.createdAt,
    connectedAccounts: user.connectedAccounts,
  };

  const enrichSub = (s: SubmissionItem): SubmissionItem => {
    const camp = db.campaigns.find((c) => c.id === s.campaignId);
    const subUser = db.users.find((u) => u.id === s.userId);
    return {
      ...s,
      campaign: camp
        ? {
            id: camp.id,
            title: camp.title,
            category: camp.category,
            cpmRate: camp.cpmRate,
            cpmUnit: camp.cpmUnit,
            thumbnailUrl: camp.thumbnailUrl,
            maxPerPost: camp.maxPerPost,
            remainingBudget: camp.remainingBudget,
          }
        : undefined,
      user: subUser
        ? { id: subUser.id, username: subUser.username, email: subUser.email }
        : undefined,
    };
  };

  const submissions = db.submissions
    .filter((s) => s.userId === user.id)
    .map(enrichSub)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const adminSubmissions =
    user.role === "ADMIN"
      ? db.submissions.map(enrichSub)
      : user.role === "BRAND"
      ? db.submissions
          .filter((s) => {
            const c = db.campaigns.find((x) => x.id === s.campaignId);
            return c?.creatorId === user.id;
          })
          .map(enrichSub)
      : [];

  const payouts = db.payouts
    .filter((p) => p.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const adminPayouts =
    user.role === "ADMIN"
      ? db.payouts.map((p) => {
          const u = db.users.find((x) => x.id === p.userId);
          return {
            ...p,
            user: u ? { id: u.id, username: u.username, email: u.email } : undefined,
          };
        })
      : [];

  return {
    user: safeUser,
    settings: db.settings,
    campaigns,
    bookmarks: db.bookmarks[user.id] || [],
    submissions,
    payouts,
    notifications: db.notifications.filter((n) => n.userId === user.id),
    messages: db.messages.filter((m) => m.userId === user.id),
    adminSubmissions,
    adminPayouts,
  };
}

export function loginWithEmail(email: string, password: string): { ok: boolean; error?: string } {
  const db = readDb();
  const cleanEmail = email.trim().toLowerCase();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === password
  );
  if (!user) {
    return { ok: false, error: "Invalid email or password" };
  }
  db.currentUserId = user.id;
  writeDb(db);
  return { ok: true };
}

export function signupWithEmail(
  email: string,
  username: string,
  password: string,
  role: "CLIPPER" | "BRAND" = "CLIPPER"
): { ok: boolean; error?: string } {
  const db = readDb();
  const cleanEmail = email.trim().toLowerCase();
  const cleanUser = username.replace(/^@/, "").trim().toLowerCase();
  if (!cleanEmail || !cleanUser || password.length < 4) {
    return {
      ok: false,
      error: "Please enter a valid email, username, and password (4+ chars)",
    };
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: "An account with this email already exists" };
  }
  if (db.users.some((u) => u.username.toLowerCase() === cleanUser)) {
    return { ok: false, error: "This username is already taken" };
  }

  const newUser: StoredUser = {
    id: `user_${Date.now()}`,
    email: cleanEmail,
    username: cleanUser,
    password,
    role,
    balance: 0,
    lifetimeEarnings: 0,
    totalPosts: 0,
    totalViews: 0,
    createdAt: new Date().toISOString(),
    connectedAccounts: [],
  };
  db.users.push(newUser);
  db.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: newUser.id,
    title: `Welcome to ${db.settings.appName}!`,
    body: "Browse active campaigns, submit your clips, and get paid per view.",
    type: "SYSTEM",
    isRead: false,
    campaignId: null,
    createdAt: new Date().toISOString(),
  });
  db.currentUserId = newUser.id;
  writeDb(db);
  return { ok: true };
}

export function logoutUser() {
  const db = readDb();
  db.currentUserId = null;
  writeDb(db);
}

export function switchRoleDemo(role: "ADMIN" | "BRAND" | "CLIPPER") {
  const db = readDb();
  const target = db.users.find((u) => u.role === role);
  if (target) {
    db.currentUserId = target.id;
    writeDb(db);
  }
}

export function toggleBookmarkLocal(campaignId: string) {
  const db = readDb();
  if (!db.currentUserId) return;
  const list = db.bookmarks[db.currentUserId] || [];
  db.bookmarks[db.currentUserId] = list.includes(campaignId)
    ? list.filter((id) => id !== campaignId)
    : [...list, campaignId];
  writeDb(db);
}

export function submitClipLocal(input: {
  campaignId: string;
  platform: string;
  accountHandle: string;
  clipUrl: string;
}): { ok: boolean; error?: string } {
  const db = readDb();
  if (!db.currentUserId) return { ok: false, error: "Not logged in" };
  const camp = db.campaigns.find((c) => c.id === input.campaignId);
  if (!camp || camp.status !== "ACTIVE") {
    return { ok: false, error: "Campaign is not active" };
  }
  const user = db.users.find((u) => u.id === db.currentUserId);
  if (!user) return { ok: false, error: "User not found" };

  db.submissions.unshift({
    id: `sub_${Date.now()}`,
    campaignId: input.campaignId,
    userId: user.id,
    platform: input.platform,
    accountHandle: input.accountHandle || `@${user.username}`,
    clipUrl: input.clipUrl.trim(),
    status: "PENDING",
    manualViews: 0,
    earnedAmount: 0,
    reviewerNote: "",
    createdAt: new Date().toISOString(),
  });
  user.totalPosts += 1;
  writeDb(db);
  return { ok: true };
}

export function reviewSubmissionLocal(input: {
  id: string;
  status: "APPROVED" | "REJECTED";
  manualViews?: number;
  earnedAmount?: number;
}) {
  const db = readDb();
  const sub = db.submissions.find((s) => s.id === input.id);
  if (!sub) return;
  const camp = db.campaigns.find((c) => c.id === sub.campaignId);
  const subUser = db.users.find((u) => u.id === sub.userId);
  if (!camp || !subUser) return;

  const views =
    input.manualViews !== undefined
      ? Math.max(0, Number(input.manualViews))
      : sub.manualViews;

  let payout = sub.earnedAmount;
  if (input.earnedAmount !== undefined && !Number.isNaN(input.earnedAmount)) {
    payout = Math.max(0, Number(input.earnedAmount));
  } else if (input.manualViews !== undefined) {
    const denom = camp.cpmUnit === "1k" ? 1000 : 1_000_000;
    const raw = (views / denom) * camp.cpmRate;
    payout = Math.min(camp.maxPerPost, Math.round(raw * 100) / 100);
  }

  const prevPaid = sub.status === "APPROVED" ? sub.earnedAmount : 0;
  const nextPaid = input.status === "APPROVED" ? payout : 0;
  const delta = Math.round((nextPaid - prevPaid) * 100) / 100;
  const viewsDelta = views - sub.manualViews;

  sub.status = input.status;
  sub.manualViews = views;
  sub.earnedAmount = payout;

  subUser.balance = Math.max(0, Math.round((subUser.balance + delta) * 100) / 100);
  subUser.lifetimeEarnings = Math.max(
    0,
    Math.round((subUser.lifetimeEarnings + delta) * 100) / 100
  );
  subUser.totalViews = Math.max(0, subUser.totalViews + viewsDelta);
  camp.remainingBudget = Math.max(
    0,
    Math.round((camp.remainingBudget - delta) * 100) / 100
  );

  db.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: subUser.id,
    title:
      input.status === "APPROVED"
        ? `Clip approved (+${db.settings.currencySymbol}${payout.toFixed(2)})`
        : "Clip submission update",
    body:
      input.status === "APPROVED"
        ? `Your clip for ${camp.title} was approved with ${views.toLocaleString()} views.`
        : `Your clip for ${camp.title} was marked ${input.status}.`,
    type: "PAYOUT",
    isRead: false,
    campaignId: camp.id,
    createdAt: new Date().toISOString(),
  });

  writeDb(db);
}

export function createCampaignLocal(input: {
  title: string;
  category: string;
  niche: string;
  platforms: string[];
  cpmRate: number;
  cpmUnit: string;
  totalBudget: number;
  maxPerPost: number;
  maxPerAccount: number;
  minViewsToPay: number;
  audienceReq: string;
  requirementsDo: string[];
  requirementsDont: string[];
  rules: string[];
  discordUrl: string;
  isFeatured: boolean;
}) {
  const db = readDb();
  if (!db.currentUserId) return;
  const thumb = svgThumb(
    input.category === "Clipping"
      ? "#D81B44"
      : input.category === "UGC"
      ? "#FACC15"
      : "#111113",
    input.category === "UGC" ? "#1E293B" : "#FFFFFF",
    input.title.slice(0, 6).toUpperCase(),
    input.category.toUpperCase()
  );
  const newCamp: CampaignItem = {
    id: `camp_${Date.now()}`,
    title: input.title.trim(),
    category: input.category,
    niche: input.niche || "Streamers / Creators",
    platforms: JSON.stringify(
      input.platforms.length > 0 ? input.platforms : ["tiktok", "instagram", "youtube"]
    ),
    thumbnailUrl: thumb,
    bannerUrl: thumb,
    sourceAssetUrl: "",
    cpmRate: Number(input.cpmRate),
    cpmUnit: input.cpmUnit === "1k" ? "1k" : "1M",
    totalBudget: Number(input.totalBudget),
    remainingBudget: Number(input.totalBudget),
    maxPerPost: Number(input.maxPerPost) || 200,
    maxPerAccount: Number(input.maxPerAccount) || 1000,
    minViewsToPay: Number(input.minViewsToPay) || 1000,
    audienceReq: input.audienceReq || "Global",
    requirementsDo: JSON.stringify(input.requirementsDo),
    requirementsDont: JSON.stringify(input.requirementsDont),
    rules: JSON.stringify(input.rules),
    discordUrl: input.discordUrl || "",
    isFeatured: input.isFeatured,
    isRestricted: false,
    status: "ACTIVE",
    creatorId: db.currentUserId,
    createdAt: new Date().toISOString(),
    endsAt: null,
  };
  db.campaigns.unshift(newCamp);
  writeDb(db);
}

export function updateCampaignLocal(
  id: string,
  updates: Partial<Pick<CampaignItem, "status" | "isFeatured">>
) {
  const db = readDb();
  const c = db.campaigns.find((x) => x.id === id);
  if (!c) return;
  if (updates.status !== undefined) c.status = updates.status;
  if (updates.isFeatured !== undefined) c.isFeatured = updates.isFeatured;
  writeDb(db);
}

export function deleteCampaignLocal(id: string) {
  const db = readDb();
  db.campaigns = db.campaigns.filter((c) => c.id !== id);
  writeDb(db);
}

export function requestPayoutLocal(input: {
  amount: number;
  method: string;
  destination: string;
}): { ok: boolean; error?: string } {
  const db = readDb();
  const user = db.users.find((u) => u.id === db.currentUserId);
  if (!user) return { ok: false, error: "Not logged in" };
  if (input.amount < db.settings.minPayoutThreshold) {
    return {
      ok: false,
      error: `Minimum withdrawal is ${db.settings.currencySymbol}${db.settings.minPayoutThreshold}`,
    };
  }
  if (user.balance < input.amount) {
    return { ok: false, error: "Insufficient available balance" };
  }
  user.balance = Math.round((user.balance - input.amount) * 100) / 100;
  db.payouts.unshift({
    id: `pay_${Date.now()}`,
    userId: user.id,
    amount: input.amount,
    method: input.method,
    destination: input.destination.trim(),
    status: "PENDING",
    createdAt: new Date().toISOString(),
    paidAt: null,
  });
  writeDb(db);
  return { ok: true };
}

export function updatePayoutStatusLocal(id: string, status: "PAID" | "REJECTED") {
  const db = readDb();
  const p = db.payouts.find((x) => x.id === id);
  if (!p || p.status !== "PENDING") return;
  p.status = status;
  if (status === "PAID") {
    p.paidAt = new Date().toISOString();
  } else {
    const u = db.users.find((x) => x.id === p.userId);
    if (u) u.balance = Math.round((u.balance + p.amount) * 100) / 100;
  }
  writeDb(db);
}

export function connectAccountLocal(
  platform: string,
  handle: string,
  followers: number
) {
  const db = readDb();
  const user = db.users.find((u) => u.id === db.currentUserId);
  if (!user) return;
  const clean = handle.trim().startsWith("@")
    ? handle.trim()
    : `@${handle.trim()}`;
  user.connectedAccounts.push({
    id: `acc_${Date.now()}`,
    platform,
    handle: clean,
    followers: Number(followers) || 0,
    connected: true,
  });
  writeDb(db);
}

export function disconnectAccountLocal(id: string) {
  const db = readDb();
  const user = db.users.find((u) => u.id === db.currentUserId);
  if (!user) return;
  user.connectedAccounts = user.connectedAccounts.filter((a) => a.id !== id);
  writeDb(db);
}

export function markNotificationsReadLocal(id?: string) {
  const db = readDb();
  if (!db.currentUserId) return;
  db.notifications.forEach((n) => {
    if (n.userId === db.currentUserId && (!id || n.id === id)) {
      n.isRead = true;
    }
  });
  writeDb(db);
}

export function saveSettingsLocal(updates: Partial<AppSettingsData>) {
  const db = readDb();
  db.settings = { ...db.settings, ...updates };
  writeDb(db);
}
