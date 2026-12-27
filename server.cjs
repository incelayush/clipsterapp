const http = require("http");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 3000;
const OUT_DIR = path.join(__dirname, "out");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, DELETE, OPTIONS"
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-User-Id");
}

function sendJson(res, status, data) {
  setCors(res);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2e6) req.destroy();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
    req.on("error", reject);
  });
}

async function getRequestUser(req) {
  const headerId = req.headers["x-user-id"];
  if (!headerId || typeof headerId !== "string") return null;
  return prisma.user.findUnique({
    where: { id: headerId },
    include: { connectedAccounts: true },
  });
}

function defaultThumb(title, category) {
  const colors = {
    Music: ["#111113", "#FFFFFF"],
    Clipping: ["#D81B44", "#FFFFFF"],
    Logo: ["#09090B", "#FFFFFF"],
    UGC: ["#FACC15", "#1E293B"],
  };
  const [bg, fg] = colors[category] || ["#18181B", "#FFFFFF"];
  const label = title.slice(0, 6).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui, sans-serif" font-weight="800" font-size="44">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method;

  if (method === "OPTIONS") {
    setCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    // Health check
    if (pathname === "/api/health") {
      return sendJson(res, 200, { ok: true });
    }

    // Auth: login / register / switch_role
    if (pathname === "/api/auth" && method === "POST") {
      const body = await readBody(req);
      const { action } = body;

      if (action === "login") {
        const { email, password } = body;
        const user = await prisma.user.findUnique({
          where: { email: String(email || "").trim().toLowerCase() },
        });
        if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
          return sendJson(res, 401, { error: "Invalid email or password" });
        }
        return sendJson(res, 200, { ok: true, userId: user.id, role: user.role });
      }

      if (action === "register") {
        const { username, email, password, role } = body;
        const cleanEmail = String(email || "").trim().toLowerCase();
        const cleanUsername = String(username || "").replace(/^@/, "").trim().toLowerCase();
        if (!cleanEmail || !cleanUsername || !password || String(password).length < 4) {
          return sendJson(res, 400, {
            error: "Valid email, username, and password (4+ chars) required",
          });
        }
        const existing = await prisma.user.findFirst({
          where: { OR: [{ email: cleanEmail }, { username: cleanUsername }] },
        });
        if (existing) {
          return sendJson(res, 409, { error: "Email or username already exists" });
        }
        const passwordHash = await bcrypt.hash(String(password), 10);
        const allowedRole = role === "BRAND" ? "BRAND" : "CLIPPER";
        const user = await prisma.user.create({
          data: {
            email: cleanEmail,
            username: cleanUsername,
            passwordHash,
            role: allowedRole,
          },
        });
        return sendJson(res, 201, { ok: true, userId: user.id, role: user.role });
      }

      if (action === "switch_role") {
        const user = await prisma.user.findFirst({ where: { role: body.role } });
        if (!user) return sendJson(res, 404, { error: "Role user not found" });
        return sendJson(res, 200, { ok: true, userId: user.id, role: user.role });
      }

      return sendJson(res, 400, { error: "Unknown auth action" });
    }

    // Bootstrap
    if (pathname === "/api/bootstrap" && method === "GET") {
      const user = await getRequestUser(req);
      const settings = await prisma.appSettings.findUnique({ where: { id: 1 } });
      const campaigns = await prisma.campaign.findMany({
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: {
          creator: { select: { id: true, username: true } },
          _count: { select: { submissions: true } },
        },
      });

      if (!user) {
        return sendJson(res, 200, {
          user: null,
          settings,
          campaigns,
          bookmarks: [],
          submissions: [],
          payouts: [],
          notifications: [],
          messages: [],
          adminSubmissions: [],
          adminPayouts: [],
        });
      }

      const [bookmarks, submissions, payouts, notifications, messages] =
        await Promise.all([
          prisma.campaignBookmark.findMany({
            where: { userId: user.id },
            select: { campaignId: true },
          }),
          prisma.submission.findMany({
            where: { userId: user.id },
            include: {
              campaign: {
                select: {
                  id: true,
                  title: true,
                  category: true,
                  cpmRate: true,
                  cpmUnit: true,
                  thumbnailUrl: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
          }),
          prisma.payoutRequest.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
          }),
          prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
          }),
          prisma.message.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
          }),
        ]);

      let adminSubmissions = [];
      let adminPayouts = [];
      let adminAccounts = [];
      if (user.role === "ADMIN" || user.role === "BRAND") {
        adminSubmissions = await prisma.submission.findMany({
          where: user.role === "ADMIN" ? {} : { campaign: { creatorId: user.id } },
          include: {
            user: { select: { id: true, username: true, email: true } },
            campaign: {
              select: {
                id: true,
                title: true,
                cpmRate: true,
                cpmUnit: true,
                maxPerPost: true,
                remainingBudget: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        });
      }
      if (user.role === "ADMIN") {
        adminPayouts = await prisma.payoutRequest.findMany({
          include: { user: { select: { id: true, username: true, email: true } } },
          orderBy: { createdAt: "desc" },
        });
        adminAccounts = await prisma.connectedAccount.findMany({
          include: { user: { select: { id: true, username: true, email: true } } },
          orderBy: { id: "desc" },
        });
      }

      const safeUser = {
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

      return sendJson(res, 200, {
        user: safeUser,
        settings,
        campaigns,
        bookmarks: bookmarks.map((b) => b.campaignId),
        submissions,
        payouts,
        notifications,
        messages,
        adminSubmissions,
        adminPayouts,
        adminAccounts,
      });
    }

    // Authenticated endpoints
    const user = await getRequestUser(req);
    if (!user) return sendJson(res, 401, { error: "Unauthorized" });

    // Bookmarks
    if (pathname === "/api/bookmarks" && method === "POST") {
      const { campaignId } = await readBody(req);
      const existing = await prisma.campaignBookmark.findUnique({
        where: { userId_campaignId: { userId: user.id, campaignId } },
      });
      if (existing) {
        await prisma.campaignBookmark.delete({ where: { id: existing.id } });
        return sendJson(res, 200, { bookmarked: false });
      }
      await prisma.campaignBookmark.create({
        data: { userId: user.id, campaignId },
      });
      return sendJson(res, 200, { bookmarked: true });
    }

    // Campaigns
    if (pathname === "/api/campaigns" && method === "POST") {
      if (user.role !== "ADMIN" && user.role !== "BRAND") {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const b = await readBody(req);
      const thumb = b.thumbnailUrl?.trim() || defaultThumb(b.title || "CLIP", b.category || "Clipping");
      const campaign = await prisma.campaign.create({
        data: {
          title: String(b.title).trim(),
          category: b.category,
          niche: b.niche || "Streamers / Creators",
          platforms: JSON.stringify(
            Array.isArray(b.platforms) && b.platforms.length > 0
              ? b.platforms
              : ["tiktok", "instagram", "youtube"]
          ),
          thumbnailUrl: thumb,
          bannerUrl: b.bannerUrl?.trim() || thumb,
          sourceAssetUrl: b.sourceAssetUrl?.trim() || "",
          cpmRate: Number(b.cpmRate),
          cpmUnit: b.cpmUnit === "1k" ? "1k" : "1M",
          totalBudget: Number(b.totalBudget),
          remainingBudget: Number(b.totalBudget),
          maxPerPost: Number(b.maxPerPost) || 200,
          maxPerAccount: Number(b.maxPerAccount) || 1000,
          minViewsToPay: Number(b.minViewsToPay) || 1000,
          audienceReq: b.audienceReq || "Global",
          requirementsDo: JSON.stringify(Array.isArray(b.requirementsDo) ? b.requirementsDo : []),
          requirementsDont: JSON.stringify(Array.isArray(b.requirementsDont) ? b.requirementsDont : []),
          rules: JSON.stringify(Array.isArray(b.rules) ? b.rules : []),
          discordUrl: b.discordUrl?.trim() || "",
          isFeatured: Boolean(b.isFeatured),
          isRestricted: Boolean(b.isRestricted),
          status: "ACTIVE",
          creatorId: user.id,
        },
      });
      return sendJson(res, 201, { campaign });
    }

    if (pathname === "/api/campaigns" && method === "PATCH") {
      if (user.role !== "ADMIN" && user.role !== "BRAND") {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const b = await readBody(req);
      const data = {};
      if (b.title !== undefined) data.title = String(b.title).trim();
      if (b.category !== undefined) data.category = b.category;
      if (b.niche !== undefined) data.niche = b.niche;
      if (b.platforms !== undefined) {
        data.platforms = JSON.stringify(
          Array.isArray(b.platforms) ? b.platforms : ["tiktok", "instagram", "youtube"]
        );
      }
      if (b.cpmRate !== undefined) data.cpmRate = Number(b.cpmRate);
      if (b.cpmUnit !== undefined) data.cpmUnit = b.cpmUnit === "1k" ? "1k" : "1M";
      if (b.totalBudget !== undefined) data.totalBudget = Number(b.totalBudget);
      if (b.remainingBudget !== undefined) data.remainingBudget = Number(b.remainingBudget);
      if (b.maxPerPost !== undefined) data.maxPerPost = Number(b.maxPerPost);
      if (b.maxPerAccount !== undefined) data.maxPerAccount = Number(b.maxPerAccount);
      if (b.minViewsToPay !== undefined) data.minViewsToPay = Number(b.minViewsToPay);
      if (b.audienceReq !== undefined) data.audienceReq = b.audienceReq;
      if (b.requirementsDo !== undefined) data.requirementsDo = JSON.stringify(b.requirementsDo);
      if (b.requirementsDont !== undefined) data.requirementsDont = JSON.stringify(b.requirementsDont);
      if (b.rules !== undefined) data.rules = JSON.stringify(b.rules);
      if (b.sourceAssetUrl !== undefined) data.sourceAssetUrl = String(b.sourceAssetUrl).trim();
      if (b.discordUrl !== undefined) data.discordUrl = String(b.discordUrl).trim();
      if (b.status !== undefined) data.status = b.status;
      if (b.isFeatured !== undefined) data.isFeatured = Boolean(b.isFeatured);
      const updated = await prisma.campaign.update({ where: { id: b.id }, data });
      return sendJson(res, 200, { campaign: updated });
    }

    if (pathname === "/api/campaigns" && method === "DELETE") {
      if (user.role !== "ADMIN" && user.role !== "BRAND") {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const id = urlObj.searchParams.get("id");
      if (!id) return sendJson(res, 400, { error: "ID required" });
      await prisma.campaign.delete({ where: { id } });
      return sendJson(res, 200, { ok: true });
    }

    // Submissions
    if (pathname === "/api/submissions" && method === "POST") {
      const { campaignId, platform, accountHandle, clipUrl } = await readBody(req);
      const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
      if (!campaign || campaign.status !== "ACTIVE") {
        return sendJson(res, 400, { error: "Campaign is not active" });
      }
      const hasLinked = user.connectedAccounts.some(
        (a) => a.connected && a.platform.toLowerCase() === String(platform).toLowerCase()
      );
      if (!hasLinked) {
        return sendJson(res, 400, {
          error: `Please connect your ${platform} account in Profile before submitting.`,
        });
      }
      const submission = await prisma.submission.create({
        data: {
          campaignId,
          userId: user.id,
          platform,
          accountHandle: accountHandle || `@${user.username}`,
          clipUrl: String(clipUrl).trim(),
          status: "PENDING",
        },
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { totalPosts: { increment: 1 } },
      });
      return sendJson(res, 201, { submission });
    }

    if (pathname === "/api/submissions" && method === "PATCH") {
      if (user.role !== "ADMIN" && user.role !== "BRAND") {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const { id, status, manualViews, earnedAmount } = await readBody(req);
      const sub = await prisma.submission.findUnique({
        where: { id },
        include: { campaign: true },
      });
      if (!sub) return sendJson(res, 404, { error: "Not found" });

      const views =
        manualViews !== undefined ? Math.max(0, Number(manualViews)) : sub.manualViews;
      let payout = sub.earnedAmount;
      if (earnedAmount !== undefined && earnedAmount !== null && earnedAmount !== "") {
        payout = Math.max(0, Number(earnedAmount));
      } else if (manualViews !== undefined) {
        const denom = sub.campaign.cpmUnit === "1k" ? 1000 : 1_000_000;
        const raw = (views / denom) * sub.campaign.cpmRate;
        payout = Math.min(sub.campaign.maxPerPost, Math.round(raw * 100) / 100);
      }

      const newStatus = status || sub.status;
      const prevPaid = sub.status === "APPROVED" ? sub.earnedAmount : 0;
      const nextPaid = newStatus === "APPROVED" ? payout : 0;
      const delta = Math.round((nextPaid - prevPaid) * 100) / 100;
      const viewsDelta = views - sub.manualViews;

      const updated = await prisma.$transaction(async (tx) => {
        const uSub = await tx.submission.update({
          where: { id },
          data: { status: newStatus, manualViews: views, earnedAmount: payout },
        });
        if (delta !== 0 || viewsDelta !== 0) {
          await tx.user.update({
            where: { id: sub.userId },
            data: {
              balance: { increment: delta },
              lifetimeEarnings: { increment: delta },
              totalViews: { increment: viewsDelta },
            },
          });
        }
        if (delta !== 0) {
          await tx.campaign.update({
            where: { id: sub.campaignId },
            data: { remainingBudget: { decrement: delta } },
          });
        }
        return uSub;
      });
      return sendJson(res, 200, { submission: updated });
    }

    // Payouts
    if (pathname === "/api/payouts" && method === "POST") {
      const { amount, method: payMethod, destination } = await readBody(req);
      const numAmount = Number(amount);
      const settings = await prisma.appSettings.findUnique({ where: { id: 1 } });
      const minThreshold = settings?.minPayoutThreshold ?? 50;
      if (numAmount < minThreshold) {
        return sendJson(res, 400, { error: `Minimum withdrawal is $${minThreshold}` });
      }
      if (user.balance < numAmount) {
        return sendJson(res, 400, { error: "Insufficient available balance" });
      }
      const payout = await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: user.id },
          data: { balance: { decrement: numAmount } },
        });
        return tx.payoutRequest.create({
          data: {
            userId: user.id,
            amount: numAmount,
            method: payMethod,
            destination: String(destination).trim(),
            status: "PENDING",
          },
        });
      });
      return sendJson(res, 201, { payout });
    }

    if (pathname === "/api/payouts" && method === "PATCH") {
      if (user.role !== "ADMIN") return sendJson(res, 403, { error: "Admin only" });
      const { id, status } = await readBody(req);
      const existing = await prisma.payoutRequest.findUnique({ where: { id } });
      if (!existing || existing.status !== "PENDING") {
        return sendJson(res, 400, { error: "Invalid payout" });
      }
      const updated = await prisma.$transaction(async (tx) => {
        const p = await tx.payoutRequest.update({
          where: { id },
          data: { status, paidAt: status === "PAID" ? new Date() : null },
        });
        if (status === "REJECTED") {
          await tx.user.update({
            where: { id: existing.userId },
            data: { balance: { increment: existing.amount } },
          });
        }
        return p;
      });
      return sendJson(res, 200, { payout: updated });
    }

    // Connected accounts
    if (pathname === "/api/accounts" && method === "POST") {
      const { platform, handle, followers, metaCode } = await readBody(req);
      const cleanHandle = String(handle).trim().startsWith("@")
        ? String(handle).trim()
        : `@${String(handle).trim()}`;
      const codeStr = String(metaCode || "").trim();
      const account = await prisma.connectedAccount.create({
        data: {
          userId: user.id,
          platform,
          handle: cleanHandle,
          followers: Number(followers) || 0,
          connected: false,
          metaCode: codeStr,
          statusNote: "Waiting for admin link",
          redirectUrl: "",
        },
      });
      return sendJson(res, 201, { account });
    }

    if (pathname === "/api/accounts" && method === "PATCH") {
      const { id, connected, statusNote, redirectUrl } = await readBody(req);
      if (!id) return sendJson(res, 400, { error: "ID required" });
      const existing = await prisma.connectedAccount.findUnique({ where: { id } });
      if (!existing) return sendJson(res, 404, { error: "Account not found" });

      // Users can mark their own account connected after login; Admin can set redirectUrl or disconnect/reconnect anyone
      if (user.role !== "ADMIN" && existing.userId !== user.id) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const nextConnected =
        user.role === "ADMIN"
          ? connected !== undefined
            ? Boolean(connected)
            : existing.connected
          : true;
      const nextRedirectUrl =
        user.role === "ADMIN" && redirectUrl !== undefined
          ? String(redirectUrl).trim()
          : existing.redirectUrl;
      const nextNote =
        user.role === "ADMIN"
          ? statusNote !== undefined
            ? String(statusNote).trim()
            : nextRedirectUrl && !nextConnected
              ? "Link ready"
              : existing.statusNote
          : "";

      const updated = await prisma.connectedAccount.update({
        where: { id },
        data: {
          connected: nextConnected,
          redirectUrl: nextRedirectUrl,
          statusNote: nextConnected ? "" : nextNote || "Reconnection required by admin.",
        },
      });

      if (user.role === "ADMIN" && connected === false && !nextConnected && !nextRedirectUrl) {
        await prisma.notification.create({
          data: {
            userId: existing.userId,
            title: `${existing.platform} account disconnected`,
            body: updated.statusNote,
            type: "SYSTEM",
            isRead: false,
          },
        });
      }

      return sendJson(res, 200, { account: updated });
    }

    if (pathname === "/api/accounts" && method === "DELETE") {
      const id = urlObj.searchParams.get("id");
      if (id) {
        if (user.role === "ADMIN") {
          await prisma.connectedAccount.deleteMany({ where: { id } });
        } else {
          await prisma.connectedAccount.deleteMany({ where: { id, userId: user.id } });
        }
      }
      return sendJson(res, 200, { ok: true });
    }

    // Notifications
    if (pathname === "/api/notifications" && method === "PATCH") {
      const { id, markAll } = await readBody(req);
      if (markAll) {
        await prisma.notification.updateMany({
          where: { userId: user.id, isRead: false },
          data: { isRead: true },
        });
      } else if (id) {
        await prisma.notification.updateMany({
          where: { id, userId: user.id },
          data: { isRead: true },
        });
      }
      return sendJson(res, 200, { ok: true });
    }

    // Settings
    if (pathname === "/api/settings" && method === "PATCH") {
      if (user.role !== "ADMIN") return sendJson(res, 403, { error: "Admin only" });
      const b = await readBody(req);
      const settings = await prisma.appSettings.upsert({
        where: { id: 1 },
        update: {
          ...(b.appName !== undefined ? { appName: b.appName } : {}),
          ...(b.currencySymbol !== undefined ? { currencySymbol: b.currencySymbol } : {}),
          ...(b.minPayoutThreshold !== undefined
            ? { minPayoutThreshold: Number(b.minPayoutThreshold) }
            : {}),
          ...(b.heroBannerText !== undefined ? { heroBannerText: b.heroBannerText } : {}),
          ...(b.generalRulesText !== undefined
            ? { generalRulesText: b.generalRulesText }
            : {}),
        },
        create: {
          id: 1,
          appName: b.appName || "Clipster",
          currencySymbol: b.currencySymbol || "$",
          minPayoutThreshold: Number(b.minPayoutThreshold) || 50,
          heroBannerText: b.heroBannerText || "",
          generalRulesText: b.generalRulesText || "",
        },
      });
      return sendJson(res, 200, { settings });
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    console.error("API error:", err);
    return sendJson(res, 500, { error: "Internal server error" });
  }
}

function serveStatic(req, res, urlObj) {
  let reqPath = urlObj.pathname === "/" ? "/index.html" : urlObj.pathname;
  let filePath = path.join(OUT_DIR, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(OUT_DIR, "index.html");
  }
  const ext = path.extname(filePath);
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (urlObj.pathname.startsWith("/api/")) {
    return handleApi(req, res, urlObj);
  }
  return serveStatic(req, res, urlObj);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Clipster server running on http://localhost:${PORT}`);
});
