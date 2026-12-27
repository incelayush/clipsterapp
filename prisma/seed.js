const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function svgThumb(bg, fg, text, sub = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${bg}"/>
    <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="48">${text}</text>
    ${sub ? `<text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" opacity="0.8" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="22">${sub}</text>` : ""}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function main() {
  await prisma.appSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      appName: "Clipster",
      currencySymbol: "$",
      minPayoutThreshold: 50,
      heroBannerText: "",
      generalRulesText:
        "All clips must be original edits, follow campaign requirements, and remain public for at least 30 days after payout.",
    },
  });

  const adminPass = await bcrypt.hash("admin123", 10);
  const brandPass = await bcrypt.hash("brand123", 10);
  const clipperPass = await bcrypt.hash("clipper123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@clipster.app" },
    update: {},
    create: {
      username: "admin",
      email: "admin@clipster.app",
      passwordHash: adminPass,
      role: "ADMIN",
      balance: 0,
      lifetimeEarnings: 0,
    },
  });

  const brand = await prisma.user.upsert({
    where: { email: "brand@clipster.app" },
    update: {},
    create: {
      username: "thrill_brand",
      email: "brand@clipster.app",
      passwordHash: brandPass,
      role: "BRAND",
      balance: 0,
      lifetimeEarnings: 0,
    },
  });

  const clipper = await prisma.user.upsert({
    where: { email: "clipper@clipster.app" },
    update: {},
    create: {
      username: "goathub10",
      email: "clipper@clipster.app",
      passwordHash: clipperPass,
      role: "CLIPPER",
      balance: 0,
      lifetimeEarnings: 0,
      totalPosts: 0,
      totalViews: 0,
    },
  });

  const existingAccounts = await prisma.connectedAccount.count({
    where: { userId: clipper.id },
  });

  if (existingAccounts === 0) {
    await prisma.connectedAccount.createMany({
      data: [
        {
          userId: clipper.id,
          platform: "youtube",
          handle: "@forgegui.real1",
          followers: 8,
          connected: true,
        },
        {
          userId: clipper.id,
          platform: "youtube",
          handle: "@pbblakereal",
          followers: 120,
          connected: true,
        },
        {
          userId: clipper.id,
          platform: "instagram",
          handle: "@arjunn1010134",
          followers: 450,
          connected: true,
        },
      ],
    });
  }

  const existingCampaigns = await prisma.campaign.count();
  if (existingCampaigns === 0) {
    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 86400000);

    const campaignsData = [
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(19),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(2),
      },
      {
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
        rules: JSON.stringify([
          "Up to 30 posts per account",
          "Min video length 8 s",
        ]),
        discordUrl: "https://discord.gg/clipster",
        isFeatured: false,
        isRestricted: true,
        status: "ACTIVE",
        creatorId: admin.id,
        createdAt: daysAgo(30),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(1),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(1),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(1),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(3),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(3),
      },
      {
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
        creatorId: brand.id,
        createdAt: daysAgo(25),
        endsAt: daysAgo(14),
      },
    ];

    for (const c of campaignsData) {
      await prisma.campaign.create({ data: c });
    }
  }

  const existingNotifs = await prisma.notification.count({
    where: { userId: clipper.id },
  });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: clipper.id,
          title: "Instagram reconnection required",
          body: "Reconnect your account to stay eligible for restricted campaigns.",
          type: "SYSTEM",
          isRead: false,
        },
        {
          userId: clipper.id,
          title: "New campaign for you",
          body: "Thrill Sports & Fighting [NOTIFICATION STYLE LOGO] just launched — $0.1/1k views.",
          type: "CAMPAIGN",
          isRead: false,
        },
        {
          userId: clipper.id,
          title: "New campaign for you",
          body: "Clipster [CLIPPING] just launched — $2/1k views.",
          type: "CAMPAIGN",
          isRead: false,
        },
        {
          userId: clipper.id,
          title: "New campaign for you",
          body: "Jello - Game On Steam Sale [UGC] just launched — $6/1k views.",
          type: "CAMPAIGN",
          isRead: false,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
