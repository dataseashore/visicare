import React from "react";
import { api } from "../api";
import "./BrandFooter.css";

export default function BrandFooter() {
  const [hospital, setHospital] = React.useState(null);
  const [apiOk, setApiOk] = React.useState(true);

  // Load hospital meta (safe if endpoint is missing)
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const h = await api("/hospital");
        if (!alive) return;
        setHospital(h || null);
      } catch {/* ignore */}
    })();
    return () => { alive = false; };
  }, []);

  // Health ping (we only show Online/Offline; no time)
  React.useEffect(() => {
    const ping = async () => {
      try { await api("/health"); setApiOk(true); }
      catch { setApiOk(false); }
    };
    ping();
    const id = setInterval(ping, 30_000);
    return () => clearInterval(id);
  }, []);

  // signed-in user (if any)
  let user = null;
  try { user = JSON.parse(localStorage.getItem("user") || "null"); } catch {}

  const year   = new Date().getFullYear();
  const name   = hospital?.name || "Visicare Eye Hospital";
  const appVer = import.meta?.env?.VITE_APP_VERSION || window.APP_VERSION || "";

  return (
    <footer className="brand-footer">
      <div className="bf-inner bf-inner--no-center">
        {/* Left */}
        <div className="bf-left">
          <div className="bf-copy">© {year} {name}</div>
          <div className="bf-muted">All rights reserved.</div>
        </div>

        {/* Right (no center chips, no time) */}
        <div className="bf-right">
          <span className={`chip ${apiOk ? "chip-ok" : "chip-bad"}`}>
            <span className={`dot ${apiOk ? "ok" : "bad"}`} />
            {apiOk ? "Online" : "Offline"}
          </span>

          {user?.name && (
            <span className="chip chip-soft">
              Signed in as <b style={{ marginLeft: 6 }}>{user.name}</b>
              {user.role && <span className="bf-muted">&nbsp;({user.role})</span>}
            </span>
          )}

          {appVer && <span className="chip chip-soft">v{appVer}</span>}
        </div>
      </div>
    </footer>
  );
}
