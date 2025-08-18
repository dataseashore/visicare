import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard(){
  const [date, setDate] = useState(() => {
    const d = new Date();
    const pad = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  });
  const [data, setData] = useState({
    patients:0, procedures:0, revenue:0, new_regs:0, existing_patients:0
  });
  const [err, setErr] = useState('');

  async function loadSummary(d){
    try{
      setErr('');
      const res = await api(`/dashboard/summary?date=${d}`);
      setData(res);
    }catch(e){
      setErr(e.message || 'Failed to load summary');
      setData({ patients:0, procedures:0, revenue:0, new_regs:0, existing_patients:0 });
    }
  }

  useEffect(()=>{ loadSummary(date) }, [date]);

  function printSummary(){ window.print(); }

  return (
    <div style={{padding:16}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2 style={{margin:0}}>Daily Summary</h2>
        <input
          type="date"
          className="input"
          value={date}
          onChange={e=>setDate(e.target.value)}
          style={{width:180}}
        />
      </div>

      {err && <div style={{color:'crimson', marginTop:8}}>{err}</div>}

      <div className="grid" style={{gridTemplateColumns:'repeat(4, 1fr)', marginTop:12, gap:16}}>
        <div className="card">
          <div>New Registrations</div>
          <div style={{fontSize:32, fontWeight:800}}>{data.new_regs}</div>
        </div>
        <div className="card">
          <div>Existing Patients (Visited)</div>
          <div style={{fontSize:32, fontWeight:800}}>{data.existing_patients}</div>
        </div>
        <div className="card">
          <div>Scheduled Procedures</div>
          <div style={{fontSize:32, fontWeight:800}}>{data.procedures}</div>
        </div>
        <div className="card">
          <div>Revenue (INR)</div>
          <div style={{fontSize:32, fontWeight:800}}>₹ {Number(data.revenue).toLocaleString('en-IN')}</div>
        </div>
      </div>

      <button className="btn outline" style={{marginTop:12}} onClick={printSummary}>
        Print Summary
      </button>
    </div>
  );
}
