import React from 'react'
import { api } from '../api.js'

export default function BillCart({ patient, visitId, items, setItems, onNeedVisit, doctorId }){

  const total = items.reduce((a,i)=>{
    const line = i.qty*i.rate;
    const disc = line * (Number(i.discount_pct||0)/100);
    return a + (line - disc);
  }, 0);

  function update(idx, patch){
    const next = items.slice(); next[idx] = {...next[idx], ...patch}; setItems(next);
  }
  function remove(idx){
    const next = items.slice(); next.splice(idx,1); setItems(next);
  }

  async function generateBill(){
    if (!doctorId) { alert('Please select a doctor first.'); return; }
    if (!patient?.patient_id || items.length===0) { alert('Select a patient & at least one service'); return; }

    const vId = await (onNeedVisit ? onNeedVisit() : visitId);
    if (!vId) return; // aborted (e.g., no doctor)

    const res = await api('/billing', {
      method:'POST',
      body: JSON.stringify({
        patient_id: patient.patient_id,
        visit_id: vId,
        items,
        payment:{ amount: total, method:'CASH' }
      })
    });
    const id = res.bill.id;

    // Browser download/preview
    const pdfRes = await api(`/billing/${id}/pdf`);
    const blob = await pdfRes.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `bill_${res.bill.bill_no.replace('/','-')}.pdf`; a.click();
    window.open(url, '_blank');
  }

  const disableGen = !doctorId || !patient?.patient_id || items.length===0;
  const doctorPicked = !!doctorId;

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>Bill</h3>
      <table>
        <thead><tr><th>Description</th><th>Eye</th><th>Qty</th><th>Rate</th><th>Disc%</th><th>Total</th><th></th></tr></thead>
        <tbody>
          {items.map((it,idx)=>{
            const line = it.qty*it.rate;
            const disc = line * (Number(it.discount_pct||0)/100);
            const tot = line - disc;
            return (
              <tr key={idx}>
                <td>{it.description}</td>
                <td>{it.eye || '-'}</td>
                <td><input className="input" style={{width:70}} type="number" value={it.qty} onChange={e=>update(idx,{qty:Number(e.target.value)})}/></td>
                <td><input className="input" style={{width:100}} type="number" value={it.rate} onChange={e=>update(idx,{rate:Number(e.target.value)})}/></td>
                <td><input className="input" style={{width:80}} type="number" value={it.discount_pct||0} onChange={e=>update(idx,{discount_pct:Number(e.target.value)})}/></td>
                <td>{tot.toFixed(2)}</td>
                <td><button className="btn outline" onClick={()=>remove(idx)}>Remove</button></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div style={{display:'flex', justifyContent:'space-between', marginTop:12}}>
        <div></div>
        <div><b>Net Payable:</b> ₹ {total.toLocaleString('en-IN',{maximumFractionDigits:2, minimumFractionDigits:2})}</div>
      </div>
      <div style={{marginTop:12, display:'flex', gap:8}}>
        <button
          className={doctorPicked ? 'btn' : 'btn outline'}
          disabled={disableGen}
          title={
            !doctorPicked ? 'Select a doctor to proceed' :
            (!patient?.patient_id ? 'Select/lookup a patient' :
            (items.length===0 ? 'Add at least one service' : ''))
          }
          onClick={generateBill}
        >
          Generate Bill (PDF)
        </button>
      </div>
    </div>
  )
}
