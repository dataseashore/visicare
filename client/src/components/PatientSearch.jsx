import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function PatientSearch({ onLoaded }){
  const [phone, setPhone]   = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm]     = useState({ name:'', dob:'', gender:'', address:'' });
  const [newPatient, setNewPatient] = useState(false);
  const [error, setError]   = useState('');
  const [genders, setGenders] = useState([]);

  useEffect(()=>{ (async()=>{
    try { setGenders(await api('/lookups/genders')); } catch {}
  })() },[]);

  async function search(){
    setError(''); setLoading(true);
    try {
      const res = await api(`/patients/by-phone/${phone}`);
      setNewPatient(false); onLoaded(res.patient, res.visits || []);
    } catch {
      setNewPatient(true);
      // clear the form for new registration
      setForm({ name:'', dob:'', gender:'', address:'' });
    }
    setLoading(false);
  }

  async function createNow(){
    setError(''); setLoading(true);
    try{
      const res = await api('/patients/find-or-create', {
        method:'POST',
        body: JSON.stringify({ mobile: phone, ...form })
      });
      onLoaded(res.patient, res.visits||[]); setNewPatient(false);
    }catch(e){ setError(e.message) }
    setLoading(false);
  }

  return (
    <div className="card">
      <div className="grid" style={{gridTemplateColumns:'1fr auto auto', alignItems:'end'}}>
        <div>
          <label className="label">Patient Phone</label>
          <input
            className="input"
            value={phone}
            onChange={e=>setPhone(e.target.value)}
            placeholder="Enter phone number"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'NumpadEnter') {
                e.preventDefault();
                if (!loading) search();
              }
            }}
          />
        </div>
        <button className="btn" onClick={search} disabled={loading}>Lookup</button>
        {newPatient && <button className="btn outline" onClick={createNow} disabled={loading}>Create New</button>}
      </div>

      {newPatient && (
        <div className="grid" style={{gridTemplateColumns:'2fr 1fr 1fr 2fr', marginTop:12}}>
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          </div>
          <div>
            <label className="label">DOB</label>
            <input className="input" type="date" value={form.dob} onChange={e=>setForm({...form, dob:e.target.value})}/>
          </div>
          <div>
            <label className="label">Gender</label>
            <select
              className="input"
              value={form.gender}
              onChange={e=>setForm({...form, gender:e.target.value})}
            >
              <option value="">Select</option>
              {genders.map(g => (
                <option key={g.code} value={g.code}>{g.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={e=>setForm({...form, address:e.target.value})}/>
          </div>
        </div>
      )}
      {error && <div style={{color:'crimson', marginTop:8}}>{error}</div>}
    </div>
  )
}
