import React, { useEffect, useState } from 'react';
import { api } from '../api';

function Card({ title, children }){ return <div className="card"><h3 style={{marginTop:0}}>{title}</h3>{children}</div>; }

export default function Financials(){
  const [daily,setDaily]=useState([]), [monthly,setMonthly]=useState([]), [yearly,setYearly]=useState([]), [recv,setRecv]=useState([]);

  useEffect(()=>{ (async()=>{
    setDaily(await api('/reports/revenue/daily'));
    setMonthly(await api('/reports/revenue/monthly'));
    setYearly(await api('/reports/revenue/yearly'));
    setRecv(await api('/reports/receivables'));
  })() },[]);

  return (
    <div style={{padding:16}}>
      <h2>Financials</h2>
      <div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}>
        <Card title="Daily (last 60 days)">
          <table><thead><tr><th>Date</th><th>Revenue</th></tr></thead>
            <tbody>{daily.map(r=> <tr key={r.day}><td>{r.day}</td><td>₹ {Number(r.revenue).toLocaleString('en-IN')}</td></tr>)}</tbody>
          </table>
        </Card>
        <Card title="Monthly (last 24 months)">
          <table><thead><tr><th>Month</th><th>Revenue</th></tr></thead>
            <tbody>{monthly.map(r=> <tr key={r.month}><td>{r.month}</td><td>₹ {Number(r.revenue).toLocaleString('en-IN')}</td></tr>)}</tbody>
          </table>
        </Card>
        <Card title="Yearly (last 10 years)">
          <table><thead><tr><th>Year</th><th>Revenue</th></tr></thead>
            <tbody>{yearly.map(r=> <tr key={r.year}><td>{r.year}</td><td>₹ {Number(r.revenue).toLocaleString('en-IN')}</td></tr>)}</tbody>
          </table>
        </Card>
        <Card title="Receivables (Outstanding)">
          <table><thead><tr><th>Patient</th><th>Phone</th><th>Balance</th></tr></thead>
            <tbody>{recv.map(r=> <tr key={r.patient_id}><td>{r.name}</td><td>{r.mobile}</td><td>₹ {Number(r.balance).toLocaleString('en-IN')}</td></tr>)}</tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
