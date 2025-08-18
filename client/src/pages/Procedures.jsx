import React, { useEffect, useState } from 'react';
import { api } from '../api';

const CATS = ['Procedure','Diagnostic','OPD'];

export default function Procedures(){
  const [category, setCategory] = useState('Procedure');
  const [rows,setRows]=useState([]);
  const [form,setForm]=useState({ code:'', name:'', rate:0, sac_code:'', eye_required:false });
  const [showInactive,setShowInactive]=useState(true);
  const eyeFieldVisible = category !== 'OPD';

  async function load(){
    const data = await api(`/admin/services?category=${encodeURIComponent(category)}&all=1`);
    setRows(data);
  }
  useEffect(()=>{ load(); },[category]);

  async function add(){
    if(!form.code || !form.name) return alert('Code and Name required');
    await api('/admin/services', {
      method:'POST',
      body: JSON.stringify({
        ...form,
        category,
        rate: Number(form.rate||0),
        // force false for OPD
        eye_required: eyeFieldVisible ? !!form.eye_required : false
      })
    });
    setForm({ code:'', name:'', rate:0, sac_code:'', eye_required:false });
    load();
  }
  async function save(r){
    await api(`/admin/services/${r.service_id}`, {
      method:'PUT',
      body: JSON.stringify({
        name:r.name,
        rate:Number(r.rate||0),
        sac_code:r.sac_code,
        eye_required: eyeFieldVisible ? !!r.eye_required : false,
        category
      })
    });
    load();
  }
  async function enable(r){
    await api(`/admin/services/${r.service_id}/status`, { method:'PATCH', body: JSON.stringify({ is_active:true })});
    load();
  }
  async function disable(r){
    await api(`/admin/services/${r.service_id}/status`, { method:'PATCH', body: JSON.stringify({ is_active:false })});
    load();
  }
  async function destroy(r){
    if(!confirm(`Permanently delete "${r.name}"?\nAllowed only if it was never used in a bill.`)) return;
    try{
      await api(`/admin/services/${r.service_id}?hard=1`, { method:'DELETE' });
      load();
    }catch(e){
      alert(e.message || 'Cannot delete (already used). Try Disable instead.');
    }
  }

  const list = rows.filter(r => showInactive ? true : r.is_active);

  return (
    <div style={{padding:16}}>
      <h2>Procedures</h2>

      {/* Category Tabs */}
      <div className="seg">
        {CATS.map(cat => (
          <button
            key={cat}
            className={`seg-btn ${category===cat?'active':''}`}
            onClick={()=>setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Add New */}
      <div className="card" style={{marginTop:12}}>
        <div className="grid" style={{gridTemplateColumns: eyeFieldVisible ? '1fr 2fr 1fr 1fr 1fr auto' : '1fr 2fr 1fr 1fr auto', alignItems:'end'}}>
          <div>
            <label className="label">Code</label>
            <input className="input" value={form.code} onChange={e=>setForm({...form, code:e.target.value})}/>
          </div>
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          </div>
          <div>
            <label className="label">Rate</label>
            <input className="input" type="number" value={form.rate} onChange={e=>setForm({...form, rate:e.target.value})}/>
          </div>
          <div>
            <label className="label">SAC</label>
            <input className="input" value={form.sac_code} onChange={e=>setForm({...form, sac_code:e.target.value})}/>
          </div>
          {eyeFieldVisible && (
            <div>
              <label className="label">Eye Req?</label>
              <select className="input" value={form.eye_required? 'Yes':'No'} onChange={e=>setForm({...form, eye_required: e.target.value==='Yes'})}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
          )}
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      {/* Show disabled toggle */}
      <div style={{display:'flex', justifyContent:'flex-end', marginTop:8}}>
        <label style={{fontSize:13, display:'flex', alignItems:'center', gap:8}}>
          <input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/>
          Show disabled
        </label>
      </div>

      {/* Table */}
      <div className="card" style={{marginTop:12}}>
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Rate</th>
              <th>SAC</th>
              {eyeFieldVisible && <th>Eye</th>}
              <th>Status</th>
              <th style={{width:280}}></th>
            </tr>
          </thead>
          <tbody>
            {list.map(r=>(
              <tr key={r.service_id} className={!r.is_active ? 'row-inactive' : ''}>
                <td>{r.code}</td>
                <td><input className="input" value={r.name||''} onChange={e=>r.name=e.target.value}/></td>
                <td><input className="input" type="number" value={r.rate||0} onChange={e=>r.rate=Number(e.target.value)}/></td>
                <td><input className="input" value={r.sac_code||''} onChange={e=>r.sac_code=e.target.value}/></td>
                {eyeFieldVisible && (
                  <td>
                    <select className="input" value={r.eye_required? 'Yes':'No'} onChange={e=>r.eye_required=(e.target.value==='Yes')}>
                      <option>No</option><option>Yes</option>
                    </select>
                  </td>
                )}
                <td>
                  <span className={`badge ${r.is_active ? 'badge-green' : 'badge-grey'}`}>
                    {r.is_active ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td style={{display:'flex', gap:8}}>
                  <button className="btn" onClick={()=>save(r)}>Save</button>
                  {r.is_active
                    ? <button className="btn warn" onClick={()=>disable(r)}>Disable</button>
                    : <button className="btn success" onClick={()=>enable(r)}>Enable</button>}
                  <button className="btn danger" onClick={()=>destroy(r)}>Delete</button>
                </td>
              </tr>
            ))}
            {list.length===0 && (
              <tr><td colSpan={eyeFieldVisible ? 7 : 6}>No services to show.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
