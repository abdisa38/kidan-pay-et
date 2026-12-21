import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { requireRole } from "../middleware/auth.js";
import { MenuItem } from "../models/MenuItem.js";
import { Table } from "../models/Table.js";
import { Order, type IOrderLine, type OrderStatus } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { AuditLog } from "../models/AuditLog.js";
import { nextSequence } from "../models/Counter.js";
import { normalizePhone } from "../seed.js";

const router = Router();

const checkoutSchema = z.object({
  table: z.string().trim().min(1).max(10),
  note: z.string().trim().max(180).optional().default(""),
  method: z.enum(["Cash", "StarPay"]),
  phone: z.string().trim().max(20).optional().default(""),
  tier: z.enum(["staff", "student"]),
  lines: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        qty: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "Your cart is empty."),
  key: z.string().trim().min(8).max(80),
});

async function generateUniqueBono(): Promise<string> {
  const activeBonos = new Set(
    (await Order.find({ status: { $ne: "Served" } }).select("bono").lean()).map((o) => o.bono),
  );
  for (let i = 0; i < 30; i++) {
    const candidate = String(crypto.randomInt(1000, 10000));
    if (!activeBonos.has(candidate)) return candidate;
  }
  return String(crypto.randomInt(1000, 10000));
}

async function createOrderFromPayment(payment: InstanceType<typeof Payment>) {
  if (payment.orderNumber) return payment.orderNumber;

  const seq = await nextSequence("orderNumber", 1041);
  const orderNumber = String(seq);
  const bono = await generateUniqueBono();

  await Order.create({
    orderNumber,
    bono,
    table: payment.table,
    lines: payment.lines,
    tier: payment.tier,
    note: payment.note,
    time: Date.now(),
    status: "Paid",
    method: payment.method,
    ownerSessionId: payment.ownerSessionId,
    userId: payment.userId,
    paymentId: String(payment._id),
  });

  payment.orderNumber = orderNumber;
  await payment.save();
  return orderNumber;
}

router.post("/checkout", async (req, res, next) => {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid checkout details." });
      return;
    }

    const data = parsed.data;
    const role = req.authUser?.role || "customer";

    if (data.method === "Cash" && role !== "cashier" && role !== "owner") {
      res.status(403).json({ error: "Only the cashier can confirm cash orders." });
      return;
    }

    if (data.method === "StarPay" && !/^(0|\+251)[79][0-9]{8}$/.test(data.phone)) {
      res.status(400).json({ error: "Enter a valid Ethiopian mobile number for StarPay." });
      return;
    }

    // Idempotency check
    const existingPayment = await Payment.findOne({ paymentKey: data.key });
    if (existingPayment) {
      res.json({ id: existingPayment.paymentKey, status: existingPayment.status });
      return;
    }

    const tableExists = await Table.exists({ number: data.table });
    if (!tableExists) {
      res.status(400).json({ error: "Choose an available table." });
      return;
    }

    // Recompute all prices strictly from the database
    const itemIds = data.lines.map((l) => l.id);
    const dbItems = await MenuItem.find({ id: { $in: itemIds } }).lean();
    const itemMap = new Map(dbItems.map((i) => [i.id, i]));

    const orderLines: IOrderLine[] = [];
    let amount = 0;

    for (const line of data.lines) {
      const item = itemMap.get(line.id);
      const unitPrice = item?.[data.tier];
      if (!item || !item.available || unitPrice === null || unitPrice === undefined) {
        res.status(409).json({ error: "Menu changed. Please review your cart." });
        return;
      }
      orderLines.push({
        id: item.id,
        qty: line.qty,
        en: item.en,
        am: item.am,
        price: unitPrice,
      });
      amount += line.qty * unitPrice;
    }

    const payment = await Payment.create({
      paymentKey: data.key,
      status: data.method === "Cash" ? "paid" : "pending",
      method: data.method,
      amount,
      phone: data.phone ? normalizePhone(data.phone) : "",
      table: data.table,
      tier: data.tier,
      lines: orderLines,
      note: data.note,
      ownerSessionId: req.guestSessionId,
      userId: req.authUser?.id || null,
    });

    if (data.method === "Cash") {
      const orderNumber = await createOrderFromPayment(payment);
      await AuditLog.create({
        action: "order.cash_checkout",
        actorId: req.authUser?.id || req.guestSessionId,
        actorRole: role,
        targetId: orderNumber,
        details: { table: data.table, amount, tier: data.tier },
        ip: req.ip || "",
      });
    } else {
      await AuditLog.create({
        action: "payment.starpay_initiated",
        actorId: req.authUser?.id || req.guestSessionId,
        actorRole: role,
        targetId: payment.paymentKey,
        details: { table: data.table, amount, phone: payment.phone },
        ip: req.ip || "",
      });
    }

    res.json({ id: payment.paymentKey, status: payment.status });
  } catch (err) {
    next(err);
  }
});

