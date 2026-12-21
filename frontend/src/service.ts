import { type Category, type Item, type Tier } from "./catalog";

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

const base =
  (import.meta as ImportMeta & { env: Record<string, string> }).env?.VITE_API_URL?.replace(
    /\/$/,
    "",
  ) || "/api";

export const demo = false;

async function request<T>(path: string, data?: unknown): Promise<T> {
  const res = await fetch(`${base}/${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    method: data !== undefined ? "POST" : "GET",
    body: data !== undefined ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    let serverError = "";
    try {
      const payload = (await res.json()) as { error?: string };
      if (payload?.error) serverError = payload.error;
    } catch {
      // Non-JSON error response; fall back to status message.
    }
    throw new Error(
      serverError ||
        `Request failed (${res.status}). Check your connection or contact the cashier.`,
    );
  }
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

export const api = {
  snapshot: () => request<Snapshot>("session"),
  preview: async (_role: Role) => {
    throw new Error("Preview mode is disabled.");
  },
  auth: (mode: "login" | "register", data: Credentials) =>
    request<void>(`auth/${mode}`, data),
  logout: () => request<void>("auth/logout", {}),
  favorite: (id: string) => request<void>("favorites", { id }),
  save: (item: Item) => request<void>("menu", item),
  deleteItem: (id: string) => request<void>("menu/delete", { id }),
  saveCategory: (category: Category) => request<void>("categories", category),
  deleteCategory: (id: number) => request<void>("categories/delete", { id }),
  changeTable: (previous: string | null, number: string | null) =>
    request<void>("tables", { previous, number }),
  updateTicket: (id: string, table: string, note: string) =>
    request<void>(`orders/${encodeURIComponent(id)}/details`, { table, note }),
  checkout: (data: Checkout) => request<Payment>("checkout", data),
  payment: (id: string, _approve?: boolean) =>
    request<Payment>(`payments/${encodeURIComponent(id)}`),
  advance: (id: string, status: Status, bono?: string) =>
    request<void>(`orders/${encodeURIComponent(id)}/status`, { status, bono }),
};
