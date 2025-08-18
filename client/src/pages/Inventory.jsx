import React, { useEffect, useState } from 'react';
import { api } from '../api';

const UNITS = ['pcs','box','bottle','ml','gm','tube','strip','vial','pack','set'];

export default function Inventory(){
  const [rows,setRows]=useState([]);
  const [file,setFile]=useState(null);
  const [showInactive,setShowInactive]=useState(true);

  // Add-item form
  const [item,setItem]=useState({
    sku:'', name:'', unit:'pcs', unit_cost:0, gst_pct:0, min_level:0, qty_on_hand:0
  });

  // Quick stock entry
  const [txn,setTxn]=useState({ item_id:'', txn_type:'IN', qty:0, unit_cost:0, ref_no:'' });

  async function load(){ setRows(await api(`/inventory/items?all=1`)); }
  useEffect(()=>{ load() },[]);

  /* Upload Excel */
  async function upload(){
    if(!file) return;
    const fd = new FormData(); fd.append('file', file);
    await fetch('/inventory/upload', {
      method:'POST',
      body: fd,
      headers:{ 'Authorization': localStorage.getItem('token')?`Bearer ${localStorage.getItem('token')}`:'' }
    });
    setFile(null); load();
  }

  /* Add Item */
  async function addItem(){
    if(!item.sku.trim()) return alert('SKU is required');
    if(!item.name.trim()) return alert('Name is required');
    await api('/inventory/items', {
      method:'POST',
      body: JSON.stringify({
        ...item,
        unit_cost: Number(item.unit_cost||0),
        gst_pct: Number(item.gst_pct||0),
        min_level: Number(item.min_level||0),
        qty_on_hand: Number(item.qty_on_hand||0)
      })
    });
    setItem({ sku:'', name:'', unit:'pcs', unit_cost:0, gst_pct:0, min_level:0, qty_on_hand:0 });
    load();
  }

  /* Row actions */
  async function save(r){
    await api(`/inventory/items/${r.id}`, { method:'PUT', body: JSON.stringify(r) });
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
    if(!confirm(`Delete "${r.name}" permanently?\nAllowed only if it has no transactions.`)) return;
    try{
      await api(`/inventory/items/${r.id}`, { method:'DELETE' });
      load();
    }catch(e){
      alert(e.message || 'Cannot delete (has transactions). Disable instead.');
    }
  }

  /* Quick Stock Entry */
  async function addTxn(){
    await api('/inventory/txns', {
      method:'POST',
      body: JSON.stringify({
        ...txn, qty:Number(txn.qty||0), unit_cost:Number(txn.unit_cost||0)
      })
    });
    setTxn({ item_id:'', txn_type:'IN', qty:0, unit_cost:0, ref_no:'' });
    load();
  }

  const list = rows.filter(r => showInactive ? true : r.is_active);

  return (
    <div style={{padding:16}}>
      <h2>Inventory</h2>

      {/* Upload first */}
      <div className="card">
        <label className="label">Upload Excel (.xlsx) — columns: sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand</label>
        <div className="grid" style={{gridTemplateColumns:'1fr auto', alignItems:'center'}}>
          <input type="file" accept=".xlsx" onChange={e=>setFile(e.target.files?.[0])}/>
          <button className="btn" onClick={upload} disabled={!file}>Upload</button>
        </div>
      </div>

      {/* Add New Item */}
      <div className="card" style={{marginTop:12}}>
        <h3 style={{marginTop:0}}>Add New Item</h3>
        <div className="grid" style={{gridTemplateColumns:'1fr 2fr 1fr 1fr 1fr 1fr 1fr auto', gap:12, alignItems:'end'}}>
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
            <label className="label">GST %</label>
            <input className="input" type="number" value={item.gst_pct} onChange={e=>setItem({...item, gst_pct:e.target.value})}/>
          </div>
          <div>
            <label className="label">Min Level</label>
            <input className="input" type="number" value={item.min_level} onChange={e=>setItem({...item, min_level:e.target.value})}/>
          </div>
          <div>
            <label className="label">Opening Qty</label>
            <input className="input" type="number" value={item.qty_on_hand} onChange={e=>setItem({...item, qty_on_hand:e.target.value})}/>
          </div>
          <button className="btn" onClick={addItem}>Add Item</button>
        </div>
      </div>

      {/* Quick Stock Entry */}
      <div className="card" style={{marginTop:12}}>
        <h3 style={{marginTop:0}}>Quick Stock Entry</h3>
        <div className="grid" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr auto', alignItems:'end'}}>
          <select className="input" value={txn.item_id} onChange={e=>setTxn({...txn, item_id:e.target.value})}>
            <option value="">— Select Item —</option>
            {rows.map(r=> <option key={r.id} value={r.id}>{r.name} ({r.sku})</option>)}
          </select>
          <select className="input" value={txn.txn_type} onChange={e=>setTxn({...txn, txn_type:e.target.value})}>
            <option value="IN">IN</option><option value="OUT">OUT</option><option value="ADJUST">ADJUST</option>
          </select>
          <input className="input" type="number" placeholder="Qty" value={txn.qty} onChange={e=>setTxn({...txn, qty:e.target.value})}/>
          <input className="input" type="number" placeholder="Unit cost" value={txn.unit_cost} onChange={e=>setTxn({...txn, unit_cost:e.target.value})}/>
          <button className="btn" onClick={addTxn} disabled={!txn.item_id || !txn.qty}>Add</button>
        </div>
      </div>

      {/* Show disabled toggle */}
      <div style={{display:'flex', justifyContent:'flex-end', marginTop:8}}>
        <label style={{fontSize:13, display:'flex', alignItems:'center', gap:8}}>
          <input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/>
          Show disabled
        </label>
      </div>

      {/* Items Table */}
      <div className="card" style={{marginTop:12}}>
        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Name</th><th>Unit</th>
              <th>On Hand</th><th>Cost</th><th>GST%</th><th>Min</th><th>Value (₹)</th>
              <th>Status</th><th style={{width:300}}></th>
            </tr>
          </thead>
          <tbody>
            {list.map(r=>{
              const value = Number(r.qty_on_hand||0) * Number(r.unit_cost||0);
              return (
                <tr key={r.id} className={!r.is_active ? 'row-inactive' : ''}>
                  <td>{r.sku}</td>
                  <td><input className="input" value={r.name||''} onChange={e=>{ r.name=e.target.value; setRows([...rows]); }}/></td>
                  <td><input className="input" value={r.unit||''} onChange={e=>{ r.unit=e.target.value; setRows([...rows]); }}/></td>
                  <td><input className="input" type="number" value={r.qty_on_hand||0} onChange={e=>{ r.qty_on_hand=Number(e.target.value); setRows([...rows]); }}/></td>
                  <td><input className="input" type="number" value={r.unit_cost||0} onChange={e=>{ r.unit_cost=Number(e.target.value); setRows([...rows]); }}/></td>
                  <td><input className="input" type="number" value={r.gst_pct||0} onChange={e=>{ r.gst_pct=Number(e.target.value); setRows([...rows]); }}/></td>
                  <td><input className="input" type="number" value={r.min_level||0} onChange={e=>{ r.min_level=Number(e.target.value); setRows([...rows]); }}/></td>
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
              )
            })}
            {list.length===0 && <tr><td colSpan="10">No items yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
