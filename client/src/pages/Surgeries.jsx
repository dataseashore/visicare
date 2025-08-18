import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Surgeries(){
  const [rows,setRows]=useState([]);
  const [form,setForm]=useState({ patient_id:'', service_id:'', eye:'OU', doctor_id:'', ot_room:'', scheduled_at:'', notes:'' });
  const [procedures,setProcedures]=useState([]), [doctors,setDoctors]=useState([]);

  async function load(){
    setRows(await api('/surgeries'));
    setProcedures(await api('/admin/services?category=Procedure'));
    setDoctors(await api('/doctors'));
  }
  useEffect(()=>{ load() },[]);

  async function add(){
    if(!form.patient_id || !form.service_id || !form.doctor_id || !form.scheduled_at) return alert('Patient, procedure, doctor, date/time are required');
    await api('/surgeries', { method:'POST', body: JSON.stringify(form) });
    setForm({ patient_id:'', service_id:'', eye:'OU', doctor_id:'', ot_room:'', scheduled_at:'', notes:'' });
    load();
  }
  async function update(r){ await api(`/surgeries/${r.id}`, { method:'PUT', body: JSON.stringify(r) }); load(); }
  async function remove(r){ if(!confirm('Delete booking?')) return; await api(`/surgeries/${r.id}`, { method:'DELETE' }); load(); }

  return (
    <div style={{padding:16}}>
      <h2>Surgeries (Booking & Schedule)</h2>

      <div className="card">
        <div className="grid" style={{gridTemplateColumns:'1fr 1fr 0.6fr 1fr 0.8fr 1fr auto', alignItems:'end'}}>
          <input className="input" placeholder="Patient ID (search by phone first on OPD)" value={form.patient_id} onChange={e=>setForm({...form, patient_id:e.target.value})}/>
          <select className="input" value={form.service_id} onChange={e=>setForm({...form, service_id:e.target.value})}>
            <option value="">— Procedure —</option>
            {procedures.map(p=> <option key={p.service_id} value={p.service_id}>{p.name}</option>)}
          </select>
          <select className="input" value={form.eye} onChange={e=>setForm({...form, eye:e.target.value})}>
            <option>OD</option><option>OS</option><option>OU</option>
          </select>
          <select className="input" value={form.doctor_id} onChange={e=>setForm({...form, doctor_id:e.target.value})}>
            <option value="">— Doctor —</option>
            {doctors.map(d=> <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input className="input" placeholder="OT Room" value={form.ot_room} onChange={e=>setForm({...form, ot_room:e.target.value})}/>
          <input className="input" type="datetime-local" value={form.scheduled_at} onChange={e=>setForm({...form, scheduled_at:e.target.value})}/>
          <button className="btn" onClick={add}>Book</button>
        </div>
      </div>

      <div className="card" style={{marginTop:12}}>
        <table>
          <thead><tr><th>Date/Time</th><th>Patient</th><th>Procedure</th><th>Eye</th><th>Doctor</th><th>OT</th><th>Status</th><th>Notes</th><th></th></tr></thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td><input className="input" type="datetime-local" value={r.scheduled_at?.slice(0,16)} onChange={e=>r.scheduled_at=e.target.value}/></td>
                <td>{r.patient_name} ({r.patient_id})</td>
                <td>{r.procedure_name}</td>
                <td>
                  <select className="input" value={r.eye} onChange={e=>r.eye=e.target.value}>
                    <option>OD</option><option>OS</option><option>OU</option>
                  </select>
                </td>
                <td>{r.doctor_name}</td>
                <td><input className="input" value={r.ot_room||''} onChange={e=>r.ot_room=e.target.value}/></td>
                <td>
                  <select className="input" value={r.status} onChange={e=>r.status=e.target.value}>
                    <option>Scheduled</option><option>Completed</option><option>Cancelled</option><option>Postponed</option>
                  </select>
                </td>
                <td><input className="input" value={r.notes||''} onChange={e=>r.notes=e.target.value}/></td>
                <td style={{display:'flex', gap:6}}>
                  <button className="btn" onClick={()=>update(r)}>Save</button>
                  <button className="btn outline" onClick={()=>remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
