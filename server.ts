import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Upload product images endpoint
  app.post("/api/upload-product-images", (req, res) => {
    try {
      const { productId, images } = req.body;
      if (!productId || !Array.isArray(images) || images.length === 0) {
        return res.status(400).json({ error: "productId and images array are required" });
      }

      const publicDir = path.join(process.cwd(), "public");
      const distDir = path.join(process.cwd(), "dist");
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      const savedUrls: string[] = [];

      images.forEach((img: { dataUrl: string; name?: string }, index: number) => {
        if (!img.dataUrl) return;
        const matches = img.dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        let ext = ".jpg";
        let base64Data = img.dataUrl;

        if (matches && matches.length === 3) {
          const mimeType = matches[1];
          base64Data = matches[2];
          if (mimeType.includes("png")) ext = ".png";
          else if (mimeType.includes("webp")) ext = ".webp";
          else if (mimeType.includes("gif")) ext = ".gif";
        }

        const filename = `${productId}_real_img_${index + 1}${ext}`;
        const targetPath = path.join(publicDir, filename);
        const buffer = Buffer.from(base64Data, "base64");
        fs.writeFileSync(targetPath, buffer);

        if (fs.existsSync(distDir)) {
          fs.writeFileSync(path.join(distDir, filename), buffer);
        }

        savedUrls.push(`/${filename}`);
      });

      // Update products.ts if exists
      const productsFilePath = path.join(process.cwd(), "src", "data", "products.ts");
      if (fs.existsSync(productsFilePath) && savedUrls.length > 0) {
        let content = fs.readFileSync(productsFilePath, "utf-8");
        // Update the specific product's images and image field
        const productRegex = new RegExp(`(\"id\":\\s*\"${productId}\"[\\s\\S]*?\"image\":\\s*\")[^\"]*(\"[\\s\\S]*?\"images\":\\s*\\[)[^\\]]*(\\])`);
        if (productRegex.test(content)) {
          const newImagesArray = JSON.stringify(savedUrls, null, 6).replace(/\n\s*\]/, "\n    ]");
          content = content.replace(productRegex, `$1${savedUrls[0]}$2\n      ${savedUrls.map(u => `\"${u}\"`).join(",\n      ")}\n    $3`);
          fs.writeFileSync(productsFilePath, content, "utf-8");
        }

        // Trigger n8n webhook automation with updated product images in background
        triggerN8nProductWebhook({
          id: productId,
          image: savedUrls[0],
          images: savedUrls,
          event: "product_images_updated"
        }).catch(e => console.warn("[n8n Image Sync Notice]:", e));
      }

      return res.json({ success: true, savedUrls });
    } catch (err: any) {
      console.error("Upload error:", err);
      return res.status(500).json({ error: err.message || "Failed to upload images" });
    }
  });

  // Google Chat API Route (stubbed)
  app.post("/api/chat/send", async (req, res) => {
    // Implement OAuth and API call logic here
    res.json({ message: "Chat API integration ready" });
  });

  // Helper to dispatch product data to n8n Webhook
  async function triggerN8nProductWebhook(product: any, customAuth?: string) {
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || "https://favwish.app.n8n.cloud/webhook/favwish-products";
    
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Support Basic Auth, Bearer Auth, or Token Auth
    const basicAuthEnv = process.env.N8N_BASIC_AUTH; // "username:password"
    const user = process.env.N8N_USER || process.env.N8N_USERNAME || "";
    const pass = process.env.N8N_PASSWORD || process.env.N8N_PASS || "";
    const token = customAuth || process.env.GITHUB_TOKEN || process.env.N8N_TOKEN || process.env.WEBHOOK_SECRET || "";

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
        // Many n8n Basic Auth configurations use username + token/password
        const authUser = user || "admin";
        headers["Authorization"] = `Basic ${Buffer.from(`${authUser}:${token}`).toString("base64")}`;
        headers["X-GitHub-Token"] = token;
      }
    }

    try {
      console.log(`[n8n Webhook Automation] Sending product "${product.name || product.id}" to ${n8nWebhookUrl}`);
      const response = await fetch(n8nWebhookUrl, {
        method: "POST",
        headers,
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
        responseData = { message: text };
      }

      return {
        success: response.ok,
        status: response.status,
        data: responseData,
      };
    } catch (err: any) {
      console.error("[n8n Webhook Error]:", err);
      return {
        success: false,
        status: 500,
        error: err.message || "Failed to trigger n8n webhook",
      };
    }
  }

  // Automatic endpoint for adding products & syncing to n8n webhook
  app.post("/api/add-product", async (req, res) => {
    try {
      const payload = { ...req.body };
      const customAuth = (req.headers['x-auth-token'] as string) || payload.authToken;

      delete payload.authToken;
      delete payload.customWebhookUrl;

      // 1. Dispatch to n8n Webhook automatically
      const webhookResult = await triggerN8nProductWebhook(payload, customAuth);

      // 2. Persist new product into src/data/products.ts if it has an id & name
      if (payload.id && payload.name) {
        try {
          const productsFilePath = path.join(process.cwd(), "src", "data", "products.ts");
          if (fs.existsSync(productsFilePath)) {
            let content = fs.readFileSync(productsFilePath, "utf-8");
            if (!content.includes(`"id": "${payload.id}"`)) {
              const insertMarker = "export const MOCK_PRODUCTS: Product[] = [";
              const idx = content.indexOf(insertMarker);
              if (idx !== -1) {
                const completeProduct = {
                  id: payload.id,
                  name: payload.name,
                  category: payload.category || "Home Decor",
                  price: Number(payload.price) || 0,
                  originalPrice: Number(payload.originalPrice) || Number(payload.price) || 0,
                  discount: Number(payload.discount) || 0,
                  description: payload.description || payload.name,
                  image: payload.image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800",
                  images: Array.isArray(payload.images) && payload.images.length > 0 ? payload.images : [payload.image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800"],
                  rating: Number(payload.rating) || 5,
                  reviewsCount: Number(payload.reviewsCount) || 1,
                  availability: payload.availability || "In Stock"
                };
                const jsonFormatted = JSON.stringify(completeProduct, null, 2)
                  .split("\n")
                  .map(line => `  ${line}`)
                  .join("\n");
                const replacement = `${insertMarker}\n${jsonFormatted},`;
                content = content.replace(insertMarker, replacement);
                fs.writeFileSync(productsFilePath, content, "utf-8");
              }
            }
          }
        } catch (fileErr) {
          console.warn("[File Persist Notice]:", fileErr);
        }
      }

      return res.status(webhookResult.status || 200).json(webhookResult);
    } catch (err: any) {
      console.error("[Add Product Route Error]:", err);
      return res.status(500).json({ error: err.message || "Failed to process product addition" });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
