import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import net from "net";
import { createServer as createViteServer } from "vite";
import { getAdminAuth } from "./src/lib/firebase-admin";

const PRODUCT_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const MAX_UPLOAD_IMAGES = 8;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per image

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripControlChars(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function isSafeImageRef(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("..")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function isSafeExternalLink(value: unknown): boolean {
  if (typeof value !== "string" || !value.trim()) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("..")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Verifies decoded image binary magic bytes to block non-image files and SVG/HTML scripts.
 */
function hasValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === "image/gif") {
    const header = buf.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }
  if (mimeType === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

/**
 * Checks whether an IPv4/IPv6 hostname belongs to private, loopback, or link-local ranges (SSRF protection).
 */
function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    lower === "localhost" ||
    lower.endsWith(".localhost") ||
    lower.endsWith(".local") ||
    lower === "metadata.google.internal" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "::"
  ) {
    return true;
  }

  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split(".").map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  } else if (ipVersion === 6) {
    if (lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80")) {
      return true;
    }
    if (lower.startsWith("::ffff:")) {
      const mapped = lower.slice(7);
      return isPrivateOrLoopbackHost(mapped);
    }
  }
  return false;
}

function validateWebhookUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:") {
    throw new Error("Webhook URL must use HTTPS");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Webhook URL must not embed credentials");
  }
  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    throw new Error("Webhook URL host is not permitted");
  }
  return parsed;
}

/**
 * Simple in-memory sliding-window rate limiter for API routes.
 */
