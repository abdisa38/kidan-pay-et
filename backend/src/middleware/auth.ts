import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User, type UserRole } from "../models/User.js";

export const AUTH_COOKIE = "mwu_token";
export const GUEST_COOKIE = "mwu_guest";

export type AuthUser = {
  id: string;
  name: string;
  role: UserRole;
};

declare global {
  namespace Express {
    interface Request {
      authUser: AuthUser | null;
      guestSessionId: string;
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
  return secret;
}

export function cookieOptions(maxAgeMs: number) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    maxAge: maxAgeMs,
    path: "/",
  };
}

export function signAuthToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, name: user.name, role: user.role }, getJwtSecret(), {
    expiresIn: "7d",
  });
}

export async function attachSession(req: Request, res: Response, next: NextFunction) {
  try {
    let guestId = typeof req.cookies?.[GUEST_COOKIE] === "string" ? req.cookies[GUEST_COOKIE] : "";
    if (!guestId || !/^[a-f0-9-]{16,64}$/i.test(guestId)) {
      guestId = crypto.randomUUID();
      res.cookie(GUEST_COOKIE, guestId, cookieOptions(30 * 24 * 60 * 60 * 1000));
    }
    req.guestSessionId = guestId;

    req.authUser = null;
    const token = typeof req.cookies?.[AUTH_COOKIE] === "string" ? req.cookies[AUTH_COOKIE] : "";
    if (token) {
      try {
        const decoded = jwt.verify(token, getJwtSecret()) as {
          sub?: string;
          name?: string;
          role?: UserRole;
        };
        if (decoded.sub) {
          const dbUser = await User.findById(decoded.sub).select("name role").lean();
          if (dbUser) {
            req.authUser = {
              id: String(dbUser._id),
              name: dbUser.name,
              role: dbUser.role,
            };
          } else {
            res.clearCookie(AUTH_COOKIE, cookieOptions(0));
          }
        }
      } catch {
        res.clearCookie(AUTH_COOKIE, cookieOptions(0));
      }
    }

    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      res.status(401).json({ error: "Please sign in to continue." });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: "You do not have permission for this action." });
      return;
    }
    next();
  };
}
