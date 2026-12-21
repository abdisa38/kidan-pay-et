import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

export function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export function savePhotoIfDataUrl(photo: string, itemId: string): string {
  if (!photo.startsWith("data:image/")) {
    return photo;
  }

  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(photo);
  if (!match) {
    throw new Error("Invalid image format. Use JPEG, PNG, or WebP.");
  }

  const mime = match[1];
  const base64 = match[2];
  const buffer = Buffer.from(base64, "base64");

  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image must be smaller than 2 MB.");
  }

  ensureUploadsDir();
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "dish";
  const ext = MIME_TO_EXT[mime];
  const filename = `${safeId}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const targetPath = path.join(UPLOADS_DIR, filename);

  fs.writeFileSync(targetPath, buffer);
  return `/media/${filename}`;
}