function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  // Periodically prune stale buckets to prevent unbounded memory growth
  const cleanup = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const recent = timestamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) hits.delete(key);
      else hits.set(key, recent);
    }
  }, windowMs);
  cleanup.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      res.setHeader("Retry-After", Math.ceil(windowMs / 1000).toString());
      return res.status(429).json({
        success: false,
        status: 429,
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}

/**
 * Same-origin guard for mutating API routes when an Origin header is present.
 */
function verifySameOrigin(req: Request, res: Response, next: NextFunction) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (!origin) {
    return next();
  }

  try {
    const originUrl = new URL(origin);
    const forwardedHost = (req.headers["x-forwarded-host"] as string | undefined)?.split(",")[0]?.trim();
    const hostHeader = forwardedHost || req.headers.host || "";
    const expectedHosts = new Set<string>(["localhost:3000", "127.0.0.1:3000", "favwish.store", "www.favwish.store"]);
    if (hostHeader) expectedHosts.add(hostHeader);

    if (process.env.APP_URL) {
      try {
        expectedHosts.add(new URL(process.env.APP_URL).host);
      } catch {
        // Ignore malformed APP_URL
      }
    }

    const isAllowed =
      expectedHosts.has(originUrl.host) ||
      originUrl.hostname.endsWith(".run.app") ||
      originUrl.hostname === "localhost" ||
      originUrl.hostname === "127.0.0.1";

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        status: 403,
        error: "Cross-origin request blocked.",
      });
    }
  } catch {
    return res.status(403).json({
      success: false,
      status: 403,
      error: "Invalid request origin.",
    });
  }

  return next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // Baseline security headers (preserving preview iframe compatibility)
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  const generalApiLimiter = createRateLimiter(120, 60_000);
  const mutationApiLimiter = createRateLimiter(20, 60_000);

  app.use("/api", generalApiLimiter, verifySameOrigin);

  // Health route
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Upload product images endpoint with strict path confinement & magic-byte validation
  app.post("/api/upload-product-images", mutationApiLimiter, (req, res) => {
    try {
      const rawProductId = req.body?.productId;
      const images = req.body?.images;

      if (typeof rawProductId !== "string" || !PRODUCT_ID_REGEX.test(rawProductId)) {
        return res.status(400).json({ error: "Invalid productId format" });
      }
      if (!Array.isArray(images) || images.length === 0 || images.length > MAX_UPLOAD_IMAGES) {
        return res.status(400).json({ error: `Provide between 1 and ${MAX_UPLOAD_IMAGES} images` });
      }

      const productId = rawProductId;
      const publicDir = path.resolve(process.cwd(), "public");
      const distDir = path.resolve(process.cwd(), "dist");
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      const savedUrls: string[] = [];

      for (let index = 0; index < images.length; index++) {
        const img = images[index] as { dataUrl?: unknown };
        if (!img || typeof img.dataUrl !== "string") continue;

        const matches = img.dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
        if (!matches) {
          return res.status(400).json({ error: "Invalid image data URI format" });
        }

        const mimeType = matches[1].toLowerCase();
        const ext = ALLOWED_MIME_TO_EXT[mimeType];
        if (!ext) {
          return res.status(400).json({ error: "Unsupported image format. Use JPEG, PNG, WebP, or GIF." });
        }

        const buffer = Buffer.from(matches[2], "base64");
        if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
          return res.status(400).json({ error: "Each image must be under 5 MB" });
        }

        if (!hasValidImageMagicBytes(buffer, mimeType)) {
          return res.status(400).json({ error: "Image file signature does not match declared MIME type" });
        }

        const filename = `${productId}_real_img_${index + 1}${ext}`;
        const targetPath = path.resolve(publicDir, filename);
        if (!targetPath.startsWith(publicDir + path.sep)) {
          return res.status(400).json({ error: "Invalid file path" });
        }

        fs.writeFileSync(targetPath, buffer);

        if (fs.existsSync(distDir)) {
          const distTargetPath = path.resolve(distDir, filename);
          if (distTargetPath.startsWith(distDir + path.sep)) {
            fs.writeFileSync(distTargetPath, buffer);
          }
        }

        savedUrls.push(`/${filename}`);
      }

      if (savedUrls.length === 0) {
        return res.status(400).json({ error: "No valid images were provided" });
      }

      const productsFilePath = path.resolve(process.cwd(), "src", "data", "products.ts");
      if (fs.existsSync(productsFilePath)) {
        let content = fs.readFileSync(productsFilePath, "utf-8");
        const safeIdPattern = escapeRegex(productId);
        const productRegex = new RegExp(
          `("id":\\s*"${safeIdPattern}"[\\s\\S]*?"image":\\s*")[^"]*("[\\s\\S]*?"images":\\s*\\[)[^\\]]*(\\])`
        );
        if (productRegex.test(content)) {
          const serializedArray = savedUrls.map((u) => JSON.stringify(u)).join(",\n      ");
          content = content.replace(
            productRegex,
            `$1${savedUrls[0]}$2\n      ${serializedArray}\n    $3`
          );
          fs.writeFileSync(productsFilePath, content, "utf-8");
        }

        triggerN8nProductWebhook({
          id: productId,
          image: savedUrls[0],
          images: savedUrls,
          event: "product_images_updated",
        }).catch((e) => console.warn("[n8n Image Sync Notice]:", e?.message || "Sync skipped"));
      }

      return res.json({ success: true, savedUrls });
    } catch (err: any) {
      console.error("Upload error:", err?.message || err);
      return res.status(500).json({ error: "Failed to upload images" });
    }
  });

  // Google Chat API Route (stubbed)
  app.post("/api/chat/send", async (_req, res) => {
    res.json({ message: "Chat API integration ready" });
  });

  // Helper to dispatch product data to n8n Webhook with SSRF protection & timeout
  async function triggerN8nProductWebhook(product: Record<string, unknown>, customAuth?: string) {
    const rawWebhookUrl =
      process.env.N8N_WEBHOOK_URL || "https://favwish.app.n8n.cloud/webhook/favwish-products";

    let validatedUrl: URL;
    try {
      validatedUrl = validateWebhookUrl(rawWebhookUrl);
    } catch (urlErr: any) {
      return {
        success: false,
        status: 400,
        data: { message: urlErr.message || "Invalid webhook URL configuration" },
      };
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const basicAuthEnv = process.env.N8N_BASIC_AUTH;
    const user = process.env.N8N_USER || process.env.N8N_USERNAME || "";
    const pass = process.env.N8N_PASSWORD || process.env.N8N_PASS || "";
    const token =
      customAuth || process.env.GITHUB_TOKEN || process.env.N8N_TOKEN || process.env.WEBHOOK_SECRET || "";

    if (basicAuthEnv) {
      headers["Authorization"] = `Basic ${Buffer.from(basicAuthEnv).toString("base64")}`;
    } else if (user && pass) {
      headers["Authorization"] = `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;
    } else if (customAuth && customAuth.includes(":")) {
      headers["Authorization"] = `Basic ${Buffer.from(customAuth).toString("base64")}`;
    } else if (token) {
      if (token.startsWith("Basic ") || token.startsWith("Bearer ")) {
        headers["Authorization"] = token;
      } else {
        const authUser = user || "admin";
        headers["Authorization"] = `Basic ${Buffer.from(`${authUser}:${token}`).toString("base64")}`;
      }
    }

    try {
      console.log(`[n8n Webhook Automation] Dispatching product "${String(product.id || "item")}"`);
      const response = await fetch(validatedUrl.toString(), {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          ...product,
          source: "FavWish",
          submittedAt: new Date().toISOString(),
        }),
      });

      const text = await response.text();
      let responseData: any;
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = { message: stripControlChars(text, 300) };
      }

      return {
        success: response.ok,
        status: response.status,
        data: responseData,
      };
    } catch (err: any) {
      console.error("[n8n Webhook Error]:", err?.message || "Dispatch failed");
      return {
        success: false,
        status: 502,
        data: { message: "Webhook service is temporarily unreachable" },
      };
    }
  }

  // Automatic endpoint for adding products & syncing to n8n webhook
  app.post("/api/add-product", mutationApiLimiter, async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({ success: false, status: 400, data: { message: "Invalid request payload" } });
      }

      // Optional Firebase ID token verification when Authorization: Bearer is passed
      let verifiedUid: string | undefined;
      const bearerHeader = req.headers.authorization;
      if (typeof bearerHeader === "string" && bearerHeader.startsWith("Bearer ")) {
        const idToken = bearerHeader.slice(7).trim();
        if (idToken) {
          try {
            const decoded = await getAdminAuth()?.verifyIdToken(idToken);
            verifiedUid = decoded?.uid;
          } catch {
            return res.status(401).json({
              success: false,
              status: 401,
              data: { message: "Invalid or expired authentication token" },
            });
          }
        }
      }

      const rawId = stripControlChars(body.id, 64);
      const safeId = rawId && PRODUCT_ID_REGEX.test(rawId) ? rawId : `product-user-${Date.now()}`;
      const safeName = stripControlChars(body.name, 160);
      if (!safeName) {
        return res.status(400).json({
          success: false,
          status: 400,
          data: { message: "Product title is required" },
        });
      }

      const numPrice = Number(body.price);
      if (!Number.isFinite(numPrice) || numPrice < 0 || numPrice > 1_000_000) {
        return res.status(400).json({
          success: false,
          status: 400,
          data: { message: "Product price must be between 0 and 1,000,000" },
        });
      }

      const rawOrig = Number(body.originalPrice);
      const numOriginalPrice =
        Number.isFinite(rawOrig) && rawOrig >= numPrice && rawOrig <= 1_000_000
          ? rawOrig
          : numPrice;

      const discount =
        numOriginalPrice > numPrice
          ? Math.round(((numOriginalPrice - numPrice) / numOriginalPrice) * 100)
          : 0;

      const defaultImage = "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800";
      const safeImage = isSafeImageRef(body.image) ? body.image.trim() : defaultImage;
      const rawImages = Array.isArray(body.images) ? body.images : [];
      const safeImages = Array.from(
        new Set([safeImage, ...rawImages.filter(isSafeImageRef).map((u: string) => u.trim())])
      ).slice(0, MAX_UPLOAD_IMAGES);

      const safeProductLink = isSafeExternalLink(body.productLink)
        ? String(body.productLink).trim()
        : undefined;

      const rawSlotId = stripControlChars(body.slotId, 32);
      const safeSlotId = rawSlotId && PRODUCT_ID_REGEX.test(rawSlotId) ? rawSlotId : undefined;

      const engravingAvailable = Boolean(body.engravingAvailable);
      const safeSizes = Array.isArray(body.sizes)
        ? body.sizes
            .map((s: unknown) => stripControlChars(s, 40))
            .filter((s: string) => s.length > 0)
            .slice(0, 8)
        : [];
      const sizeAvailable = Boolean(body.sizeAvailable) && safeSizes.length > 0;

      const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
      const safeColors = Array.isArray(body.colors)
        ? body.colors
            .map((c: unknown) => {
              if (!c || typeof c !== "object") return null;
              const obj = c as { name?: unknown; hex?: unknown };
              const cname = stripControlChars(obj.name, 40);
              const chex = typeof obj.hex === "string" && HEX_COLOR_REGEX.test(obj.hex.trim()) ? obj.hex.trim() : "";
              return cname && chex ? { name: cname, hex: chex } : null;
            })
            .filter((c: { name: string; hex: string } | null): c is { name: string; hex: string } => Boolean(c))
            .slice(0, 8)
        : [];
      const colorAvailable = Boolean(body.colorAvailable) && safeColors.length > 0;

      const sanitizedProduct = {
        id: safeId,
        name: safeName,
        category: stripControlChars(body.category, 64) || "Personalized Gifts",
        occasion: stripControlChars(body.occasion, 64) || "Valentine's Day",
        price: numPrice,
        originalPrice: numOriginalPrice,
        discount,
        description: stripControlChars(body.description, 1200) || safeName,
        image: safeImages[0],
        images: safeImages,
        ...(safeProductLink ? { productLink: safeProductLink } : {}),
        ...(safeSlotId ? { slotId: safeSlotId } : {}),
        ...(engravingAvailable ? { engravingAvailable: true } : {}),
        ...(sizeAvailable ? { sizeAvailable: true, sizes: safeSizes } : {}),
        ...(colorAvailable ? { colorAvailable: true, colors: safeColors } : {}),
        rating: 5,
        reviewsCount: 1,
        availability: stripControlChars(body.availability, 32) || "In Stock",
        ...(verifiedUid ? { submittedByUid: verifiedUid } : {}),
      };

      const rawCustomAuth = req.headers["x-auth-token"];
      const customAuth =
        typeof rawCustomAuth === "string" && rawCustomAuth.length <= 512
          ? rawCustomAuth
          : undefined;

      // 1. Dispatch to n8n Webhook
      const webhookResult = await triggerN8nProductWebhook(sanitizedProduct, customAuth);

      // 2. Persist new product into src/data/products.ts
      try {
        const productsFilePath = path.resolve(process.cwd(), "src", "data", "products.ts");
        if (fs.existsSync(productsFilePath)) {
          let content = fs.readFileSync(productsFilePath, "utf-8");
          if (!content.includes(`"id": "${safeId}"`)) {
            const insertMarker = "export const MOCK_PRODUCTS: Product[] = [";
            const idx = content.indexOf(insertMarker);
            if (idx !== -1) {
              const completeProduct = {
                id: sanitizedProduct.id,
                name: sanitizedProduct.name,
                category: sanitizedProduct.category,
                occasion: sanitizedProduct.occasion,
                price: sanitizedProduct.price,
                originalPrice: sanitizedProduct.originalPrice,
                discount: sanitizedProduct.discount,
                description: sanitizedProduct.description,
                image: sanitizedProduct.image,
                images: sanitizedProduct.images,
                ...(safeProductLink ? { productLink: safeProductLink } : {}),
                ...(safeSlotId ? { slotId: safeSlotId } : {}),
                ...(engravingAvailable ? { engravingAvailable: true } : {}),
                ...(sizeAvailable ? { sizeAvailable: true, sizes: safeSizes } : {}),
                ...(colorAvailable ? { colorAvailable: true, colors: safeColors } : {}),
                rating: sanitizedProduct.rating,
                reviewsCount: sanitizedProduct.reviewsCount,
                availability: sanitizedProduct.availability,
              };
              const jsonFormatted = JSON.stringify(completeProduct, null, 2)
                .split("\n")
                .map((line) => `  ${line}`)
                .join("\n");
              const replacement = `${insertMarker}\n${jsonFormatted},`;
              content = content.replace(insertMarker, replacement);
              fs.writeFileSync(productsFilePath, content, "utf-8");
            }
          }
        }
      } catch (fileErr: any) {
        console.warn("[File Persist Notice]:", fileErr?.message || "Skipped");
      }

      return res.status(webhookResult.status || 200).json(webhookResult);
    } catch (err: any) {
      console.error("[Add Product Route Error]:", err?.message || err);
      return res.status(500).json({
        success: false,
        status: 500,
        data: { message: "Failed to process product addition" },
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
