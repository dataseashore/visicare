import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const UNITS = ['pcs','box','bottle','ml','gm','tube','strip','vial','pack','set'];
const LOCS = ['OPD','OT'];

export default function Inventory(){
  const [loc, setLoc] = useState('OPD');
  const [rows, setRows] = useState([]);
  const [showInactive, setShowInactive] = useState(true);
  const [file, setFile] = useState(null);

  // Add-item form
  const [item, setItem] = useState({
    sku:'', name:'', unit:'pcs', unit_cost:0, qty_on_hand:0, expiry_date:''
  });

  // Quick stock adjust
  const [adj, setAdj] = useState({ item_id:'', direction:'IN', qty:0 });
  const [busy, setBusy] = useState(false); // for Apply button

  async function load(){ setRows(await api(`/inventory/items?location=${loc}&all=1`)); }
  useEffect(()=>{ load() }, [loc]);

  /* Upload Excel */
  async function upload(){
    if(!file) return;
    const fd = new FormData(); fd.append('file', file);
    await fetch('/inventory/upload', {
      method:'POST', body: fd,
      headers:{ 'Authorization': localStorage.getItem('token')?`Bearer ${localStorage.getItem('token')}`:'' }
    });
    setFile(null); load();
  }

  /* Add Item (for current location) */
  async function addItem(){
    if(!item.sku.trim()) return alert('SKU is required');
    if(!item.name.trim()) return alert('Name is required');
await api('/inventory/items', {
  method:'POST',
  body: JSON.stringify({
    ...item,
    location: loc,
    unit_cost: Number(item.unit_cost||0),
    qty_on_hand: Number(item.qty_on_hand||0),
    expiry_date: item.expiry_date || null 
  })
});
    setItem({ sku:'', name:'', unit:'pcs', unit_cost:0, qty_on_hand:0, expiry_date:'' });
    load();
  }

  /* Row actions */
  async function save(r){
    await api(`/inventory/items/${r.id}`, { method:'PUT', body: JSON.stringify({
      name:r.name, unit:r.unit, unit_cost:r.unit_cost, qty_on_hand:r.qty_on_hand, expiry_date:r.expiry_date
    })});
    load();
  }
  async function enable(r){
    await api(`/inventory/items/${r.id}/status`, { method:'PATCH', body: JSON.stringify({ is_active:true })});
    load();
  }
  async function disable(r){
    await api(`/inventory/items/${r.id}/status`, { method:'PATCH', body: JSON.stringify({ is_active:false })});
    load();
  }
  async function destroy(r){
    if(!confirm(`Delete "${r.name}" permanently?`)) return;
    await api(`/inventory/items/${r.id}`, { method:'DELETE' });
    load();
  }

  /* Adjust stock — optimistic update so the table reflects immediately */
  async function adjust(){
    const id = Number(adj.item_id);
    const qty = Number(adj.qty || 0);
    if(!id || !qty) return;

    const payload = { item_id: id, direction: adj.direction, qty, location: loc };

    try {
      setBusy(true);

      // Call backend
      const res = await api('/inventory/txns', {
        method:'POST',
        body: JSON.stringify(payload)
      });

      // If server returns updated item, use it; else apply a local delta
      const updated = res?.item;
      setRows(prev => prev.map(r => {
        if (r.id !== id) return r;
        if (updated && typeof updated.qty_on_hand !== 'undefined') {
          return { ...r, qty_on_hand: Number(updated.qty_on_hand) };
        }
        const delta = (payload.direction === 'IN' ? 1 : -1) * qty;
        return { ...r, qty_on_hand: Number(r.qty_on_hand || 0) + delta };
      }));
    } catch (e) {
      alert(e?.message || 'Failed to adjust stock');
    } finally {
      setBusy(false);
      setAdj({ item_id:'', direction:'IN', qty:0 });
      // Optional: pull a fresh snapshot (kept commented to avoid flicker)
      // load();
    }
  }

  const list = useMemo(()=> rows.filter(r => showInactive ? true : r.is_active), [rows, showInactive]);

  return (
    <div style={{padding:16}}>
      <h2>Inventory</h2>

      {/* location tabs */}
      <div className="card" style={{display:'flex', gap:8, alignItems:'center', flexWrap:'wrap'}}>
        <div className="seg">
          {LOCS.map(l => (
            <button key={l} className={`seg-btn ${loc===l?'active':''}`} onClick={()=>setLoc(l)}>{l}</button>
          ))}
        </div>
        <div style={{marginLeft:'auto'}}>
          <label style={{fontSize:13, display:'flex', alignItems:'center', gap:8}}>
            <input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/>
            Show disabled
          </label>
        </div>
      </div>

      {/* Upload */}
      <div className="card" style={{marginTop:12}}>
        <label className="label">Upload Excel (.xlsx) — sku, name, unit, unit_cost, qty_on_hand, location, expiry_date</label>
        <div className="grid" style={{gridTemplateColumns:'1fr auto', alignItems:'center'}}>
          <input type="file" accept=".xlsx" onChange={e=>setFile(e.target.files?.[0])}/>
          <button className="btn" onClick={upload} disabled={!file}>Upload</button>
        </div>
      </div>

      {/* Add New Item */}
      <div className="card" style={{marginTop:12}}>
        <h3 style={{marginTop:0}}>Add New Item ({loc})</h3>
        <div className="grid" style={{gridTemplateColumns:'1fr 2fr 1fr 1fr 1fr 1fr auto', gap:12, alignItems:'end'}}>
          <div>
            <label className="label">SKU *</label>
            <input className="input" value={item.sku} onChange={e=>setItem({...item, sku:e.target.value})}/>
          </div>
          <div>
            <label className="label">Name *</label>
            <input className="input" value={item.name} onChange={e=>setItem({...item, name:e.target.value})}/>
          </div>
          <div>
            <label className="label">Unit</label>
            <select className="input" value={item.unit} onChange={e=>setItem({...item, unit:e.target.value})}>
              {UNITS.map(u=> <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Unit Cost</label>
            <input className="input" type="number" value={item.unit_cost} onChange={e=>setItem({...item, unit_cost:e.target.value})}/>
          </div>
          <div>
            <label className="label">Opening Qty</label>
            <input className="input" type="number" value={item.qty_on_hand} onChange={e=>setItem({...item, qty_on_hand:e.target.value})}/>
          </div>
          <div>
            <label className="label">Expiry</label>
            <input className="input" type="date" value={item.expiry_date} onChange={e=>setItem({...item, expiry_date:e.target.value})}/>
          </div>
          <button className="btn" onClick={addItem}>Add Item</button>
        </div>
      </div>

      {/* Quick Stock Adjust */}
      <div className="card" style={{marginTop:12}}>
        <h3 style={{marginTop:0}}>Quick Stock Adjust ({loc})</h3>
        <div className="grid" style={{gridTemplateColumns:'2fr 1fr 1fr auto', alignItems:'end'}}>
          <select className="input" value={adj.item_id} onChange={e=>setAdj({...adj, item_id:Number(e.target.value)})}>
            <option value="">— Select Item —</option>
            {rows.map(r=> <option key={r.id} value={r.id}>{r.name} ({r.sku})</option>)}
          </select>
          <select className="input" value={adj.direction} onChange={e=>setAdj({...adj, direction:e.target.value})}>
            <option value="IN">IN</option>
            <option value="OUT">OUT</option>
          </select>
          <input className="input" type="number" placeholder="Qty" value={adj.qty} onChange={e=>setAdj({...adj, qty:e.target.value})}/>
          <button className="btn" onClick={adjust} disabled={busy || !adj.item_id || !adj.qty}>
            {busy ? 'Applying…' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Items Table */}
      <div className="card" style={{marginTop:12}}>
        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Name</th><th>Unit</th>
              <th>On Hand</th><th>Cost</th><th>Expiry</th><th>Value (₹)</th>
              <th>Status</th><th style={{width:300}}></th>
            </tr>
          </thead>
          <tbody>
          {list.map(r=>{
            const value = Number(r.qty_on_hand||0) * Number(r.unit_cost||0);

            // Stock-level highlight
            const stock = Number(r.qty_on_hand || 0);
            const stockStyle =
              stock === 0 ? { background:'#fde2e1' } :
              stock <= 10 ? { background:'#fff7e0' } : {};

            // Expiry highlight
            const daysToExp = r.expiry_date ? Math.ceil((new Date(r.expiry_date) - new Date()) / (1000*60*60*24)) : null;
            const expStyle = !r.expiry_date ? {} :
              daysToExp <= 0 ? { background:'#fde2e1' } :
              daysToExp <= 30 ? { background:'#fff7e0' } : {};

            return (
              <tr key={r.id} className={!r.is_active ? 'row-inactive' : ''}>
                <td>{r.sku}</td>
                <td><input className="input" value={r.name||''} onChange={e=>{ r.name=e.target.value; setRows([...rows]); }}/></td>
                <td><input className="input" value={r.unit||''} onChange={e=>{ r.unit=e.target.value; setRows([...rows]); }}/></td>
                <td style={stockStyle}>
                  <input className="input" type="number" value={r.qty_on_hand||0} onChange={e=>{ r.qty_on_hand=Number(e.target.value); setRows([...rows]); }}/>
                </td>
                <td><input className="input" type="number" value={r.unit_cost||0} onChange={e=>{ r.unit_cost=Number(e.target.value); setRows([...rows]); }}/></td>
                <td style={expStyle}>
                  <input className="input" type="date" value={r.expiry_date||''} onChange={e=>{ r.expiry_date=e.target.value; setRows([...rows]); }}/>
                </td>
                <td>₹ {value.toLocaleString('en-IN',{maximumFractionDigits:2})}</td>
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
            );
          })}
          {list.length===0 && <tr><td colSpan="10">No items in {loc}.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
