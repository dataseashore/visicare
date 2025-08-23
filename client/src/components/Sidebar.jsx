import React from "react";

// route keys
const BILLING_KEY = "opd-billing";
const SERVICES_KEY = "procedures";

const ALL_LINKS = [
  ["dashboard",  "Dashboard"],
  [BILLING_KEY,  "OPD Billing"],
  ["patients",   "Patients"],
  [SERVICES_KEY, "Services"],
  ["inventory",  "Inventory"],
  ["financials", "Financials"],
  ["consents",   "Forms & Certificates"],
  ["surgeries",  "Appointments"],
  ["settings",   "Settings"],
];

// Staff default
const DEFAULT_STAFF_MENU = [BILLING_KEY, "inventory", "consents", "surgeries"];

function getUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); }
  catch { return null; }
}

export default function Sidebar({ onNavigate }) {
  const user = getUser();
  const isAdmin = user?.role === "admin";
  const staffMenu =
    JSON.parse(localStorage.getItem("staffMenu") || "null") || DEFAULT_STAFF_MENU;

  const visible = isAdmin ? ALL_LINKS : ALL_LINKS.filter(([k]) => staffMenu.includes(k));

  const currentKey = (window.location.pathname || "/").replace(/^\//, "").split("/")[0] || "dashboard";

  React.useEffect(() => {
    const onChange = () => window.location.reload();
    window.addEventListener("staffMenuChanged", onChange);
    return () => window.removeEventListener("staffMenuChanged", onChange);
  }, []);

  const wrap = { padding: 8 };
  const list = { listStyle: "none", margin: 0, padding: 0 };
  const linkBase = {
    display: "block",
    padding: "10px 14px",
    margin: "2px 6px",
    borderRadius: 8,
    color: "#cbd5e1",
    textDecoration: "none",
    fontWeight: 500,
    whiteSpace: "nowrap",
  };
  const activeExtra = { background: "rgba(255,255,255,0.12)", color: "#fff" };

  return (
    <nav className="sidebar-links" style={wrap}>
      <ul style={list}>
        {visible.map(([key, label]) => {
          const isActive = key === currentKey;
          return (
            <li key={key}>
              <a
                href={`/${key}`}
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(key); } }}
                style={isActive ? { ...linkBase, ...activeExtra } : linkBase}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