router.get("/payments/:id", async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ paymentKey: req.params.id });
    if (!payment) {
      res.status(404).json({ error: "Payment not found." });
      return;
    }

    const role = req.authUser?.role || "customer";
    const isAuthorized =
      role === "cashier" ||
      role === "owner" ||
      (req.authUser && payment.userId === req.authUser.id) ||
      payment.ownerSessionId === req.guestSessionId;

    if (!isAuthorized) {
      res.status(403).json({ error: "Not authorized to view this payment." });
      return;
    }

    res.json({ id: payment.paymentKey, status: payment.status });
  } catch (err) {
    next(err);
  }
});

// Cashier/Owner can confirm or decline a pending StarPay payment after verifying on the StarPay terminal
router.post("/payments/:id/confirm", requireRole("cashier", "owner"), async (req, res, next) => {
  try {
    const approve = Boolean(req.body?.approve);
    const payment = await Payment.findOne({ paymentKey: req.params.id });
    if (!payment) {
      res.status(404).json({ error: "Payment not found." });
      return;
    }
    if (payment.status !== "pending") {
      res.json({ id: payment.paymentKey, status: payment.status });
      return;
    }

    payment.status = approve ? "paid" : "failed";
    await payment.save();

    if (approve) {
      await createOrderFromPayment(payment);
    }

    await AuditLog.create({
      action: approve ? "payment.starpay_confirmed" : "payment.starpay_declined",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: payment.paymentKey,
      details: { amount: payment.amount, orderNumber: payment.orderNumber },
      ip: req.ip || "",
    });

    res.json({ id: payment.paymentKey, status: payment.status });
  } catch (err) {
    next(err);
  }
});

const detailsSchema = z.object({
  table: z.string().trim().min(1).max(10),
  note: z.string().trim().max(180).optional().default(""),
});

router.post("/orders/:id/details", requireRole("cashier", "owner"), async (req, res, next) => {
  try {
    const parsed = detailsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid table or note." });
      return;
    }

    const tableExists = await Table.exists({ number: parsed.data.table });
    if (!tableExists) {
      res.status(400).json({ error: "Table does not exist." });
      return;
    }

    const order = await Order.findOneAndUpdate(
      { orderNumber: req.params.id, status: { $ne: "Served" } },
      { table: parsed.data.table, note: parsed.data.note },
      { new: true },
    );

    if (!order) {
      res.status(400).json({ error: "This ticket cannot be changed." });
      return;
    }

    await AuditLog.create({
      action: "order.details_updated",
      actorId: req.authUser!.id,
      actorRole: req.authUser!.role,
      targetId: order.orderNumber,
      details: { table: parsed.data.table, note: parsed.data.note },
      ip: req.ip || "",
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const statusSchema = z.object({
  status: z.enum(["Preparing", "Ready", "Served"]),
  bono: z.string().trim().max(10).optional(),
});

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  Paid: "Preparing",
  Preparing: "Ready",
  Ready: "Served",
  Served: null,
};

router.post(
  "/orders/:id/status",
  requireRole("cashier", "waiter", "owner"),
  async (req, res, next) => {
    try {
      const parsed = statusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid status transition." });
        return;
      }

      const { status, bono } = parsed.data;
      const role = req.authUser!.role;

      if ((status === "Preparing" || status === "Ready") && role !== "cashier" && role !== "owner") {
        res.status(403).json({ error: "Only the cashier can advance kitchen preparation." });
        return;
      }

      if (status === "Served" && role !== "waiter" && role !== "owner") {
        res.status(403).json({ error: "Only the waiter can confirm served orders." });
        return;
      }

      const order = await Order.findOne({ orderNumber: String(req.params.id) });
      if (!order) {
        res.status(404).json({ error: "Order not found." });
        return;
      }

      if (NEXT_STATUS[order.status] !== status) {
        res.status(409).json({ error: "This ticket has already been processed." });
        return;
      }

      if (status === "Served") {
        if (order.bonoAttempts >= 10) {
          res.status(429).json({ error: "Too many failed bono attempts. Contact the owner." });
          return;
        }
        if (!bono || bono !== order.bono) {
          await Order.updateOne({ _id: order._id }, { $inc: { bonoAttempts: 1 } });
          await AuditLog.create({
            action: "order.bono_failed",
            actorId: req.authUser!.id,
            actorRole: role,
            targetId: order.orderNumber,
            details: {},
            ip: req.ip || "",
          });
          res.status(400).json({ error: "Incorrect bono. Check the customer’s ticket." });
          return;
        }
      }

      const updated = await Order.findOneAndUpdate(
        { _id: order._id, status: order.status },
        { status },
        { new: true },
      );

      if (!updated) {
        res.status(409).json({ error: "This ticket has already been processed." });
        return;
      }

      await AuditLog.create({
        action: "order.status_changed",
        actorId: req.authUser!.id,
        actorRole: role,
        targetId: order.orderNumber,
        details: { from: order.status, to: status },
        ip: req.ip || "",
      });

      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
