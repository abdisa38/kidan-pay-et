import bcrypt from "bcryptjs";
import { Category } from "./models/Category.js";
import { MenuItem } from "./models/MenuItem.js";
import { Table } from "./models/Table.js";
import { User, type UserRole } from "./models/User.js";
import { Counter } from "./models/Counter.js";
import { initialCategories, initialMenuItems, initialTables } from "./seedData.js";

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\s+/g, "");
  if (digits.startsWith("+251")) return "0" + digits.slice(4);
  return digits;
}

export async function ensureSeeded() {
  const [catCount, itemCount, tableCount, ownerCount] = await Promise.all([
    Category.countDocuments(),
    MenuItem.countDocuments(),
    Table.countDocuments(),
    User.countDocuments({ role: "owner" }),
  ]);

  if (catCount === 0) {
    await Category.insertMany(initialCategories);
    await Counter.findByIdAndUpdate(
      "categoryId",
      { $setOnInsert: { seq: initialCategories.length } },
      { upsert: true },
    );
  }

  if (itemCount === 0) {
    await MenuItem.insertMany(initialMenuItems);
  }

  if (tableCount === 0) {
    await Table.insertMany(initialTables.map((number) => ({ number })));
  }

  if (ownerCount === 0) {
    const staffConfigs: { name: string; phone: string; password: string; role: UserRole }[] = [
      {
        name: process.env.OWNER_NAME || "Restaurant Owner",
        phone: normalizePhone(process.env.OWNER_PHONE || "0911000001"),
        password: process.env.OWNER_PASSWORD || "ChangeMeOwner!2026",
        role: "owner",
      },
      {
        name: process.env.CASHIER_NAME || "Main Cashier",
        phone: normalizePhone(process.env.CASHIER_PHONE || "0911000002"),
        password: process.env.CASHIER_PASSWORD || "ChangeMeCashier!2026",
        role: "cashier",
      },
      {
        name: process.env.WAITER_NAME || "Floor Waiter",
        phone: normalizePhone(process.env.WAITER_PHONE || "0911000003"),
        password: process.env.WAITER_PASSWORD || "ChangeMeWaiter!2026",
        role: "waiter",
      },
    ];

    for (const s of staffConfigs) {
      const existing = await User.findOne({ phone: s.phone });
      if (!existing) {
        const passwordHash = await bcrypt.hash(s.password, 12);
        await User.create({
          name: s.name,
          phone: s.phone,
          passwordHash,
          role: s.role,
          favorites: [],
        });
      }
    }
  }
}
