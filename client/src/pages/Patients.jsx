import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Patients(){
  const [rows,setRows]=useState([]);
  const [q,setQ]=useState('');
  const [page,setPage]=useState(1);
  const [total,setTotal]=useState(0);
  const limit=20;

  async function load(){
    const res = await api(`/admin/patients?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`);
    setRows(res.rows); setTotal(res.total);
  }
  useEffect(()=>{ load() }, [q,page]);

  async function save(p){
    await api(`/admin/patients/${p.patient_id}`, { method:'PUT', body: JSON.stringify(p) });
    load();
  }

  return (
    <div style={{padding:16}}>
      <h2>Patients</h2>
      <div className="grid" style={{gridTemplateColumns:'1fr auto'}}>
        <input className="input" placeholder="Search by phone or name..." value={q} onChange={e=>{setPage(1); setQ(e.target.value)}}/>
        <div>Showing {rows.length} / {total}</div>
      </div>
      <div className="card" style={{marginTop:12}}>
        <table>
          <thead><tr>
            <th>ID</th><th>Name</th><th>Phone</th><th>Gender</th><th>DOB</th><th>Address</th><th></th>
          </tr></thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.patient_id}>
                <td>{r.patient_id}</td>
                <td><input className="input" value={r.name||''} onChange={e=>r.name=e.target.value}/></td>
                <td><input className="input" value={r.mobile||''} onChange={e=>r.mobile=e.target.value}/></td>
                <td>
                  <select className="input" value={r.gender||''} onChange={e=>r.gender=e.target.value}>
                    <option value="">Select</option>
                    <option>Female</option><option>Male</option><option>Other</option>
                  </select>
                </td>
                <td><input className="input" type="date" value={(r.dob||'').slice(0,10)} onChange={e=>r.dob=e.target.value}/></td>
                <td><input className="input" value={r.address||''} onChange={e=>r.address=e.target.value}/></td>
                <td><button className="btn" onClick={()=>save(r)}>Save</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{display:'flex', gap:8, marginTop:8}}>
          <button className="btn outline" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Prev</button>
          <button className="btn outline" disabled={(page*limit)>=total} onClick={()=>setPage(p=>p+1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
