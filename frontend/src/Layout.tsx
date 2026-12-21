import { useEffect, useRef, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, Navigate } from "react-router";
import {
  Armchair,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Globe,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  ReceiptText,
  ShoppingBag,
  UserRound,
  UtensilsCrossed,
  X,
  Wallet,
  CookingPot,
  HandPlatter,
  Store,
} from "lucide-react";
import { api, demo, type Role } from "./service";
import Dashboard from "./Dashboard";
import { useStore } from "./state";
import Cart from "./Cart";
import { Receipt } from "./Orders";
export function Modal({
  title,
  children,
  close,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    { toast } = useStore();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className={drawer ? "drawer" : ""}
    >
      <div className="modal-wrap">
        <div className="row modal-title">
          <h2>{title}</h2>
          <button aria-label="Close" className="circle" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
      {toast && (
        <div className="toast" role="alert">
          {toast}
        </div>
      )}
    </dialog>
  );
}
export function Roles() {
  const { run, open, busy, role } = useStore(),
    navigate = useNavigate();
  function enter(r: Role) {
    run(
      () => api.preview(r),
      () => {
        open(null);
        navigate(r === "customer" ? "/" : "/staff");
      },
    );
  }
  return demo ? (
    <div className="stack">
      <div className="eyebrow">Demo workspaces</div>
      {(
        [
          ["cashier", Wallet, "Cashier"],
          ["waiter", HandPlatter, "Waiter"],
          ["owner", Store, "Owner"],
          ["customer", CookingPot, "Customer"],
        ] as const
      ).map(
        ([r, Icon, text]) =>
          r !== role && (
            <button className="pick" disabled={busy} key={r} onClick={() => enter(r)}>
              <Icon size={20} />
              {text}
              <ChevronRight className="ml-auto" size={18} />
            </button>
          ),
      )}
    </div>
  ) : null;
}
export function TableSelector() {
  const { tables, table, seat, tier, switchTier, t, cashier, count } = useStore();
  return (
    <div className="stack">
      <label>
        {t("Table number", "የጠረጴዛ ቁጥር")}
        <select value={table} onChange={(e) => seat(e.target.value)}>
          <option value="" disabled>
            {t("Select a table", "ጠረጴዛ ይምረጡ")}
          </option>
          {tables.map((i) => (
            <option key={i} value={i}>
              {t("Table", "ጠረጴዛ")} {i}
            </option>
          ))}
        </select>
      </label>
      {(cashier || demo) && (
        <label>
          {t("Menu pricing", "የምግብ ዋጋ")}
          <select
            value={tier}
            onChange={(e) => {
              if (
                !count ||
                confirm(
                  t("Changing menus clears your cart. Continue?", "ምናሌ ሲቀይሩ ትዕዛዙ ይጠፋል። ይቀጥሉ?"),
                )
              )
                switchTier(e.target.value as typeof tier);
            }}
          >
            <option value="staff">{t("Teachers & staff", "መምህራን እና ሰራተኞች")}</option>
            <option value="student">{t("Students", "ተማሪዎች")}</option>
          </select>
        </label>
      )}
    </div>
  );
}
function Options() {
  const { panel, open, language, lang, t, role, user, run, table } = useStore(),
    navigate = useNavigate();
  const close = () => open(null);
  if (panel === "cart") return <Cart />;
  if (panel === "receipt") return <Receipt />;
  if (panel === "language")
    return (
      <Modal title="Language / ቋንቋ" close={close}>
        <div className="stack">
          {(["en", "am"] as const).map((l) => (
            <button
              key={l}
              className="pick"
              onClick={() => {
                language(l);
                close();
              }}
            >
              {l === "en" ? "English" : "አማርኛ"}
              {lang === l && <CircleCheck className="ml-auto" size={20} />}
            </button>
          ))}
        </div>
      </Modal>
    );
  if (panel === "table")
    return (
      <Modal title={t("Dine-in details", "የጠረጴዛ መረጃ")} close={close}>
        <div className="stack">
          <TableSelector />
          <p>
            {t(
              "Sharing a table? Each person can order and pay separately.",
              "በአንድ ጠረጴዛ ላይ እያንዳንዱ ሰው በተናጠል ማዘዝና መክፈል ይችላል።",
            )}
          </p>
          <button className="primary" disabled={!table} onClick={close}>
            {t("Done", "ጨርስ")}
          </button>
        </div>
      </Modal>
    );
  if (panel !== "profile") return null;
  return (
    <Modal title={user?.name || t("My account", "መለያዬ")} close={close}>
      <div className="stack">
        {user ? (
          <button
            className="pick"
            onClick={() =>
              run(api.logout, () => {
                close();
                navigate("/");
              })
            }
          >
            <LogOut size={20} />
            {t("Sign out", "ውጣ")}
          </button>
        ) : (
          <>
            <Link className="primary" onClick={close} to="/login">
              <LogIn size={18} />
              {t("Sign in", "ግባ")}
            </Link>
            <Link className="outline-button" onClick={close} to="/register">
              {t("Create account", "መለያ ይፍጠሩ")}
            </Link>
          </>
        )}
        {role === "customer" && (
          <button className="pick" onClick={() => open("table")}>
            <Armchair size={20} />
            {t("Table & menu pricing", "ጠረጴዛ እና ዋጋ")}
          </button>
        )}
        <Roles />
      </div>
    </Modal>
  );
}
export default function Layout() {
  const { role, user, table, count, open, lang, toast, t, offline, refresh, panel } = useStore(),
    { pathname, key } = useLocation();
  const staff = role !== "customer",
    auth = ["/login", "/register"].includes(pathname);
  useEffect(() => {
    open(null);
    window.scrollTo(0, 0);
  }, [key]);
  if (staff && pathname !== "/staff") return <Navigate to="/staff" replace />;
  const content = (
    <>
      {offline && (
        <div className="notice text-center">
          Could not refresh data. <button onClick={refresh}>Retry</button>
        </div>
      )}
      <main key={role + key} className={user ? undefined : "container"}>
        <Outlet />
      </main>
    </>
  );
  return (
    <>
      {user ? (
        <Dashboard>{content}</Dashboard>
      ) : (
        <>
          <header>
            <div className="container topbar">
              <Link className="brand" to="/">
                <img src="/logo.webp" alt="" />
                <div>
                  MWU BCE<small>{t("Staff Restaurant", "የሰራተኞች ምግብ ቤት")}</small>
                </div>
              </Link>

              <nav className="desktop-nav">
                <NavLink to="/" end>
                  <UtensilsCrossed />
                  {t("Menu", "ምናሌ")}
                </NavLink>
                <NavLink to="/orders">
                  <ReceiptText />
                  {t("My Orders", "ትዕዛዞቼ")}
                </NavLink>
                <NavLink to="/favorites">
                  <Heart />
                  {t("Favorites", "ተወዳጆች")}
                </NavLink>
              </nav>
              <div className="tools">
                <button className="location" onClick={() => open("table")}>
                  <Armchair />
                  {t("Table", "ጠረጴዛ")} {table || "–"}
                  <ChevronDown size={15} />
                </button>
                <button className="lang" onClick={() => open("language")}>
                  <Globe />
                  {lang === "en" ? "EN" : "አማ"}
                  <ChevronDown size={14} />
                </button>

                <button className="cart" onClick={() => open("cart")}>
                  <ShoppingBag />
                  <span>{t("Cart", "ቅርጫት")}</span>
                  <b key={count}>{count}</b>
                </button>
                <button
                  aria-label="Account and workspaces"
                  className="circle account"
                  onClick={() => open("profile")}
                >
                  <UserRound size={21} />
                </button>
              </div>
            </div>
          </header>
          {content}
          {!auth && (
            <footer className="container row">
              <span>MWU BCE · {t("Madda Walabu University", "መደ ወላቡ ዩኒቨርሲቲ")}</span>
              <button onClick={() => open("profile")}>
                <LayoutDashboard size={16} />
                {t("Staff access", "የሰራተኞች መግቢያ")}
              </button>
            </footer>
          )}
          <nav className="bottom-nav" aria-label="Main navigation">
            <NavLink to="/" end>
              <UtensilsCrossed />
              <span>{t("Menu", "ምናሌ")}</span>
            </NavLink>
            <NavLink to="/orders">
              <ReceiptText />
              <span>{t("My Orders", "ትዕዛዞቼ")}</span>
            </NavLink>
            <NavLink to="/favorites">
              <Heart />
              <span>{t("Favorites", "ተወዳጆች")}</span>
            </NavLink>
          </nav>
        </>
      )}
      <Options />
      {toast && !panel && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </>
  );
}
