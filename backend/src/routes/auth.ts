import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import { GuestSession } from "../models/GuestSession.js";
import { AuditLog } from "../models/AuditLog.js";
import { AUTH_COOKIE, cookieOptions, signAuthToken } from "../middleware/auth.js";
import { normalizePhone } from "../seed.js";

const router = Router();

const phoneSchema = z
  .string()
  .trim()
  .regex(/^(0|\+251)[79][0-9]{8}$/, "Enter a valid Ethiopian phone number (09... or 07...).");

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(60),
  phone: phoneSchema,
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "Password is required.").max(128),
});

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid signup details." });
      return;
    }

    const phone = normalizePhone(parsed.data.phone);
    const existing = await User.findOne({ phone }).lean();
    if (existing) {
      res.status(409).json({ error: "Number already registered. Please sign in." });
      return;
    }

    const guest = await GuestSession.findOne({ sessionId: req.guestSessionId }).lean();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const user = await User.create({
      name: parsed.data.name,
      phone,
      passwordHash,
      role: "customer",
      favorites: guest?.favorites || [],
    });

    const token = signAuthToken({ id: String(user._id), name: user.name, role: user.role });
    res.cookie(AUTH_COOKIE, token, cookieOptions(7 * 24 * 60 * 60 * 1000));

    await AuditLog.create({
      action: "auth.register",
      actorId: String(user._id),
      actorRole: user.role,
      targetId: String(user._id),
      details: { phone },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid credentials." });
      return;
    }

    const phone = normalizePhone(parsed.data.phone);
    const user = await User.findOne({ phone });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      res.status(401).json({ error: "Invalid phone number or password." });
      return;
    }

    const token = signAuthToken({ id: String(user._id), name: user.name, role: user.role });
    res.cookie(AUTH_COOKIE, token, cookieOptions(7 * 24 * 60 * 60 * 1000));

    await AuditLog.create({
      action: "auth.login",
      actorId: String(user._id),
      actorRole: user.role,
      targetId: String(user._id),
      details: { phone },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions(0));
  res.json({ ok: true });
});

export default router;
