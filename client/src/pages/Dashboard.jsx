import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import WidgetGrid from '../components/widgets/WidgetGrid.jsx';
function INR(n){ return `₹ ${Number(n||0).toLocaleString('en-IN')}`; }


export default function Dashboard(){
  const [day,setDay] = useState(new Date().toISOString().slice(0,10));
  const [rows,setRows] = useState([]);
  const [gross,setGross] = useState(0);
  const [disc,setDisc] = useState(0);
  const [net,setNet]   = useState(0);

  // Receivables
  const [recvTotal,setRecvTotal] = useState(0);
  const [recvList,setRecvList]   = useState([]);

  async function load(){
    const d = await api(`/dashboard?date=${day}`);
    setRows((d.rows||[]).map(r => ({
      ...r,
      __saving: false,
      __saved:  false,
      __error:  ''
    })));
    setGross(Number(d.gross||0));
    setDisc(Number(d.discount||0));
    setNet(Number(d.net||0));

    const sum = await api(`/reports/receivables/summary?date=${day}`);
    setRecvTotal(Number(sum.total||0));
    const list = await api('/reports/receivables?limit=15');
    setRecvList(list||[]);
  }
  useEffect(()=>{ load() }, [day]);

  // Recalculate line total locally when user edits
  function recalc(line){
    const qty  = Number(line.qty||0);
    const rate = Number(line.rate||0);
    const dpct = Number(line.discount_pct||0);
    const amount = qty * rate;
    const discount_amount = Math.round(amount * dpct) / 100; // keep pct basis
    const total = amount - (amount * dpct / 100);
    line.amount = amount;
    line.discount_amount = discount_amount;
    line.total = total;
  }

  function changeField(idx, field, value){
    const next = [...rows];
    next[idx] = { ...next[idx], [field]: value, __saved:false, __error:'' };
    recalc(next[idx]);
    setRows(next);
  }

  async function saveRow(idx){
    const line = rows[idx];
    try{
      const body = {
        description: line.description,
        qty: Number(line.qty||0),
        rate: Number(line.rate||0),
        discount_pct: Number(line.discount_pct||0)
      };
      const next = [...rows];
      next[idx] = { ...next[idx], __saving:true, __saved:false, __error:'' };
      setRows(next);

      await api(`/billing/items/${line.item_id}`, {
        method: 'PATCH',
        body: JSON.stringify(body)
      });

      const ok = [...rows];
      ok[idx] = { ...ok[idx], __saving:false, __saved:true, __error:'' };
      setRows(ok);
      // refresh tiles (gross/net) after a save
      const d = await api(`/dashboard?date=${day}`);
      setGross(Number(d.gross||0));
      setDisc(Number(d.discount||0));
      setNet(Number(d.net||0));
    }catch(e){
      const bad = [...rows];
      bad[idx] = { ...bad[idx], __saving:false, __saved:false, __error:'Failed' };
      setRows(bad);
      alert('Save failed');
    }
  }

  function onKeySave(e, idx){
    if(e.key === 'Enter'){
      e.preventDefault();
      saveRow(idx);
    }
  }

  const table = useMemo(()=> rows.map(r => ({...r, total:Number(r.total||0)})), [rows]);

  return (
    <div style={{padding:16}}>
      <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:12}}>
        <h2 style={{margin:0}}>Daily Summary</h2>
        <input
          className="input"
          type="date"
          value={day}
          onChange={e=>setDay(e.target.value)}
          style={{marginLeft:'auto', width:150}}
        />
        <button className="btn outline" onClick={load}>Refresh</button>
      </div>

      {/* Tiles */}
      <div className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:12}}>
        <div className="card"><div className="tile-title">Revenue (Gross)</div><div style={{fontSize:24,fontWeight:800}}>{INR(gross)}</div></div>
        <div className="card"><div className="tile-title">Discount</div><div style={{fontSize:24,fontWeight:800}}>{INR(disc)}</div></div>
        <div className="card"><div className="tile-title">Net</div><div style={{fontSize:24,fontWeight:800}}>{INR(net)}</div></div>
        <div className="card"><div className="tile-title">Receivables</div><div style={{fontSize:24,fontWeight:800}}>{INR(recvTotal)}</div></div>
      </div>

      <div className="grid" style={{gridTemplateColumns:'2fr 1fr', gap:12, marginTop:12}}>
        {/* Editable table */}
        <div className="card">
          <h3 style={{marginTop:0}}>
            Patients — {new Date(day).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
          </h3>
          <table>
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Charge Details</th>
                <th style={{width:80}}>Qty</th>
                <th style={{width:110}}>Rate</th>
                {/* Charges column removed */}
                <th style={{width:90}}>Disc %</th>
                {/* Discount column removed */}
                <th style={{width:110}}>Total</th>
                <th style={{width:90}}></th>
              </tr>
            </thead>
            <tbody>
              {table.map((line, idx) => (
                <tr key={line.item_id}>
                  <td>{line.bill_no}</td>
                  <td>{line.patient_id}</td>
                  <td>{line.name}</td>
                  <td>
                    <input
                      className="input"
                      value={line.description||''}
                      onChange={(e)=>changeField(idx,'description',e.target.value)}
                      onKeyDown={(e)=>onKeySave(e, idx)}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      value={line.qty??0}
                      onChange={(e)=>changeField(idx,'qty', Number(e.target.value||0))}
                      onKeyDown={(e)=>onKeySave(e, idx)}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      value={line.rate??0}
                      onChange={(e)=>changeField(idx,'rate', Number(e.target.value||0))}
                      onKeyDown={(e)=>onKeySave(e, idx)}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      value={line.discount_pct??0}
                      onChange={(e)=>changeField(idx,'discount_pct', Number(e.target.value||0))}
                      onKeyDown={(e)=>onKeySave(e, idx)}
                    />
                  </td>
                  <td>{INR(line.total)}</td>
                  <td style={{display:'flex', gap:8, alignItems:'center'}}>
                    <button className="btn" onClick={()=>saveRow(idx)} disabled={line.__saving}>Save</button>
                    {line.__saving && <span className="badge">Saving…</span>}
                    {line.__saved  && <span className="badge badge-green">Saved</span>}
                    {line.__error  && <span className="badge badge-red">Error</span>}
                  </td>
                </tr>
              ))}
              {table.length===0 && <tr><td colSpan="9">No data for this day.</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Pending balances list */}
        <div className="card">
          <h3 style={{marginTop:0}}>Pending Balances</h3>
          <table>
            <thead><tr><th>Patient</th><th>Phone</th><th style={{textAlign:'right'}}>Balance</th></tr></thead>
            <tbody>
              {recvList.map(r=>(
                <tr key={r.patient_id}>
                  <td>{r.name} <span style={{color:'#777'}}>({r.patient_id})</span></td>
                  <td>{r.mobile||'-'}</td>
                  <td style={{textAlign:'right'}}>{INR(r.balance)}</td>
                </tr>
              ))}
              {(!recvList||recvList.length===0) && <tr><td colSpan="3">No outstanding balances 🎉</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
