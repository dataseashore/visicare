// src/components/widgets/ReceivablesWidget.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';

const fmtINR = (n) => `₹ ${Number(n||0).toLocaleString('en-IN')}`;

function MiniBar({ rows }) {
  const W = Math.max(260, rows.length * 30 + 30), H = 160, m = { l:60, r:6, t:8, b:10 };
  const max = Math.max(1, ...rows.map(r => Number(r.value)||0));
  const toX = v => m.l + (W-m.l-m.r) * (v/max);

  return (
    <svg width={W} height={H} style={{ display:'block' }}>
      {rows.map((d,i) => {
        const y = m.t + i*28;
        return (
          <g key={i}>
            <text x={m.l-8} y={y+12} fontSize="10" textAnchor="end" fill="#334">{d.label}</text>
            <rect x={m.l} y={y} width={Math.max(0, toX(d.value)-m.l)} height={16} rx="4" fill="#0B5ED7">
              <title>{`${d.label}\n${fmtINR(d.value)}`}</title>
            </rect>
            <text x={toX(d.value)+6} y={y+12} fontSize="10" fill="#667">{fmtINR(d.value)}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ReceivablesWidget(){
  const [rows, setRows] = useState([]);
  useEffect(() => { (async()=>{
    try {
      const list = await api('/reports/receivables');
      const top = (list||[])
        .sort((a,b)=>Number(b.balance||0)-Number(a.balance||0))
        .slice(0,5)
        .map(r => ({ label: r.name || r.patient_id, value: Number(r.balance||0) }));
      setRows(top);
    } catch {}
  })(); }, []);

  const total = useMemo(() => rows.reduce((a,b)=>a + Number(b.value||0), 0), [rows]);

  return (
    <>
      <div style={{ color:'#667', marginBottom:6 }}>Top 5 total: <b>{fmtINR(total)}</b></div>
      <MiniBar rows={rows} />
    </>
  );
}
