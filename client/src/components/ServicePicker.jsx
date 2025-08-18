import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

const STEPS = [
  { key: 'OPD',        label: 'OPD' },
  { key: 'Diagnostic', label: 'Diagnostic' },
  { key: 'Procedure',  label: 'Procedure' },
];

export default function ServicePicker({ onAdd }){
  const [services,setServices]=useState([]);
  const [step,setStep]=useState(0);
  const [eyeChoice,setEyeChoice]=useState({});

  useEffect(()=>{ (async()=>{ setServices(await api('/services')); })() },[]);

  const cat = STEPS[step].key;
  const list = useMemo(() => services.filter(s => s.category===cat), [services, cat]);

  function addService(s){
    const eye = s.eye_required ? (eyeChoice[s.service_id] || 'OU') : null;
    onAdd({
      service_id: s.service_id,
      description: s.name + (eye ? ` (${eye})` : ''),
      qty: 1,
      rate: Number(s.rate),
      discount_pct: 0,
      sac_code: s.sac_code || null,
      eye
    });
  }

  return (
    <div className="card">
      <div className="workflow">
        {STEPS.map((s, i)=>(
          <button
            key={s.key}
            className={`step ${i===step?'active':''}`}
            onClick={()=>setStep(i)}
            type="button"
            aria-current={i===step ? 'step' : undefined}
          >
            <span className="step-index">{i+1}</span> {s.label}
          </button>
        ))}
      </div>

      <div className="grid" style={{gridTemplateColumns:'auto auto', justifyContent:'end', marginBottom:8}}>
        <button className="btn outline" disabled={step===0} onClick={()=>setStep(p=>Math.max(p-1,0))}>Back</button>
        <button className="btn" disabled={step===STEPS.length-1} onClick={()=>setStep(p=>Math.min(p+1,STEPS.length-1))}>
          Next: {STEPS[Math.min(step+1, STEPS.length-1)].label}
        </button>
      </div>

      <div className="grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        {list.map(s => (
          <div key={s.service_id} className="tile">
            <div className="tile-title">{s.name}</div>
            <div className="tile-meta">
              <span>₹ {Number(s.rate).toLocaleString('en-IN')}</span>
              {s.sac_code ? <span className="muted">SAC {s.sac_code}</span> : <span/>}
            </div>

            {s.eye_required ? (
              <div className="pills" role="group" aria-label="Select eye">
                {['OD','OS','OU'].map(e => (
                  <button
                    key={e}
                    type="button"
                    className={`pill ${eyeChoice[s.service_id]===e ? 'active':''}`}
                    onClick={()=>setEyeChoice(prev=>({...prev, [s.service_id]: e}))}
                  >
                    {e}
                  </button>
                ))}
              </div>
            ) : <div style={{height:32}}/>}

            <div className="tile-actions">
              <button type="button" className="btn" onClick={()=>addService(s)}>Add</button>
            </div>
          </div>
        ))}
        {list.length===0 && (
          <div style={{gridColumn:'1/-1', padding:'8px 0'}}>No services under <b>{cat}</b>.</div>
        )}
      </div>
    </div>
  )
}
