import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
function INR(n){ return `₹ ${Number(n||0).toLocaleString('en-IN')}`; }

const pad = (n)=>String(n).padStart(2,'0');
const ymd = (d)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fmtNice = (d)=>d.toLocaleDateString('en-IN',{ day:'2-digit', month:'short', year:'numeric' });
const startOfWeek = (d)=>{ const x=new Date(d); const w=x.getDay()||7; x.setDate(x.getDate()-(w-1)); x.setHours(0,0,0,0); return x; };
const endOfWeek   = (d)=>{ const s=startOfWeek(d); const e=new Date(s); e.setDate(s.getDate()+6); e.setHours(23,59,59,999); return e; };
const startOfMonth= (d)=>{ const x=new Date(d.getFullYear(), d.getMonth(), 1); x.setHours(0,0,0,0); return x; };
const endOfMonth  = (d)=>{ const x=new Date(d.getFullYear(), d.getMonth()+1, 0); x.setHours(23,59,59,999); return x; };

const PERIOD_LABEL = { day:'Daily', week:'Weekly', month:'Monthly' };
function computeRange(period, dayStr){
  const base = new Date(dayStr);
  if (period==='week'){
    const s=startOfWeek(base), e=endOfWeek(base);
    const sameMonth = s.getMonth()===e.getMonth() && s.getFullYear()===e.getFullYear();
    const label = sameMonth ? `${s.getDate()}–${e.getDate()} ${s.toLocaleString('en-IN',{month:'short'})} ${s.getFullYear()}`
                            : `${fmtNice(s)} – ${fmtNice(e)}`;
    return { from: ymd(s), to: ymd(e), label };
  }
  if (period==='month'){
    const s=startOfMonth(base), e=endOfMonth(base);
    return { from: ymd(s), to: ymd(e), label: `${s.toLocaleString('en-IN',{month:'short'})} ${s.getFullYear()}` };
  }
  return { from: dayStr, to: dayStr, label: fmtNice(base) };
}

