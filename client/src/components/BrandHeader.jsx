// src/components/BrandHeader.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import logo from '../assets/visicare-logo.png';
import './BrandHeader.css';

function useClock(tz = 'Asia/Kolkata') {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString('en-GB', {
    timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  return {
    time,
    dowFull: now.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'long' }),
    dd: now.toLocaleDateString('en-GB', { timeZone: tz, day: '2-digit' }),
    monFull: now.toLocaleDateString('en-GB', { timeZone: tz, month: 'long' }),
    yyyy: now.toLocaleDateString('en-GB', { timeZone: tz, year: 'numeric' }),
  };
}

async function fetchTodayStats(dateISO) {
  const out = { patients: 0, surgeries: 0, appts: 0, pending: 0 };

  try {
    const s = await api(`/dashboard/summary?date=${dateISO}`);
    out.patients  = Number(s.patients_today ?? out.patients);
    out.surgeries = Number(s.surgeries_scheduled ?? out.surgeries);
    out.appts     = Number(s.appointments_total ?? out.appts);
    out.pending   = Number(s.patients_pending ?? out.pending);
    return out;
  } catch {}

  try {
    const a = await api(`/appointments?date=${dateISO}&all=1`);
    const list = Array.isArray(a) ? a : (a.rows || a.list || []);
    out.appts = Array.isArray(list) ? list.length : Number(a.total || a.count || out.appts);
    out.pending =
      Array.isArray(list)
        ? list.filter(x => String(x.status || '').toLowerCase().includes('pending')).length
        : Number(a.pending || out.pending);
  } catch {}

  try {
    const s = await api(`/surgeries?date=${dateISO}&all=1`);
    out.surgeries = Array.isArray(s) ? s.length : Number(s.total || s.count || out.surgeries);
  } catch {}

  try {
    const v = await api(`/visits?date=${dateISO}&all=1`);
    out.patients = Array.isArray(v) ? v.length : Number(v.total || v.count || out.patients);
  } catch {}

  return out;
}

function StatPill({ label, value, hint, bgColor }) {
  return (
    <div
      className="stat-pill"
      style={{
        minWidth: 140,
        padding: '8px 12px',
        borderRadius: 12,
        border: '1px solid #e5e7eb',
        background: bgColor || '#ffffff',
        textAlign: 'center',
        lineHeight: 1.1,
      }}
      title={hint || label}
    >
      <div style={{ fontSize: 22, fontWeight: 900 }}>{Number(value || 0).toLocaleString('en-IN')}</div>
      <div style={{ fontSize: 12, color: '#475569', fontWeight: 700 }}>{label}</div>
    </div>
  );
}

export default function BrandHeader() {
  const [hospital, setHospital] = useState(null);
  const user = useMemo(() => JSON.parse(localStorage.getItem('user') || 'null'), []);
  const { time, dowFull, dd, monFull, yyyy } = useClock('Asia/Kolkata');

  const [stats, setStats] = useState({ patients: 0, surgeries: 0, appts: 0, pending: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    (async () => {
      try { setHospital(await api('/hospital')); } catch { setHospital(null); }
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    const todayISO = new Date().toISOString().slice(0, 10);
    async function load() {
      setLoadingStats(true);
      try {
        const s = await fetchTodayStats(todayISO);
        if (alive) setStats(s);
      } finally {
        if (alive) setLoadingStats(false);
      }
    }
    load();
    const id = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const name = hospital?.name || 'Visicare Eye Hospital';
  const addr = hospital?.address || '';

  return (
    <header className="brand-header">
      <div className="brand-left">
        <img src={logo} alt="Logo" className="brand-logo" />
        <div className="brand-name-block">
          <div className="brand-name">{name}</div>
          {addr && <div className="brand-sub">{addr}</div>}
        </div>
      </div>

      <div className="brand-right">
        {/* Date/Time - Single line date + time box */}
        <div className="clock-date-block">
          <div
            style={{
              fontWeight: 600,
              fontSize: 16,
              color: '#0f172a',
              backgroundColor: '#ffffff',
              padding: '8px 12px',
              borderRadius: 12,
              border: '1px solid #e2e8f0',
            }}
          >
            {dowFull}, {dd}, {monFull}, {yyyy}
          </div>

          <div
            style={{
              border: '2px solid #e2e8f0',
              borderRadius: 12,
              padding: '10px 22px',
              fontSize: 28,
              fontWeight: 900,
              backgroundColor: '#f8fafc',
              color: '#1e293b',
              minWidth: '8ch',
              letterSpacing: 1,
              textAlign: 'center',
            }}
          >
            {time}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <StatPill label="Patients Today" value={stats.patients} />
          <StatPill label="Surgeries" value={stats.surgeries} hint="Surgeries scheduled for today" bgColor="#d1fae5" />
          <StatPill label="Appointments" value={stats.appts} hint="Total scheduled appointments" bgColor="#fef9c3" />
          <StatPill label="Pending" value={stats.pending} hint="Patients pending / awaiting" bgColor="#fee2e2" />
          {loadingStats && <div style={{ fontSize: 12, color: '#64748b' }}>updating…</div>}
        </div>

        {/* User */}
        <div className="user-chip">
          {user?.username && <>@{user.username}</>}
          {user?.role && <> <b>({user.role})</b></>}
        </div>
        <button
          className="btn outline"
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
