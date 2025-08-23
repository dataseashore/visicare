import React from "react";
import logo from "../assets/visicare-logo.png"; // adjust path if yours differs
import { api } from "../api.js";                 // safe: try/catch below if endpoint missing

export default function BrandHeader({
  hospitalName = "Visicare Eye Hospital",
  tagline = "",
  logoAlt = "Visicare logo",
}) {
  // time/date
  const [now, setNow] = React.useState(new Date());

  // header stats (patients today, surgeries, appointments, pending)
  const [stats, setStats] = React.useState({
    patientsToday: 0, surgeries: 0, appointments: 0, pending: 0,
  });

  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Try to fetch counters (if your API doesn’t have this, we just keep zeros)
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // adapt to whatever you already expose; these are tried in order
        const endpoints = ["/reports/header", "/dashboard/header", "/reports/daily-summary"];
        for (const ep of endpoints) {
          try {
            const r = await api(ep);
            if (!alive || !r) break;
            const s = {
              patientsToday: Number(r.patientsToday ?? r.patients ?? r.todayPatients ?? 0),
              surgeries:     Number(r.surgeries ?? r.todaySurgeries ?? 0),
              appointments:  Number(r.appointments ?? r.todayAppointments ?? 0),
              pending:       Number(r.pending ?? r.pendingBalances ?? 0),
            };
            setStats(s);
            break;
          } catch { /* try next endpoint */ }
        }
      } catch { /* ignore */ }
    })();
    return () => { alive = false; };
  }, []);

  // formatting helpers
  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });
  const timeStr = now.toLocaleTimeString(undefined, { hour12: false });

  // styles
  const s = {
    wrap:  { background: "#fff", borderBottom: "1px solid #e6eefc" },
    inner: {
      maxWidth: 1320, margin: "0 auto", padding: "10px 16px",
      display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: 12,
    },
    brand: {
      display: "flex", alignItems: "center", gap: 14, justifyContent: "flex-start",
    },
    logo: { width: 36, height: 36, objectFit: "contain" },
    nameCol: { display: "flex", alignItems: "baseline", gap: 10 },
    name: {
      fontWeight: 700, fontSize: 18, color: "#0B5ED7", letterSpacing: 0.2,
      whiteSpace: "nowrap",
    },
    tagline: { color: "#64748b", fontSize: 12 },
    right: { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "flex-end" },
    pill: {
      display: "flex", alignItems: "center", gap: 10,
      padding: "10px 14px", borderRadius: 12, background: "#f8fafc", color: "#0f172a",
      boxShadow: "inset 0 0 0 1px #e5edf8",
      fontSize: 14, fontWeight: 600, minWidth: 120, justifyContent: "center",
    },
    pillMuted: { background: "#fff", boxShadow: "inset 0 0 0 1px #e5edf8" },
    k: { display: "block", fontSize: 11, color: "#64748b", fontWeight: 500 },
    v: { display: "block", fontSize: 18, fontWeight: 800, letterSpacing: 0.2 },
    divider: { height: 3, background: "linear-gradient(90deg,#0B5ED7,#2a7fff 45%, rgba(11,94,215,0) 100%)" },

    // responsive
    row: { display: "flex", alignItems: "center", gap: 10 },
  };

  return (
    <header style={s.wrap}>
      <div style={s.inner}>
        {/* Left: logo + right-aligned branding group */}
        <div style={s.brand}>
          <img src={logo} alt={logoAlt} style={s.logo} />
          <div style={{ textAlign: "left" }}>
            <div style={s.nameCol}>
              <div style={s.name}>{hospitalName}</div>
            </div>
            {tagline ? <div style={s.tagline}>{tagline}</div> : null}
          </div>
        </div>

        {/* Right: pills for date, time, counters */}
        <div style={s.right}>
          <div style={{ ...s.pill, ...s.pillMuted }}>
            <span style={s.k}>Date</span>
            <span>{dateStr}</span>
          </div>
          <div style={s.pill}>
            <span style={s.k}>Time</span>
            <span style={s.v}>{timeStr}</span>
          </div>
          <div style={{ ...s.pill, minWidth: 140, background: "#ecfeff", boxShadow: "inset 0 0 0 1px #bae6fd" }}>
            <span style={s.k}>Patients Today</span>
            <span style={s.v}>{stats.patientsToday}</span>
          </div>
          <div style={{ ...s.pill, background: "#ecfdf5", boxShadow: "inset 0 0 0 1px #bbf7d0" }}>
            <span style={s.k}>Surgeries</span>
            <span style={s.v}>{stats.surgeries}</span>
          </div>
          <div style={{ ...s.pill, background: "#fffbeb", boxShadow: "inset 0 0 0 1px #fde68a" }}>
            <span style={s.k}>Appointments</span>
            <span style={s.v}>{stats.appointments}</span>
          </div>
          <div style={{ ...s.pill, background: "#fff1f2", boxShadow: "inset 0 0 0 1px #fecdd3" }}>
            <span style={s.k}>Pending</span>
            <span style={s.v}>{stats.pending}</span>
          </div>
        </div>
      </div>
      <div style={s.divider} />
    </header>
  );
}
