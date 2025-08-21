// src/pages/Surgeries.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const STATUSES = ['Scheduled','Completed','Cancelled','Postponed'];
const URGENCIES = ['Planned','Emergency'];

function yyyy_mm_dd(d){
  return new Date(d).toISOString().slice(0,10);
}
function startOfWeek(date = new Date()){
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun
  const diff = (day === 0 ? -6 : 1) - day; // make Monday start
  d.setDate(d.getDate() + diff);
  d.setHours(0,0,0,0);
  return d;
}
function endOfWeek(date = new Date()){
  const s = startOfWeek(date);
  const e = new Date(s);
  e.setDate(e.getDate()+6);
  e.setHours(23,59,59,999);
  return e;
}

export default function Surgeries() {
  const [rows, setRows] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [view, setView] = useState('list'); // list | day | week
  const [filters, setFilters] = useState(()=>{
    const s = startOfWeek(); const e = endOfWeek();
    return {
      start: yyyy_mm_dd(s)+'T00:00',
      end: yyyy_mm_dd(e)+'T23:59',
      doctor_id: '',
      status: '',
      urgency: '',
      day: yyyy_mm_dd(new Date())
    };
  });

  const [form, setForm] = useState({
    patient_id: '',
    service_id: '',
    eye: 'OU',
    doctor_id: '',
    ot_room: '',
    urgency: 'Planned',
    scheduled_at: '',
    notes: '',
  });

  function onChange(name, value) { setForm(prev => ({ ...prev, [name]: value })); }
  function onFilter(name, value){ setFilters(prev => ({ ...prev, [name]: value })); }

  async function loadAll() {
    try {
      setLoading(true); setError(null);
      const [srgs, procs, docs] = await Promise.all([
        api(`/surgeries?start=${encodeURIComponent(filters.start||'')}&end=${encodeURIComponent(filters.end||'')}&doctor_id=${filters.doctor_id||''}&status=${filters.status||''}&urgency=${filters.urgency||''}`),
        api('/services?category=PROCEDURE'),
        api('/doctors'),
      ]);
      setRows(srgs || []);
      setProcedures(procs || []);
      setDoctors(docs || []);
    } catch (e) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { loadAll(); /*eslint-disable-next-line*/ }, [filters.start, filters.end, filters.doctor_id, filters.status, filters.urgency]);

  async function add() {
    if (!form.patient_id || !form.service_id || !form.doctor_id || !form.scheduled_at) {
      alert('Patient, procedure, doctor, and date/time are required');
      return;
    }
    const payload = {
      patient_id: String(form.patient_id).trim(),
      service_id: Number(form.service_id),
      eye: form.eye,
      doctor_id: Number(form.doctor_id),
      ot_room: form.ot_room || null,
      urgency: form.urgency,
      scheduled_at: form.scheduled_at,
      notes: form.notes || null,
    };
    await api('/surgeries', { method: 'POST', body: JSON.stringify(payload) });
    setForm({ patient_id:'', service_id:'', eye:'OU', doctor_id:'', ot_room:'', urgency:'Planned', scheduled_at:'', notes:'' });
    loadAll();
  }

  async function update(id, patch){
    await api(`/surgeries/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
    loadAll();
  }

  async function removeRow(id) {
    if (!confirm('Delete booking?')) return;
    await api(`/surgeries/${id}`, { method: 'DELETE' });
    loadAll();
  }

  const doctorMap = useMemo(() => Object.fromEntries((doctors||[]).map(d => [d.id, d.name])), [doctors]);
  const procMap   = useMemo(() => Object.fromEntries((procedures||[]).map(p => [p.service_id || p.id || p.serviceId, p.name])), [procedures]);

  // ---- Planner helpers ----
  const selectedDay = useMemo(()=> new Date(filters.day || yyyy_mm_dd(new Date())), [filters.day]);
  const dayRows = useMemo(()=> (rows||[]).filter(r => (r.scheduled_at||'').slice(0,10) === yyyy_mm_dd(selectedDay)), [rows, selectedDay]);
  const weekDays = useMemo(()=>{
    const s = startOfWeek(selectedDay); return [...Array(7)].map((_,i)=>{
      const d = new Date(s); d.setDate(s.getDate()+i); return d;
    });
  }, [selectedDay]);

  return (
    <div style={{ padding: 16 }}>
      <h2>Surgeries</h2>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(6, minmax(130px, 1fr))', gap: 8, alignItems:'end' }}>
          <div>
            <label className="label">View</label>
            <select className="input" value={view} onChange={(e)=>setView(e.target.value)}>
              <option value="list">List</option>
              <option value="day">Day planner</option>
              <option value="week">Week planner</option>
            </select>
          </div>
          <div>
            <label className="label">Start</label>
            <input className="input" type="datetime-local" value={filters.start} onChange={e=>onFilter('start', e.target.value)} />
          </div>
          <div>
            <label className="label">End</label>
            <input className="input" type="datetime-local" value={filters.end} onChange={e=>onFilter('end', e.target.value)} />
          </div>
          <div>
            <label className="label">Doctor</label>
            <select className="input" value={filters.doctor_id} onChange={e=>onFilter('doctor_id', e.target.value)}>
              <option value="">All</option>
              {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filters.status} onChange={e=>onFilter('status', e.target.value)}>
              <option value="">All</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Urgency</label>
            <select className="input" value={filters.urgency} onChange={e=>onFilter('urgency', e.target.value)}>
              <option value="">All</option>
              {URGENCIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Booking form */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 0.8fr 1fr 0.6fr 1fr 0.8fr auto', alignItems: 'end', gap: 8 }}>
          <input className="input" placeholder="Patient ID" value={form.patient_id} onChange={e=>onChange('patient_id', e.target.value)} />
          <select className="input" value={form.service_id} onChange={e=>onChange('service_id', e.target.value)}>
            <option value="">Select Procedure</option>
            {(procedures||[]).map(p => <option key={p.service_id || p.id || p.serviceId} value={p.service_id || p.id || p.serviceId}>{p.name}</option>)}
          </select>
          <select className="input" value={form.eye} onChange={e=>onChange('eye', e.target.value)}>
            <option value="RE">RE</option>
            <option value="LE">LE</option>
            <option value="OU">OU</option>
          </select>
          <select className="input" value={form.doctor_id} onChange={e=>onChange('doctor_id', e.target.value)}>
            <option value="">Select Doctor</option>
            {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input className="input" placeholder="OT Room" value={form.ot_room} onChange={e=>onChange('ot_room', e.target.value)} />
          <input className="input" type="datetime-local" value={form.scheduled_at} onChange={e=>onChange('scheduled_at', e.target.value)} />
          <select className="input" value={form.urgency} onChange={e=>onChange('urgency', e.target.value)}>
            {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <button className="btn" onClick={add}>Add</button>
        </div>
        <textarea className="input" placeholder="Notes" value={form.notes} onChange={e=>onChange('notes', e.target.value)} style={{ marginTop: 8 }} />
      </div>

      {loading && <div>Loading…</div>}
      {error && <div style={{ color: 'crimson' }}>{error}</div>}

      {/* Views */}
      {view === 'list' && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>When</th>
                <th>Patient</th>
                <th>Procedure</th>
                <th>Eye</th>
                <th>Doctor</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>OT</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {(rows||[]).map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{(r.scheduled_at||'').replace('T',' ').slice(0,16)}</td>
                  <td title={r.patient_name || ''}>{r.patient_id}</td>
                  <td>{r.procedure_name || procMap[r.service_id] || r.service_id}</td>
                  <td>{r.eye}</td>
                  <td>{r.doctor_name || doctorMap[r.doctor_id] || r.doctor_id}</td>
                  <td>
                    <select className="input" value={r.urgency || 'Planned'} onChange={e=>update(r.id, { urgency: e.target.value })}>
                      {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </td>
                  <td>
                    <select className="input" value={r.status} onChange={e=>update(r.id, { status: e.target.value })}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{r.ot_room}</td>
                  <td>{r.notes}</td>
                  <td><button className="btn btn-danger" onClick={() => removeRow(r.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'day' && (
        <div className="card">
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom:8 }}>
            <div>
              <label className="label">Day</label>
              <input className="input" type="date" value={filters.day} onChange={e=>onFilter('day', e.target.value)} />
            </div>
            <div>
              <label className="label">Doctor (column)</label>
              <select className="input" value={filters.doctor_id} onChange={e=>onFilter('doctor_id', e.target.value)}>
                <option value="">All doctors</option>
                {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table className="table" style={{ minWidth: 800 }}>
              <thead>
                <tr>
                  <th style={{width:80}}>Time</th>
                  {(filters.doctor_id ? doctors.filter(d=> String(d.id)===String(filters.doctor_id)) : doctors).map(d => (
                    <th key={d.id}>{d.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...Array(12)].map((_,i)=> {
                  const hour = 8 + i; // 8AM to 8PM
                  const hh = String(hour).padStart(2,'0');
                  const timeLabel = `${hh}:00`;
                  return (
                    <tr key={hour}>
                      <td><strong>{timeLabel}</strong></td>
                      {(filters.doctor_id ? doctors.filter(d=> String(d.id)===String(filters.doctor_id)) : doctors).map(d => {
                        const slots = dayRows.filter(r => String(r.doctor_id)===String(d.id) && (r.scheduled_at||'').slice(11,13)===hh);
                        return (
                          <td key={d.id}>
                            {slots.length === 0 ? <span style={{ color:'#99a' }}>—</span> :
                              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                                {slots.map(s => (
                                  <div key={s.id} className="pill" style={{ border:'1px solid var(--border-2)', padding:6, borderRadius:8 }}>
                                    <div style={{ fontSize:12, color:'#345' }}>
                                      {s.procedure_name || procMap[s.service_id] || 'Proc'} • {s.eye} • <strong>{s.urgency}</strong>
                                    </div>
                                    <div style={{ fontSize:11, color:'#556' }}>{s.patient_id} • {s.ot_room || 'OT ?'}</div>
                                    <div style={{ display:'flex', gap:6, marginTop:4 }}>
                                      <select className="input" value={s.status} onChange={e=>update(s.id, { status: e.target.value })}>
                                        {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                                      </select>
                                      <select className="input" value={s.urgency || 'Planned'} onChange={e=>update(s.id, { urgency: e.target.value })}>
                                        {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
                                      </select>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            }
                          </td>
                        )
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'week' && (
        <div className="card" style={{ overflowX:'auto' }}>
          <table className="table" style={{ minWidth: 920 }}>
            <thead>
              <tr>
                <th>Doctor</th>
                {weekDays.map(d => <th key={d.toDateString()}>{yyyy_mm_dd(d)}</th>)}
              </tr>
            </thead>
            <tbody>
              {(doctors||[]).map(d => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  {weekDays.map(day => {
                    const items = (rows||[]).filter(r => String(r.doctor_id)===String(d.id) && (r.scheduled_at||'').slice(0,10)===yyyy_mm_dd(day));
                    return (
                      <td key={day.toDateString()}>
                        {items.length===0 ? <span style={{ color:'#99a' }}>—</span> :
                          <ul style={{ paddingLeft:16, margin:0 }}>
                            {items.map(s => (
                              <li key={s.id} style={{ marginBottom:4 }}>
                                {s.scheduled_at.slice(11,16)} • {s.procedure_name || procMap[s.service_id] || 'Proc'} ({s.eye}) • <strong>{s.urgency}</strong> • {s.status}
                              </li>
                            ))}
                          </ul>
                        }
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
