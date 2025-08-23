import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

const ROLES = ['admin','staff'];

export default function Settings(){
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name:'', role:'staff', password:'' });
  const [showInactive, setShowInactive] = useState(true);
  const [error, setError] = useState('');

  async function load(){
    setError('');
    try{
      const data = await api('/admin/users');
      setRows(data);
    }catch(e){
      setError(e?.message || 'Failed to load users');
      setRows([]);
    }
  }
  useEffect(()=>{ load() },[]);

  async function addUser(){
    if(!form.name){ alert('Name is required'); return; }
    if(!form.password){ alert('Password is required'); return; }
    try{
      await api('/admin/users', { method:'POST', body: JSON.stringify(form) });
      setForm({ name:'', role:'staff', password:'' });
      load();
    }catch(e){ alert(e.message); }
  }

  async function save(u){
    try{
      await api(`/admin/users/${u.id}`, {
        method:'PUT',
        body: JSON.stringify({ name:u.name, role:u.role })
      });
      load();
    }catch(e){ alert(e.message); }
  }

  async function setStatus(u, isActive){
    try{
      await api(`/admin/users/${u.id}/status`, {
        method:'PATCH',
        body: JSON.stringify({ is_active:isActive })
      });
      load();
    }catch(e){ alert(e.message); }
  }

  async function resetPwd(u){
    const p = prompt(`Set new password for ${u.name}:`);
    if(!p) return;
    try{
      await api(`/admin/users/${u.id}/reset-password`, {
        method:'POST',
        body: JSON.stringify({ password:p })
      });
      alert('Password updated');
    }catch(e){ alert(e.message); }
  }

  async function destroy(u){
    if(!confirm(`Delete user ${u.name}?`)) return;
    try{
      await api(`/admin/users/${u.id}`, { method:'DELETE' });
      load();
    }catch(e){ alert(e.message); }
  }

  const list = rows.filter(r => showInactive ? true : r.is_active);

  return (
    <div style={{padding:16}}>
      <h2>Settings</h2>

      {error && <div style={{color:'crimson', marginBottom:12}}>{error}</div>}

      <div className="card">
        <h3 style={{marginTop:0}}>Add User</h3>
        <div className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr auto', gap:12, alignItems:'end'}}>
          <div>
            <label className="label">Name *</label>
            <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
              {ROLES.map(r=> <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Password *</label>
            <input className="input" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          </div>
          <div>
            <button className="btn" onClick={addUser}>Add</button>
          </div>
        </div>
      </div>

      {/* Staff Menu configuration (unchanged) */}
      <div className="card" style={{marginTop:12}}>
        <h3 style={{marginTop:0}}>Staff Menu (Sidebar)</h3>
        <p style={{marginTop:0, color:'#667'}}>Choose what staff can see in the left menu. Defaults to OPD Billing, Inventory, Forms & Certificates, Appointments.</p>
        {(() => {
          const ALL = [
            ['dashboard','Dashboard'],
            ['opd-billing','OPD Billing'],
            ['patients','Patients'],
            ['procedures','Services'],
            ['inventory','Inventory'],
            ['financials','Financials'],
            ['consents','Forms & Certificates'],
            ['surgeries','Appointments'],
            ['reports','Reports'],
            ['settings','Settings'],
          ];
          const [menu, setMenu] = React.useState(
            JSON.parse(localStorage.getItem('staffMenu')||'null')
            || ['opd-billing','inventory','consents','surgeries']
          );
          function toggle(k){
            const set = new Set(menu);
            set.has(k) ? set.delete(k) : set.add(k);
            const next = Array.from(set);
            setMenu(next);
            localStorage.setItem('staffMenu', JSON.stringify(next));
            window.dispatchEvent(new Event('staffMenuChanged'));
          }
          return (
            <div className="grid" style={{gridTemplateColumns:'repeat(3, minmax(220px,1fr))', gap:8}}>
              {ALL.map(([k, label])=>(
                <label key={k} className="checkbox">
                  <input type="checkbox" checked={menu.includes(k)} onChange={()=>toggle(k)} />
                  {label}
                </label>
              ))}
            </div>
          );
        })()}
      </div>

      <div style={{display:'flex', justifyContent:'flex-end', marginTop:8}}>
        <label style={{fontSize:13, display:'flex', alignItems:'center', gap:8}}>
          <input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/>
          Show disabled
        </label>
      </div>

      <div className="card" style={{marginTop:12}}>
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Role</th><th>Created</th><th>Status</th><th style={{width:360}}></th>
            </tr>
          </thead>
          <tbody>
            {list.map(u=>(
              <tr key={u.id} className={!u.is_active ? 'row-inactive' : ''}>
                <td><input className="input" value={u.name||''} onChange={e=>{u.name=e.target.value; setRows([...rows])}}/></td>
                <td>
                  <select className="input" value={u.role||'staff'} onChange={e=>{u.role=e.target.value; setRows([...rows])}}>
                    {ROLES.map(r=> <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}</td>
                <td>
                  <span className={`badge ${u.is_active ? 'badge-green' : 'badge-grey'}`}>
                    {u.is_active ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td style={{display:'flex', gap:8}}>
                  <button className="btn" onClick={()=>save(u)}>Save</button>
                  {u.is_active
                    ? <button className="btn warn" onClick={()=>setStatus(u,false)}>Disable</button>
                    : <button className="btn success" onClick={()=>setStatus(u,true)}>Enable</button>}
                  <button className="btn" onClick={()=>resetPwd(u)}>Reset Password</button>
                  <button className="btn danger" onClick={()=>destroy(u)}>Delete</button>
                </td>
              </tr>
            ))}
            {list.length===0 && (
              <tr><td colSpan="5">No users to show.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
