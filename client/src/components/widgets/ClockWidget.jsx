// src/components/widgets/ClockWidget.jsx
import React, { useEffect, useState } from 'react';

export default function ClockWidget({ tz = 'Asia/Kolkata' }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const time = now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = now.toLocaleDateString('en-GB', { timeZone: tz, weekday:'long', day:'2-digit', month:'long', year:'numeric' });

  return (
    <div style={{ textAlign:'center', padding:'8px 4px' }}>
      <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: 1 }}>{time}</div>
      <div style={{ color:'#667' }}>{date} · {tz}</div>
    </div>
  );
}
