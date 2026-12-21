import { Router } from "express";
import { z } from "zod";
import { Category } from "../models/Category.js";
import { MenuItem } from "../models/MenuItem.js";
import { Table } from "../models/Table.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { GuestSession } from "../models/GuestSession.js";

const router = Router();

router.get("/session", async (req, res, next) => {
  try {
    const [rawItems, rawCategories, rawTables] = await Promise.all([
      MenuItem.find().sort({ category: 1, createdAt: 1 }).lean(),
      Category.find().sort({ id: 1 }).lean(),
      Table.find().lean(),
    ]);

    const items = rawItems.map((i) => ({
      id: i.id,
      en: i.en,
      am: i.am,
      category: i.category,
      staff: i.staff,
      student: i.student,
      photo: i.photo,
      description: i.description,
      available: i.available,
      popular: i.popular,
    }));

    const categories = rawCategories.map((c) => ({
      id: c.id,
      en: c.en,
      am: c.am,
      drink: c.drink,
    }));

    const tables = rawTables
      .map((t) => t.number)
      .sort((a, b) => Number(a) - Number(b));

    let favorites: string[] = [];
    if (req.authUser) {
      const userDoc = await User.findById(req.authUser.id).select("favorites").lean();
      favorites = userDoc?.favorites || [];
    } else {
      const guestDoc = await GuestSession.findOne({ sessionId: req.guestSessionId })
        .select("favorites")
        .lean();
      favorites = guestDoc?.favorites || [];
    }

    const role = req.authUser?.role || "customer";
    const isStaff = role !== "customer";

    const orderQuery = isStaff
      ? {}
      : req.authUser
        ? { $or: [{ userId: req.authUser.id }, { ownerSessionId: req.guestSessionId }] }
        : { ownerSessionId: req.guestSessionId };

    const rawOrders = await Order.find(orderQuery).sort({ time: -1 }).limit(300).lean();

    const orders = rawOrders.map((o) => {
      const mine = Boolean(
        (req.authUser && o.userId === req.authUser.id) ||
          o.ownerSessionId === req.guestSessionId,
      );
      return {
        id: o.orderNumber,
        // Never expose the customer's verification bono to waiters.
        bono: role === "waiter" ? "" : o.bono,
        table: o.table,
        lines: o.lines,
        tier: o.tier,
        note: o.note,
        time: o.time,
        status: o.status,
        method: o.method,
        mine,
      };
    });

    res.json({
      items,
      categories,
      tables,
      orders,
      user: req.authUser ? { name: req.authUser.name, role: req.authUser.role } : null,
      favorites,
    });
  } catch (err) {
    next(err);
  }
});

const favoriteSchema = z.object({
  id: z.string().trim().min(1).max(60),
});

router.post("/favorites", async (req, res, next) => {
  try {
    const parsed = favoriteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid item ID." });
      return;
    }

    const { id } = parsed.data;
    const itemExists = await MenuItem.exists({ id });
    if (!itemExists) {
      res.status(404).json({ error: "Dish not found." });
      return;
    }

    if (req.authUser) {
      const user = await User.findById(req.authUser.id);
      if (!user) {
        res.status(401).json({ error: "Session expired." });
        return;
      }
      user.favorites = user.favorites.includes(id)
        ? user.favorites.filter((x) => x !== id)
        : [...user.favorites, id];
      await user.save();
    } else {
      let guest = await GuestSession.findOne({ sessionId: req.guestSessionId });
      if (!guest) {
        guest = new GuestSession({ sessionId: req.guestSessionId, favorites: [] });
      }
      guest.favorites = guest.favorites.includes(id)
        ? guest.favorites.filter((x) => x !== id)
        : [...guest.favorites, id];
      guest.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await guest.save();
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
