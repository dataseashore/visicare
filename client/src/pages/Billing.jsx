import React, { useEffect, useState } from 'react'
import PatientSearch from '../components/PatientSearch.jsx'
import ServicePicker from '../components/ServicePicker.jsx'
import BillCart from '../components/BillCart.jsx'
import { api } from '../api.js'

export default function Billing(){
  const [patient,setPatient]=useState(null);
  const [visits,setVisits]=useState([]);
  const [items,setItems]=useState([]);
  const [visitId,setVisitId]=useState(null);
  const [doctors,setDoctors]=useState([]);
  const [doctorId,setDoctorId]=useState('');

  useEffect(()=>{ (async()=>{
    try{ setDoctors(await api('/doctors')) }catch{}
  })() },[]);

  function onLoaded(p,v){
    setPatient(p); setVisits(v||[]); setItems([]);
    setVisitId(v?.[0]?.id || null);
  }

  // Doctor is REQUIRED before we create a visit/bill
  async function ensureVisit(){
    if (!patient?.patient_id) return null;
    if (!doctorId) { alert('Please select a doctor before generating the bill.'); return null; }
    if (visitId) return visitId;

    const v = await api(`/patients/${patient.patient_id}/visits`, {
      method:'POST',
      body: JSON.stringify({ doctor_id: doctorId, visit_type:'OPD' })
    });
    setVisitId(v.id);
    return v.id;
  }

  return (
    <div style={{padding:16}}>
      <h2 style={{color:'var(--blue)'}}>OPD Billing</h2>
      <PatientSearch onLoaded={onLoaded}/>

      {patient && (
        <div className="grid" style={{gridTemplateColumns:'2fr 1.2fr', marginTop:12}}>
          <div className="grid" style={{gridTemplateRows:'auto auto'}}>
            <div className="card">
              <div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}>
                <div>
                  <h3 style={{marginTop:0}}>Patient</h3>
                  <div><b>{patient.name}</b> · {patient.mobile} · ID: {patient.patient_id}</div>
                </div>
                <div>
                  <label className="label">Doctor</label>
                  <select className="input" value={doctorId} onChange={e=>setDoctorId(e.target.value)}>
                    <option value="">— Select Doctor —</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{marginTop:8}}><b>History</b></div>
              <table><thead><tr><th>Date</th><th>Type</th><th>Doctor</th></tr></thead>
                <tbody>
                  {visits.map(v => (<tr key={v.id}><td>{new Date(v.visit_date).toLocaleString()}</td><td>{v.visit_type}</td><td>{v.doctor_id || '-'}</td></tr>))}
                  {visits.length===0 && <tr><td colSpan="3">No previous visits</td></tr>}
                </tbody>
              </table>
            </div>

            <ServicePicker onAdd={(it)=>setItems([...items, it])}/>
          </div>

          <BillCart
            patient={patient}
            visitId={visitId}
            items={items}
            setItems={setItems}
            onNeedVisit={ensureVisit}
            doctorId={doctorId}          
          />
        </div>
      )}
    </div>
  )
}
