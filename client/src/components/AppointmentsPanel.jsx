// src/components/AppointmentsPanel.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

export default function AppointmentsPanel({ onSelect }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('ALL');
  const [loading, setLoading] = useState(false);

  useEffect(() => { (async () => {
    setLoading(true);
    try {
      const r = await api(`/appointments?date=${date}&all=1`);
      const list = Array.isArray(r) ? r : (r.rows || r.list || []);
      setRows(Array.isArray(list) ? list : []);
    } finally { setLoading(false); }
  })(); }, [date]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(ap => {
      const name = String(ap.name || ap.patient_name || '').toLowerCase();
      const pid  = String(ap.patient_id || ap.pid || '');
      const st   = String(ap.status || '').toUpperCase();
      const okTxt = !needle || name.includes(needle) || pid.toLowerCase().includes(needle);
      const okSt  = status === 'ALL' || st === status;
      return okTxt && okSt;
    });
  }, [rows, q, status]);

  return (
    <div className="card">
      <div style={{ display:'flex', gap:12, alignItems:'end', flexWrap:'wrap' }}>
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </div>
        <div style={{ flex:1 }}>
          <label className="label">Search</label>
          <input className="input" placeholder="Patient name or ID..." value={q} onChange={e=>setQ(e.target.value)} />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="ALL">All</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ color:'#667', marginTop:8 }}>Loading…</div>
      ) : (
        <table style={{ marginTop:8 }}>
          <thead>
            <tr>
              <th style={{ width:110 }}>Time</th>
              <th>Patient</th>
              <th style={{ width:220 }}>Doctor</th>
              <th style={{ width:120 }}>Status</th>
              <th style={{ width:140 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(ap => {
              const time   = ap.time || ap.slot_time || ap.start_time || '';
              const doctor = ap.doctor_name || ap.doctor || '';
              const pid    = ap.patient_id || ap.pid;
              const pname  = ap.name || ap.patient_name || '';
              return (
                <tr key={ap.id || `${pid}-${time}`}>
                  <td>{time ? String(time).slice(0,5) : '-'}</td>
                  <td><b>{pname}</b>{pid ? ` • ${pid}` : ''}</td>
                  <td>{doctor}</td>
                  <td><span className="badge">{String(ap.status||'').toUpperCase()}</span></td>
                  <td style={{ textAlign:'right' }}>
                    <button className="btn" onClick={() => onSelect?.(ap)}>Use for Billing</button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={5} style={{ color:'#667' }}>No appointments</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
