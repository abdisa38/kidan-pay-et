import {
  catalog,
  tables as initialTables,
  categories as initialCategories,
  type Category,
  type Item,
  type Tier,
} from "./catalog";
export type Role = "customer" | "owner" | "waiter" | "cashier";
export type Status = "Paid" | "Preparing" | "Ready" | "Served";
export type Line = { id: string; qty: number; en: string; am: string; price: number };
export type Order = {
  id: string;
  bono: string;
  table: string;
  lines: Line[];
  tier: Tier;
  note: string;
  time: number;
  status: Status;
  method: "Cash" | "StarPay";
  mine: boolean;
};
export type Snapshot = {
  items: Item[];
  categories: Category[];
  tables: string[];
  orders: Order[];
  user: null | { name: string; role: Role };
  favorites: string[];
};
export type Checkout = {
  table: string;
  note: string;
  method: Order["method"];
  phone: string;
  tier: Tier;
  lines: { id: string; qty: number }[];
  key: string;
};
export type Payment = { id: string; status: "pending" | "paid" | "failed" | "expired" };
export type Credentials = { name?: string; phone: string; password: string };
export const total = (o: Order) => o.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
const base = (
  import.meta as ImportMeta & { env: Record<string, string> }
).env?.VITE_API_URL?.replace(/\/$/, "");
export const demo = !base;
async function request<T>(path: string, data?: unknown): Promise<T> {
  const res = await fetch(`${base}/${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    method: data ? "POST" : "GET",
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok)
    throw new Error(
      `Request failed (${res.status}). Check your connection or contact the cashier.`,
    );
  return res.json();
}
export const empty: Snapshot = {
  items: [],
  orders: [],
  user: null,
  favorites: [],
  tables: [],
  categories: [],
};
export function orderLines(items: Item[], { lines, tier }: Checkout) {
  return lines.map(({ id, qty }) => {
    const item = items.find((i) => i.id === id);
    if (!item?.available || item[tier] === null)
      throw new Error("Menu changed. Please review your cart.");
    return { id, qty, en: item.en, am: item.am, price: item[tier] };
  });
}
function demoService() {
  let items = catalog,
    tables = initialTables,
    categories = initialCategories,
    user: Snapshot["user"] = null,
    favorites: string[] = [];
  let nextCategory = categories.length + 1;
  function ownerOnly() {
    if (user?.role !== "owner") throw new Error("Only the owner can make this change.");
  }
  const customers: Credentials[] = [];
  const pending = new Map<string, Checkout>();
  let serial = 1040;
  const orders: Order[] = [];
  function issue(c: Checkout, mine: boolean, status: Status = "Paid", age = 0) {
    if (!tables.includes(c.table)) throw new Error("Choose an available table.");
    const lines = orderLines(items, c);
    const id = String(++serial);
    let bono: string;
    do {
      bono = String(Math.floor(1000 + Math.random() * 9000));
    } while (orders.some((o) => o.status !== "Served" && o.bono === bono));
    orders.unshift({
      id,
      lines,
      mine,
      status,
      table: c.table,
      tier: c.tier,
      method: c.method,
      note: c.note,
      bono,
      time: Date.now() - age * 60000,
    });
  }
  const examples: [Status, string, string, number][] = [
    ["Served", "01", "rice", 42],
    ["Served", "03", "firfir", 32],
    ["Ready", "05", "special", 16],
    ["Preparing", "02", "pasta", 10],
    ["Paid", "05", "shiro", 3],
  ];
  for (const [status, table, id, age] of examples)
    issue(
      {
        lines: [
          { id, qty: 1 },
          { id: "tea", qty: 1 },
        ],
        note: "",
        table,
        method: age % 3 ? "StarPay" : "Cash",
        phone: "",
        tier: "staff",
        key: "",
      },
      false,
      status,
      age,
    );
  return {
    async snapshot(): Promise<Snapshot> {
      return {
        items,
        categories,
        tables,
        user,
        favorites,
        orders: orders.filter((o) => o.mine || (user && user.role !== "customer")),
      };
    },
    async preview(role: Role) {
      user = { name: role === "customer" ? "Guest" : role[0].toUpperCase() + role.slice(1), role };
    },
    async auth(mode: "login" | "register", data: Credentials) {
      const account = customers.find((c) => c.phone === data.phone);
      if (mode === "register") {
        if (account) throw new Error("Number already registered. Please sign in.");
        customers.push(data);
      } else if (!account || account.password !== data.password)
        throw new Error("Register a demo account first, or check your number and password.");
      user = { name: data.name || account?.name || "Customer", role: "customer" };
    },
    async logout() {
      user = null;
    },
    async favorite(id: string) {
      favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    },
    async save(item: Item) {
      ownerOnly();
      if (!categories.some((c) => c.id === item.category)) throw new Error("Select a category.");
      items = items.some((i) => i.id === item.id)
        ? items.map((i) => (i.id === item.id ? item : i))
        : [item, ...items];
    },
    async deleteItem(id: string) {
      ownerOnly();
      items = items.filter((i) => i.id !== id);
      favorites = favorites.filter((f) => f !== id);
    },
    async saveCategory(category: Category) {
      ownerOnly();
      if (
        categories.some(
          (c) =>
            c.id !== category.id &&
            (c.en.toLowerCase() === category.en.toLowerCase() || c.am === category.am),
        )
      )
        throw new Error("This category already exists.");
      categories = category.id
        ? categories.map((c) => (c.id === category.id ? category : c))
        : [...categories, { ...category, id: nextCategory++ }];
    },
    async deleteCategory(id: number) {
      ownerOnly();
      if (items.some((i) => i.category === id) || categories.length === 1)
        throw new Error("Keep one category and move its dishes before deleting.");
      categories = categories.filter((c) => c.id !== id);
    },
    async changeTable(previous: string | null, number: string | null) {
      ownerOnly();
      if (previous && orders.some((o) => o.table === previous && o.status !== "Served"))
        throw new Error("Finish open orders first.");
      if (number && (!/^(0[1-9]|[1-9][0-9]{0,2})$/.test(number) || tables.includes(number)))
        throw new Error("Choose an unused table number from 1 to 999.");
      const next = tables.filter((n) => n !== previous);
      if (number) next.push(number);
      if (!next.length) throw new Error("Keep at least one table.");
      tables = next.sort((a, b) => Number(a) - Number(b));
    },
    async updateTicket(id: string, table: string, note: string) {
      const index = orders.findIndex((o) => o.id === id && o.status !== "Served");
      if (index < 0 || !tables.includes(table) || !["cashier", "owner"].includes(user?.role || ""))
        throw new Error("This ticket cannot be changed.");
      orders[index] = { ...orders[index], table, note };
    },
    async checkout(c: Checkout): Promise<Payment> {
      if (c.method === "Cash") {
        issue(c, false);
        return { id: c.key, status: "paid" };
      }
      pending.set(c.key, { ...c, phone: "" });
      return { id: c.key, status: "pending" };
    },
    async payment(id: string, approve?: boolean): Promise<Payment> {
      const c = pending.get(id);
      if (!c || approve === undefined) return { id, status: "pending" };
      if (approve) issue(c, user?.role !== "cashier");
      pending.delete(id);
      return { id, status: approve ? "paid" : "failed" };
    },
    async advance(id: string, status: Status, bono?: string) {
      const index = orders.findIndex((o) => o.id === id),
        order = orders[index];
      const next = { Paid: "Preparing", Preparing: "Ready", Ready: "Served", Served: null };
      if (next[order.status] !== status) throw new Error("This ticket has already been processed.");
      if (status === "Served" && bono !== order.bono)
        throw new Error("Incorrect bono. Check the customer’s ticket.");
      orders[index] = { ...order, status };
    },
  };
}
// Demo only: real payment approval must come exclusively from the server.
export const api: ReturnType<typeof demoService> = demo
  ? demoService()
  : {
      snapshot: () => request("session"),
      preview: async () => {
        throw new Error("Preview disabled");
      },
      auth: (mode, data) => request(`auth/${mode}`, data),
      logout: () => request("auth/logout", {}),
      favorite: (id) => request("favorites", { id }),
      save: (item) => request("menu", item),
      deleteItem: (id) => request("menu/delete", { id }),
      saveCategory: (category) => request("categories", category),
      deleteCategory: (id) => request("categories/delete", { id }),
      changeTable: (previous, number) => request("tables", { previous, number }),
      updateTicket: (id, table, note) =>
        request(`orders/${encodeURIComponent(id)}/details`, { table, note }),
      checkout: (data) => request("checkout", data),
      payment: (id) => request(`payments/${encodeURIComponent(id)}`),
      advance: (id, status, bono) =>
        request(`orders/${encodeURIComponent(id)}/status`, { status, bono }),
    };
