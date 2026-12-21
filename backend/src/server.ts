import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { ensureSeeded } from "./seed.js";
import { attachSession } from "./middleware/auth.js";
import { ensureUploadsDir, UPLOADS_DIR } from "./middleware/media.js";
import authRoutes from "./routes/auth.js";
import sessionRoutes from "./routes/session.js";
import catalogRoutes from "./routes/catalog.js";
import orderRoutes from "./routes/orders.js";

const PORT = parseInt(process.env.PORT || "5000", 10);
const MONGODB_URI = process.env.MONGODB_URI;
const FRONTEND_URLS = (process.env.FRONTEND_URL || "http://localhost:8443")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is required in backend/.env");
}

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) {
        callback(null, true);
        return;
      }
      
      // Check if origin is in allowed list
      if (FRONTEND_URLS.includes(origin)) {
        callback(null, true);
        return;
      }
      
      // For debugging: log rejected origins
      console.log(`CORS blocked origin: ${origin}`);
      console.log(`Allowed origins: ${FRONTEND_URLS.join(", ")}`);
      
      callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "4mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again later." },
});

const checkoutLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many checkout requests. Please wait a moment." },
});

ensureUploadsDir();
app.use(
  "/media",
  express.static(UPLOADS_DIR, {
    fallthrough: false,
    setHeaders(res) {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api", attachSession);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/checkout", checkoutLimiter);
app.use("/api", sessionRoutes);
app.use("/api", catalogRoutes);
app.use("/api", orderRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : "Internal server error.";
  const status = (err as { status?: number })?.status || 500;
  if (process.env.NODE_ENV !== "production") {
    console.error("[API Error]", err);
  }
  res.status(status).json({ error: status === 500 ? "Something went wrong. Please try again." : message });
});

async function start() {
  await mongoose.connect(MONGODB_URI!);
  await ensureSeeded();
  console.log("Connected to MongoDB and verified seed data.");

  app.listen(PORT, () => {
    console.log(`MWU BCE backend listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start backend:", err);
  process.exit(1);
});
