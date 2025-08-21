// src/pages/Financials.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

function Card({ title, right, children }) {
  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
        <h3 style={{margin:0}}>{title}</h3>
        {right}
      </div>
      {children}
    </div>
  );
}

/** ---- Small, dependency-free SVG Bar Chart ----
 * props:
 *  - rows: [{label, value}] (already filtered/ordered)
 *  - height: svg height (default 220)
 *  - currency: format values as ₹
 *  - maxBars: if rows longer, only render last N (keeps UI usable)
 */
function BarChart({ rows, height = 220, currency = false, maxBars = 40 }) {
  const m = { top: 10, right: 12, bottom: 28, left: 46 };
  const data = (rows || []).slice(-maxBars);
  const W = Math.max(320, data.length * 32 + m.left + m.right); // responsive width
  const H = height;

  const maxVal = Math.max(1, ...data.map(d => Number(d.value) || 0));
  const toY = (v) => m.top + (H - m.top - m.bottom) * (1 - (Number(v) || 0) / maxVal);

  const fmt = (n) => (currency
    ? `₹ ${Number(n || 0).toLocaleString('en-IN')}`
    : Number(n || 0).toLocaleString('en-IN'));

  // simple y ticks (0, 50%, 100%)
  const yTicks = [0, 0.5, 1].map(t => ({
    y: toY(maxVal * t),
    label: fmt(Math.round(maxVal * t))
  }));

  return (
    <div style={{overflowX:'auto', border:'1px solid #e6ebf2', borderRadius:8}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* y grid + ticks */}
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={m.left} x2={W - m.right} y1={t.y} y2={t.y} stroke="#eef2f7"/>
            <text x={m.left - 8} y={t.y} textAnchor="end" fontSize="10" fill="#667">{t.label}</text>
          </g>
        ))}

        {/* bars */}
        {data.map((d, i) => {
          const bw = 22;
          const gap = 10;
          const x = m.left + i * (bw + gap);
          const y = toY(d.value);
          const h = H - m.bottom - y;
          return (
            <g key={i}>
              <rect x={x} y={y} width={22} height={Math.max(0, h)} rx="4" fill="#0B5ED7">
                <title>{`${d.label}\n${fmt(d.value)}`}</title>
              </rect>
              <text x={x + 11} y={H - 8} textAnchor="middle" fontSize="10" fill="#556">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// --- utils ---
const fmtINR = (n) => `₹ ${Number(n || 0).toLocaleString('en-IN')}`;
const parseFlexibleDate = (s) => {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s);
  if (/^\d{4}-\d{2}$/.test(s)) return new Date(`${s}-01`);
  if (/^\d{4}$/.test(s)) return new Date(`${s}-01-01`);
  const d = new Date(s);
  return isNaN(d) ? null : d;
};
const inRange = (dstr, start, end) => {
  if (!start && !end) return true;
  const d = parseFlexibleDate(dstr);
  if (!d) return false;
  if (start && d < new Date(start)) return false;
  if (end && d > new Date(end)) return false;
  return true;
};

// Short, readable labels for charts
const labelFromDate = (s) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    // daily: 2025-08-21 -> "21 Aug"
    const d = new Date(s + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  }
  if (/^\d{4}-\d{2}$/.test(s)) {
    // monthly: 2025-08 -> "Aug 25"
    const d = new Date(s + '-01T00:00:00');
    return d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
  }
  // yearly: "2025" -> "2025"
  return String(s);
};

export default function Financials(){
  const [daily,setDaily]=useState([]), [monthly,setMonthly]=useState([]), [yearly,setYearly]=useState([]), [recv,setRecv]=useState([]);
  const [start, setStart] = useState('');   // YYYY-MM-DD
  const [end, setEnd]     = useState('');   // YYYY-MM-DD

  useEffect(()=>{ (async()=>{
    setDaily(await api('/reports/revenue/daily'));
    setMonthly(await api('/reports/revenue/monthly'));
    setYearly(await api('/reports/revenue/yearly'));
    setRecv(await api('/reports/receivables'));
  })() },[]);

  // Apply the global date filter to each series
  const dailyF   = useMemo(() => (daily||[]).filter(r => inRange(r.day, start, end)), [daily,start,end]);
  const monthlyF = useMemo(() => (monthly||[]).filter(r => inRange(r.month, start, end)), [monthly,start,end]);
  const yearlyF  = useMemo(() => (yearly||[]).filter(r => inRange(String(r.year), start, end)), [yearly,start,end]);

  const sum = (arr, key) => arr.reduce((a,b)=>a + Number(b[key]||0), 0);

  // Chart rows
  const dailyRows   = dailyF.map(r => ({ label: labelFromDate(r.day),   value: r.revenue }));
  const monthlyRows = monthlyF.map(r => ({ label: labelFromDate(r.month), value: r.revenue }));
  const yearlyRows  = yearlyF.map(r => ({ label: labelFromDate(String(r.year)), value: r.revenue }));

  // Receivables: top 10 by balance
  const recvTop = useMemo(() => {
    const sorted = [...(recv||[])].sort((a,b)=>Number(b.balance||0)-Number(a.balance||0)).slice(0,10);
    return sorted.map(r => ({ label: r.name || r.patient_id, value: r.balance }));
  }, [recv]);

  return (
    <div style={{padding:16}}>
      <h2>Financials</h2>

      {/* Global date filter */}
      <div className="card" style={{marginBottom:12}}>
        <div style={{display:'flex', gap:12, alignItems:'end', flexWrap:'wrap'}}>
          <div>
            <label className="label">Start date</label>
            <input className="input" type="date" value={start} onChange={e=>setStart(e.target.value)} />
          </div>
          <div>
            <label className="label">End date</label>
            <input className="input" type="date" value={end} onChange={e=>setEnd(e.target.value)} />
          </div>
          <button className="btn outline" onClick={()=>{ setStart(''); setEnd(''); }}>
            Clear Filter
          </button>
          <div style={{marginLeft:'auto', color:'#667', fontSize:13}}>
            Filter applies to Daily / Monthly / Yearly revenue
          </div>
        </div>
      </div>

      <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:16}}>

        <Card
          title="Daily Revenue (last 60 days)"
          right={<div style={{color:'#667', fontSize:13}}>Total: {fmtINR(sum(dailyF,'revenue'))}</div>}
        >
          <BarChart rows={dailyRows} currency />
          <table style={{marginTop:10}}>
            <thead><tr><th>Date</th><th>Revenue</th></tr></thead>
            <tbody>{dailyF.map(r=>(
              <tr key={r.day}><td>{r.day}</td><td>{fmtINR(r.revenue)}</td></tr>
            ))}</tbody>
          </table>
        </Card>

        <Card
          title="Monthly Revenue (last 24 months)"
          right={<div style={{color:'#667', fontSize:13}}>Total: {fmtINR(sum(monthlyF,'revenue'))}</div>}
        >
          <BarChart rows={monthlyRows} currency />
          <table style={{marginTop:10}}>
            <thead><tr><th>Month</th><th>Revenue</th></tr></thead>
            <tbody>{monthlyF.map(r=>(
              <tr key={r.month}><td>{r.month}</td><td>{fmtINR(r.revenue)}</td></tr>
            ))}</tbody>
          </table>
        </Card>

        <Card
          title="Yearly Revenue (last 10 years)"
          right={<div style={{color:'#667', fontSize:13}}>Total: {fmtINR(sum(yearlyF,'revenue'))}</div>}
        >
          <BarChart rows={yearlyRows} currency />
          <table style={{marginTop:10}}>
            <thead><tr><th>Year</th><th>Revenue</th></tr></thead>
            <tbody>{yearlyF.map(r=>(
              <tr key={r.year}><td>{r.year}</td><td>{fmtINR(r.revenue)}</td></tr>
            ))}</tbody>
          </table>
        </Card>

        <Card title="Receivables (Outstanding)">
          <BarChart rows={recvTop} currency />
          <table style={{marginTop:10}}>
            <thead><tr><th>Patient</th><th>Phone</th><th>Balance</th></tr></thead>
            <tbody>{recv.map(r=>(
              <tr key={r.patient_id}><td>{r.name}</td><td>{r.mobile}</td><td>{fmtINR(r.balance)}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
