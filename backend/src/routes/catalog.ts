import { Router } from "express";
import { z } from "zod";
import { requireRole } from "../middleware/auth.js";
import { savePhotoIfDataUrl } from "../middleware/media.js";
import { Category } from "../models/Category.js";
import { MenuItem } from "../models/MenuItem.js";
import { Table } from "../models/Table.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { GuestSession } from "../models/GuestSession.js";
import { AuditLog } from "../models/AuditLog.js";
import { nextSequence } from "../models/Counter.js";

const router = Router();

const itemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  en: z.string().trim().min(1).max(100),
  am: z.string().trim().min(1).max(100),
  category: z.number().int().positive(),
  staff: z.number().min(0).max(50000).nullable(),
  student: z.number().min(0).max(50000).nullable(),
  photo: z.string().min(1),
  description: z.string().max(400).optional().default(""),
  available: z.boolean(),
  popular: z.boolean(),
});

router.post("/menu", requireRole("owner"), async (req, res, next) => {
  try {
    const parsed = itemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid menu item." });
      return;
    }

    const data = parsed.data;
    if (data.staff === null && data.student === null) {
      res.status(400).json({ error: "Set at least one price (staff or student)." });
      return;
    }

    const categoryExists = await Category.exists({ id: data.category });
    if (!categoryExists) {
      res.status(400).json({ error: "Select a valid category." });
      return;
    }

    const photo = savePhotoIfDataUrl(data.photo, data.id);

    await MenuItem.findOneAndUpdate(
      { id: data.id },
      { ...data, photo },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await AuditLog.create({
      action: "menu.save",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: data.id,
      details: { en: data.en, staff: data.staff, student: data.student, available: data.available },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const idSchema = z.object({ id: z.string().trim().min(1).max(60) });

router.post("/menu/delete", requireRole("owner"), async (req, res, next) => {
  try {
    const parsed = idSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid dish ID." });
      return;
    }

    const { id } = parsed.data;
    await MenuItem.deleteOne({ id });
    await Promise.all([
      User.updateMany({ favorites: id }, { $pull: { favorites: id } }),
      GuestSession.updateMany({ favorites: id }, { $pull: { favorites: id } }),
    ]);

    await AuditLog.create({
      action: "menu.delete",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: id,
      details: {},
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const categorySchema = z.object({
  id: z.number().int().min(0),
  en: z.string().trim().min(1).max(60),
  am: z.string().trim().min(1).max(60),
  drink: z.boolean(),
});

router.post("/categories", requireRole("owner"), async (req, res, next) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category." });
      return;
    }

    const { id, en, am, drink } = parsed.data;
    const duplicate = await Category.findOne({
      id: { $ne: id },
      $or: [{ en: new RegExp(`^${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }, { am }],
    }).lean();

    if (duplicate) {
      res.status(409).json({ error: "This category already exists." });
      return;
    }

    const targetId = id > 0 ? id : await nextSequence("categoryId", 1);
    await Category.findOneAndUpdate(
      { id: targetId },
      { id: targetId, en, am, drink },
      { upsert: true, new: true },
    );

    await AuditLog.create({
      action: "category.save",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: String(targetId),
      details: { en, am, drink },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const categoryDeleteSchema = z.object({ id: z.number().int().positive() });

router.post("/categories/delete", requireRole("owner"), async (req, res, next) => {
  try {
    const parsed = categoryDeleteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }

    const { id } = parsed.data;
    const [hasItems, totalCategories] = await Promise.all([
      MenuItem.exists({ category: id }),
      Category.countDocuments(),
    ]);

    if (hasItems || totalCategories <= 1) {
      res.status(400).json({ error: "Keep one category and move its dishes before deleting." });
      return;
    }

    await Category.deleteOne({ id });

    await AuditLog.create({
      action: "category.delete",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: String(id),
      details: {},
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const tableSchema = z.object({
  previous: z.string().nullable(),
  number: z.string().nullable(),
});

router.post("/tables", requireRole("owner"), async (req, res, next) => {
  try {
    const parsed = tableSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid table request." });
      return;
    }

    const { previous, number } = parsed.data;

    if (previous) {
      const hasOpen = await Order.exists({ table: previous, status: { $ne: "Served" } });
      if (hasOpen) {
        res.status(400).json({ error: "Finish open orders first." });
        return;
      }
    }

    if (number !== null) {
      if (!/^(0[1-9]|[1-9][0-9]{0,2})$/.test(number)) {
        res.status(400).json({ error: "Choose a table number from 1 to 999 (01–09 for single digits)." });
        return;
      }
      const exists = await Table.exists({ number });
      if (exists && number !== previous) {
        res.status(409).json({ error: "Table number already exists." });
        return;
      }
    }

    const totalTables = await Table.countDocuments();
    if (previous && number === null && totalTables <= 1) {
      res.status(400).json({ error: "Keep at least one table." });
      return;
    }

    if (previous && number) {
      await Table.findOneAndUpdate({ number: previous }, { number }, { upsert: true });
    } else if (previous && number === null) {
      await Table.deleteOne({ number: previous });
    } else if (!previous && number) {
      await Table.create({ number });
    }

    await AuditLog.create({
      action: "table.change",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: number || previous || "",
      details: { previous, number },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
