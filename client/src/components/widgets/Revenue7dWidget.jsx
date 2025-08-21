// src/components/widgets/Revenue7dWidget.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';

const fmtINR = (n) => `₹ ${Number(n||0).toLocaleString('en-IN')}`;

function MiniBar({ rows }) {
  const W = Math.max(260, rows.length * 26 + 30), H = 140, m = { l:32, r:6, t:8, b:22 };
  const max = Math.max(1, ...rows.map(r => Number(r.value)||0));
  const toY = v => m.t + (H-m.t-m.b) * (1 - (v/max));
  return (
    <div style={{ overflowX:'auto' }}>
      <svg width={W} height={H}>
        {rows.map((d,i) => {
          const x = m.l + i*26, h = H - m.b - toY(d.value);
          return (
            <g key={i}>
              <rect x={x} y={toY(d.value)} width={18} height={Math.max(0,h)} rx="4" fill="#0B5ED7">
                <title>{`${d.label}\n${fmtINR(d.value)}`}</title>
              </rect>
              <text x={x+9} y={H-6} fontSize="10" textAnchor="middle" fill="#667">{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Revenue7dWidget(){
  const [daily, setDaily] = useState([]);
  useEffect(() => { (async()=>{
    try { setDaily(await api('/reports/revenue/daily')); } catch {}
  })(); }, []);

  const last7 = useMemo(() => {
    const rows = (daily||[]).slice(-7);
    return rows.map(r => {
      const d = new Date(r.day + 'T00:00:00');
      const label = d.toLocaleDateString('en-GB',{ day:'2-digit', month:'short' });
      return { label, value: Number(r.revenue||0) };
    });
  }, [daily]);

  const total = last7.reduce((a,b)=>a + Number(b.value||0), 0);

  return (
    <>
      <div style={{ color:'#667', marginBottom:6 }}>Total (7 days): <b>{fmtINR(total)}</b></div>
      <MiniBar rows={last7} />
    </>
  );
}
