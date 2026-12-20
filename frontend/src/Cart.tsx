import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, ShoppingBag, Smartphone, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { Modal, TableSelector } from "./Layout";
import { Quantity } from "./Menu";
import { image } from "./catalog";
import { phonePattern } from "./Account";
import { api, demo, type Payment } from "./service";
import { useStore } from "./state";
export default function Cart() {
  const {
      tier,
      table,
      open,
      bag,
      setBag,
      lines,
      change,
      amount,
      items,
      categories,
      name,
      t,
      cashier,
      run,
      busy,
      message,
      offline,
      seat,
    } = useStore(),
    navigate = useNavigate();
  const [step, set] = useState<"cart" | "pay" | "pending" | "done">("cart"),
    [note, write] = useState(""),
    [cash, method] = useState(false),
    [phone, number] = useState(""),
    [key, rekey] = useState(() => crypto.randomUUID()),
    [id, track] = useState("");
  const drinkIds = new Set(categories.filter((c) => c.drink).map((c) => c.id));
  const suggested = ["water", "macchiato", "soft"];
  const drinks = lines.some((i) => drinkIds.has(i.category))
    ? []
    : items
        .filter((i) => drinkIds.has(i.category) && i.available)
        .sort((a, b) => Number(suggested.includes(b.id)) - Number(suggested.includes(a.id)))
        .slice(0, 3);
  const etb = t("ETB", "ብር");
  function handle(p: Payment) {
    if (p.status === "paid") {
      set("done");
      setBag({});
      if (cashier) seat("");
    } else if (p.status === "pending") {
      track(p.id);
      set("pending");
    } else {
      set("pay");
      rekey(crypto.randomUUID());
      message(t("Payment not completed. Try again.", "ክፍያ አልተጠናቀቀም። ይድገሙ።"));
    }
  }
  function check(approve?: boolean) {
    run(async () => handle(await api.payment(id, approve)));
  }
  useEffect(() => {
    if (step !== "pending" || demo) return;
    const timer = setInterval(() => check(), 4000);
    return () => clearInterval(timer);
  }, [step, id]);
  const close = () => {
    if (!busy && step !== "pending") open(null);
    else message(t("Waiting for payment status", "ክፍያውን በመጠባበቅ ላይ"));
  };
  return (
    <Modal
      drawer
      title={step === "cart" ? t("Your cart", "ቅርጫት") : t("Checkout", "ክፍያ")}
      close={close}
    >
      {step === "done" ? (
        <div className="empty">
          <Check />
          <h2>{t("Order confirmed", "ትዕዛዝ ተረጋግጧል")}</h2>
          <p>
            {cashier
              ? "Print the bono from the paid queue and call out the order."
              : t("Keep your bono to show the waiter.", "ቦኖዎን ለአስተናጋጁ ያሳዩ።")}
          </p>
          <button
            className="primary"
            onClick={() => {
              open(null);
              navigate(cashier ? "/staff" : "/orders");
            }}
          >
            {cashier ? "View queue" : t("View my orders", "ትዕዛዞቼ")}
          </button>
        </div>
      ) : !lines.length ? (
        <div className="empty">
          <ShoppingBag />
          <h3>{t("Your cart is empty", "ቅርጫቱ ባዶ ነው")}</h3>
          <button
            className="primary"
            onClick={() => {
              close();
              if (!cashier) navigate("/");
            }}
          >
            {t("Browse menu", "ምናሌ")}
          </button>
        </div>
      ) : step === "pending" ? (
        <div className="stack text-center">
          <Smartphone className="mx-auto" size={42} />
          <h3>{t("Waiting for StarPay", "የስታርፔይ ማረጋገጫ")}</h3>
          <p>
            {t(
              "Approve the request on your phone. Never share your PIN.",
              "በስልክዎ ክፍያውን ያረጋግጡ። ፒንዎን አያጋሩ።",
            )}
          </p>
          <h3>
            {amount} {etb}
          </h3>
          {demo ? (
            <>
              <p className="notice">
                {t("Simulation only. No push or real charge.", "የሙከራ ክፍያ ብቻ።")}
              </p>
              <button className="primary" disabled={busy} onClick={() => check(true)}>
                {t("Simulate approval", "ክፍያ አረጋግጥ")}
              </button>
              <button className="outline-button" disabled={busy} onClick={() => check(false)}>
                {t("Decline", "አትክፈል")}
              </button>
            </>
          ) : (
            <>
              <button className="primary" onClick={() => check()}>
                Check payment
              </button>
              <button onClick={() => open(null)}>Close and check orders later</button>
            </>
          )}
        </div>
      ) : step === "cart" ? (
        <div className="stack">
          {lines.map((i) => (
            <div key={i.id} className="line">
              <img src={image(i)} alt="" />
              <div className="grow">
                <strong>{name(i)}</strong>
                <Quantity id={i.id} />
              </div>
              <div className="text-right">
                <b>
                  {bag[i.id] * i[tier]!} {etb}
                </b>
                <button
                  className="ml-auto mt-2"
                  aria-label="Remove"
                  onClick={() => change(i.id, -99)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
          {!!drinks.length && (
            <div className="suggestions">
              <h3>{t("Add a drink", "መጠጥ ይጨምሩ")}</h3>
              {drinks.map((i) => (
                <button key={i.id} className="line" onClick={() => change(i.id, 1)}>
                  <img src={image(i)} alt="" />
                  {name(i)}
                  <span className="ml-auto">
                    {i[tier]} {etb}
                  </span>
                  <Plus size={18} />
                </button>
              ))}
            </div>
          )}
          <label>
            {t("Order notes (optional)", "ማስታወሻ")}
            <input
              value={note}
              maxLength={180}
              placeholder={t("e.g. Less spicy", "ለምሳሌ ቅመም ይቀንስ")}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <TableSelector />
          <div className="row total">
            {t("Total", "ድምር")}
            <span>
              {amount} {etb}
            </span>
          </div>
          {lines.some((i) => !i.available) ? (
            <p>Remove sold-out items to continue.</p>
          ) : (
            <button className="primary" disabled={!table} onClick={() => set("pay")}>
              {t("Continue to payment", "ወደ ክፍያ")}
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () =>
              handle(
                await api.checkout({
                  lines: lines.map((i) => ({ id: i.id, qty: bag[i.id] })),
                  tier,
                  table,
                  note,
                  method: cash ? "Cash" : "StarPay",
                  phone: cash ? "" : phone,
                  key,
                }),
              ),
            );
          }}
        >
          <button
            type="button"
            className="link self-start"
            onClick={() => {
              rekey(crypto.randomUUID());
              set("cart");
            }}
          >
            <ArrowLeft size={16} />
            {t("Edit order", "ትዕዛዝ ቀይር")}
          </button>
          <h3>
            {t("Dine-in · Table", "ጠረጴዛ")} {table}
          </h3>
          {lines.map((i) => (
            <div key={i.id} className="row">
              <span>
                {bag[i.id]} × {name(i)}
              </span>
              {bag[i.id] * i[tier]!} {etb}
            </div>
          ))}
          <div className="total row">
            {t("Total", "ድምር")}
            <span>
              {amount} {etb}
            </span>
          </div>
          {cashier && (
            <label>
              Payment method
              <select
                value={cash ? "Cash" : "StarPay"}
                onChange={(e) => method(e.target.value === "Cash")}
              >
                <option>StarPay</option>
                <option>Cash</option>
              </select>
            </label>
          )}
          {demo && (
            <p className="notice">
              {t("Demo payment only. Use a test number.", "ለሙከራ ብቻ። የሙከራ ቁጥር ይጠቀሙ።")}
            </p>
          )}
          {cash ? (
            <label className="check">
              <input type="checkbox" required />I collected the full amount in cash.
            </label>
          ) : (
            <>
              <h3>StarPay</h3>
              <p>
                {t(
                  "Enter your mobile number to request approval through your linked wallet.",
                  "በስልክዎ ለማረጋገጥ ስልክ ቁጥር ያስገቡ።",
                )}
              </p>
              <label>
                {t("Mobile number", "ስልክ ቁጥር")}
                <input
                  type="tel"
                  required
                  pattern={phonePattern}
                  title="09 or 07 and 8 more digits"
                  placeholder="0912345678"
                  value={phone}
                  onChange={(e) => number(e.target.value)}
                />
              </label>
            </>
          )}
          <button disabled={busy || offline} className="primary">
            {cash ? "Confirm cash" : t("Pay", "ክፈል")} · {amount} {etb}
          </button>
        </form>
      )}
    </Modal>
  );
}