export default function Dashboard(){
  const [period,setPeriod] = useState('day');   // day | week | month
  const [day,setDay] = useState(new Date().toISOString().slice(0,10));
  const [rows,setRows] = useState([]);
  const [gross,setGross] = useState(0);
  const [disc,setDisc] = useState(0);
  const [net,setNet]   = useState(0);
  const [recvTotal,setRecvTotal] = useState(0);
  const [recvList,setRecvList]   = useState([]);

  const range = useMemo(()=>computeRange(period, day), [period, day]);

  async function load(){
    // tiles + patients
    const d = (period==='day')
      ? await api(`/dashboard?date=${range.from}`)
      : await api(`/dashboard?from=${range.from}&to=${range.to}`);
    setRows((d.rows||[]).map(r => ({ ...r, __saving:false, __saved:false, __error:'' })));
    setGross(Number(d.gross||0)); setDisc(Number(d.discount||0)); setNet(Number(d.net||0));

    // receivables
    const q = (period==='day') ? `date=${range.from}` : `from=${range.from}&to=${range.to}`;
    const sum = await api(`/reports/receivables/summary?${q}`);
    setRecvTotal(Number(sum.total||0));
    const list = await api(`/reports/receivables?${q}&limit=15`);
    setRecvList(list||[]);
  }
  useEffect(()=>{ load(); }, [period, day]);

  function recalc(line){
    const qty  = Number(line.qty||0);
    const rate = Number(line.rate||0);
    const dpct = Number(line.discount_pct||0);
    const amount = qty * rate;
    const discount_amount = Math.round(amount * dpct) / 100;
    const total = amount - (amount * dpct / 100);
    line.amount = amount; line.discount_amount = discount_amount; line.total = total;
  }
  function changeField(idx, field, value){
    const next = [...rows];
    next[idx] = { ...next[idx], [field]: value, __saved:false, __error:'' };
    recalc(next[idx]); setRows(next);
  }
  async function saveRow(idx){
    const line = rows[idx];
    try{
      const body = { description: line.description, qty:Number(line.qty||0), rate:Number(line.rate||0), discount_pct:Number(line.discount_pct||0) };
      const next = [...rows]; next[idx] = { ...next[idx], __saving:true, __saved:false, __error:'' }; setRows(next);
      await api(`/billing/items/${line.item_id}`, { method:'PATCH', body: JSON.stringify(body) });
      const ok = [...rows]; ok[idx] = { ...ok[idx], __saving:false, __saved:true, __error:'' }; setRows(ok);
      await load(); // refresh tiles + rows for the current period
    }catch(e){
      const bad = [...rows]; bad[idx] = { ...bad[idx], __saving:false, __saved:false, __error:'Failed' };
      setRows(bad); alert('Save failed');
    }
  }
  function onKeySave(e, idx){ if(e.key==='Enter'){ e.preventDefault(); saveRow(idx); } }

  const table = useMemo(()=> rows.map(r => ({...r, total:Number(r.total||0)})), [rows]);
  const heading = `${PERIOD_LABEL[period]} Summary`;
  const sub = `for ${range.label}`;

  return (
    <div style={{padding:16}}>
      <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:12}}>
        <h2 style={{margin:0}}>{heading}</h2>
        <div style={{color:'#334155'}}><b>{sub}</b></div>

        <select className="input" value={period} onChange={(e)=>setPeriod(e.target.value)} style={{marginLeft:'auto', width:160}}>
          <option value="day">Daily</option>
          <option value="week">Weekly</option>
          <option value="month">Monthly</option>
        </select>
        <input className="input" type="date" value={day} onChange={e=>setDay(e.target.value)} style={{ width:150 }} />
        <button className="btn outline" onClick={load}>Refresh</button>
      </div>

      <div className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:12}}>
        <div className="card"><div className="tile-title">Revenue (Gross)</div><div style={{fontSize:24,fontWeight:800}}>{INR(gross)}</div></div>
        <div className="card"><div className="tile-title">Discount</div><div style={{fontSize:24,fontWeight:800}}>{INR(disc)}</div></div>
        <div className="card"><div className="tile-title">Net</div><div style={{fontSize:24,fontWeight:800}}>{INR(net)}</div></div>
        <div className="card"><div className="tile-title">Receivables ({PERIOD_LABEL[period]})</div><div style={{fontSize:24,fontWeight:800}}>{INR(recvTotal)}</div></div>
      </div>

      <div className="grid" style={{gridTemplateColumns:'2fr 1fr', gap:12, marginTop:12}}>
        <div className="card">
          <h3 style={{marginTop:0}}>
            {period==='day' ? `Patients — ${range.label}` : `Patients — ${range.label}`}
          </h3>
          <table>
            <thead>
              <tr>
                <th>Bill #</th>
                {period!=='day' && <th>Bill Date</th>}
                <th>Patient ID</th>
                <th>Name</th>
                <th>Charge Details</th>
                <th style={{width:80}}>Qty</th>
                <th style={{width:110}}>Rate</th>
                <th style={{width:90}}>Disc %</th>
                <th style={{width:110}}>Total</th>
                <th style={{width:90}}></th>
              </tr>
            </thead>
            <tbody>
              {table.map((line, idx) => (
                <tr key={line.item_id}>
                  <td>{line.bill_no}</td>
                  {period!=='day' && <td>{line.bill_date}</td>}
                  <td>{line.patient_id}</td>
                  <td>{line.name}</td>
                  <td><input className="input" value={line.description||''} onChange={(e)=>changeField(idx,'description',e.target.value)} onKeyDown={(e)=>onKeySave(e, idx)} /></td>
                  <td><input className="input" type="number" value={line.qty??0} onChange={(e)=>changeField(idx,'qty', Number(e.target.value||0))} onKeyDown={(e)=>onKeySave(e, idx)} /></td>
                  <td><input className="input" type="number" value={line.rate??0} onChange={(e)=>changeField(idx,'rate', Number(e.target.value||0))} onKeyDown={(e)=>onKeySave(e, idx)} /></td>
                  <td><input className="input" type="number" value={line.discount_pct??0} onChange={(e)=>changeField(idx,'discount_pct', Number(e.target.value||0))} onKeyDown={(e)=>onKeySave(e, idx)} /></td>
                  <td>{INR(line.total)}</td>
                  <td style={{display:'flex', gap:8, alignItems:'center'}}>
                    <button className="btn" onClick={()=>saveRow(idx)} disabled={line.__saving}>Save</button>
                    {line.__saving && <span className="badge">Saving…</span>}
                    {line.__saved  && <span className="badge badge-green">Saved</span>}
                    {line.__error  && <span className="badge badge-red">Error</span>}
                  </td>
                </tr>
              ))}
              {table.length===0 && <tr><td colSpan="10">No data for this period.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Pending Balances — {PERIOD_LABEL[period]}</h3>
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
