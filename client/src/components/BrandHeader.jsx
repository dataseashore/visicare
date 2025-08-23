// client/src/components/BrandHeader.jsx
import React, { useEffect, useState } from "react";
import { api } from "../api";
import logo from "../assets/visicare-logo.png";
import "./BrandHeader.css";

function useClock(tz = "Asia/Kolkata") {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const fmt = (opt) => now.toLocaleString("en-GB", { timeZone: tz, ...opt });
  return {
    time: fmt({ hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    dowFull: fmt({ weekday: "long" }),
    dd: fmt({ day: "2-digit" }),
    monFull: fmt({ month: "long" }),
    yyyy: fmt({ year: "numeric" }),
    dateISO: fmt({ year: "numeric", month: "2-digit", day: "2-digit" })
      .split("/")
      .reverse()
      .join("-"), // YYYY-MM-DD
  };
}

async function fetchTodayStats(dateISO) {
  // Try your consolidated endpoint first; fall back gracefully if missing
  const candidates = [
    `/dashboard/summary?date=${dateISO}`,
    `/public/header`,
    `/reports/daily-summary?date=${dateISO}`,
  ];
  for (const url of candidates) {
    try {
      const s = await api(url);
      return {
        patients: Number(s.patients_today ?? s.patientsToday ?? 0),
        surgeries: Number(s.surgeries_scheduled ?? s.surgeries ?? 0),
        appts: Number(s.appointments_total ?? s.appointments ?? 0),
        pending: Number(s.patients_pending ?? s.pending ?? 0),
      };
    } catch {
      // try next
    }
  }
  return { patients: 0, surgeries: 0, appts: 0, pending: 0 };
}

function StatPill({ label, value, bg = "#fff" }) {
  return (
    <div
      className="stat-pill"
      style={{
        minWidth: 140,
        padding: "8px 12px",
        borderRadius: 12,
        border: "1px solid #e5e7eb",
        background: bg,
        textAlign: "center",
        lineHeight: 1.1,
      }}
      title={label}
    >
      <div style={{ fontSize: 22, fontWeight: 900 }}>
        {Number(value || 0).toLocaleString("en-IN")}
      </div>
      <div style={{ fontSize: 12, color: "#475569", fontWeight: 700 }}>{label}</div>
    </div>
  );
}

export default function BrandHeader({
  hospitalName = "Visicare Eye Hospital",
  tagline = "",
  logoAlt = "Visicare logo",
  showLogout = true,
}) {
  const { time, dowFull, dd, monFull, yyyy, dateISO } = useClock();
  const [stats, setStats] = useState({
    patients: 0,
    surgeries: 0,
    appts: 0,
    pending: 0,
  });

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await fetchTodayStats(dateISO);
      if (alive) setStats(s);
    })();
    const id = setInterval(async () => {
      const s = await fetchTodayStats(dateISO);
      if (alive) setStats(s);
    }, 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [dateISO]);

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {}

  const doLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <header className="brand-header">
      {/* Left: logo + name */}
      <div className="brand-left">
        <img src={logo} alt={logoAlt} className="brand-logo" />
        <div className="brand-name-block">
          <div className="brand-name">{hospitalName}</div>
          {tagline ? <div className="brand-sub">{tagline}</div> : null}
        </div>
      </div>

      {/* Right: date/time + counters + (optional) logout */}
      <div className="brand-right" style={{ gap: 14 }}>
<div className="date-time-pill">
  {`${dowFull}, ${dd} ${monFull} ${yyyy} • ${time}`}
</div>


        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <StatPill label="Patients Today" value={stats.patients} bg="#ecfeff" />
          <StatPill label="Surgeries" value={stats.surgeries} bg="#ecfdf5" />
          <StatPill label="Appointments" value={stats.appts} bg="#fffbeb" />
          <StatPill label="Pending" value={stats.pending} bg="#fff1f2" />
          {showLogout && user ? (
            <button
              onClick={doLogout}
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #dbe9ff",
                background: "#fff",
                fontWeight: 700,
                color: "#0B5ED7",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
