// client/src/pages/Documents.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';

const FORMAT_OPTS = ['PDF', 'DOCX'];

export default function Documents() {
  /* ------------ patient search ------------- */
  const [phone, setPhone] = useState('');
  const [patients, setPatients] = useState([]);
  const [patient, setPatient] = useState(null);

  async function lookup() {
    if (!phone?.trim()) { alert('Enter a phone number'); return; }
    try {
      const resp = await api(`/patients/by-phone/${encodeURIComponent(phone)}?all=1`);
      const list = Array.isArray(resp) ? resp : (resp?.patients || resp?.rows || resp?.data || []);
      const safe = Array.isArray(list) ? list : [];
      setPatients(safe);
      setPatient(safe.length ? safe[0] : null);
    } catch (err) {
      console.error('Patient lookup failed:', err);
      alert('Patient lookup failed');
      setPatients([]); setPatient(null);
    }
  }

  /* ------------ templates / doctors / services ------------- */
  const [templates, setTemplates] = useState([]);   // [{key,label,filename}]
  const [tplKey, setTplKey] = useState('');
  const [format, setFormat] = useState('PDF');

  const [doctors, setDoctors] = useState([]);
  const [diagnostics, setDiagnostics] = useState([]); // DIAGNOSTIC services
  const [procedures, setProcedures] = useState([]);   // PROCEDURE services

  useEffect(() => {
    (async () => {
      try { setTemplates(await api('/documents/templates')); } catch {}
      try { setDoctors(await api('/doctors')); } catch {}
      try { setDiagnostics(await api('/services?category=DIAGNOSTIC')); } catch {}
      try { setProcedures(await api('/services?category=PROCEDURE')); } catch {}
    })();
  }, []);

  /* ------------ attendant certificate extra form ------------- */
  const todayStr = new Date().toISOString().slice(0,10); // yyyy-mm-dd
  const [form, setForm] = useState({
    attendant_name: '',
    attendant_relation: 'S/O', // S/O or D/O
    attendant_guardian: '',
    attendant_address: '',
    opd_no: '',
    doctor_id: '',
    diagnosis_id: '',
    procedure_id: '',
    date: todayStr,
  });

  // keep phone box in sync with selected patient
  useEffect(() => { if (patient) setPhone(patient.mobile || ''); }, [patient]);

  const isAttendantCert = useMemo(() => {
    const t = templates.find(t => t.key === tplKey);
    return t ? (/attendant/i.test(t.key) || /attendant/i.test(t.label)) : false;
  }, [tplKey, templates]);

  /* ------------ preview / generate ------------- */
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const frameRef = useRef(null);

  function buildPayload(reqFormat) {
    // enrich form with display names (server can use either ids or names)
    const docObj = doctors.find(d => String(d.id) === String(form.doctor_id));
    const diagObj = diagnostics.find(s => String(s.id) === String(form.diagnosis_id));
    const procObj = procedures.find(s => String(s.id) === String(form.procedure_id));

    return {
      patient_id: patient?.patient_id,
      format: reqFormat,
      form: {
        ...form,
        doctor_name: docObj?.name || '',
        diagnosis_name: diagObj?.name || '',
        procedure_name: procObj?.name || '',
        patient_name: patient?.name || '',
        patient_id: patient?.patient_id || '',
        patient_mobile: patient?.mobile || ''
      }
    };
  }

  async function requestDoc(reqFormat, { isPreview } = { isPreview: false }) {
    if (!patient?.patient_id) { alert('Please select a patient'); return; }
    if (!tplKey) { alert('Please select a document'); return; }

    setBusy(true); if (isPreview) setPreviewUrl('');

    try {
      const res = await fetch(`/documents/preview/${encodeURIComponent(tplKey)}`, {
        method: 'POST',
        headers: {
          'Content-Type':'application/json',
          'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : ''
        },
        body: JSON.stringify(buildPayload(reqFormat))
      });

      if (!res.ok) {
        const msg = await res.text();
        alert(msg || 'Failed');
        return;
      }

      const ct = res.headers.get('Content-Type') || '';
      const blob = await res.blob();

      if (isPreview) {
        // Expect application/pdf when LibreOffice is installed
        if (/pdf/i.test(ct)) {
          const url = URL.createObjectURL(blob);
          setPreviewUrl(url);
          setTimeout(() => frameRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
        } else {
          // No LibreOffice: inform and offer download fallback
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'document.docx';
          a.click();
          URL.revokeObjectURL(a.href);
          alert('Preview requires LibreOffice on the server. Downloaded DOCX instead.');
        }
        return;
      }

      // Generate & Print: honour chosen format
      const filename = /pdf/i.test(ct) ? 'document.pdf'
                     : (/officedocument|docx/i.test(ct) ? 'document.docx' : 'document.bin');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      alert('Failed to generate');
    } finally {
      setBusy(false);
    }
  }

  const onPreview = () => requestDoc('PDF', { isPreview: true });   // always preview as PDF
  const onGenerate = () => requestDoc(format, { isPreview: false }); // download chosen format

  /* ------------ UI ------------- */
  return (
    <div style={{ padding: 16 }}>
      <h2>Documents</h2>

      {/* Patient + Template Select */}
      <div className="card">
        <h3 style={{marginTop:0}}>Select Patient & Document</h3>
        <div className="grid" style={{ gridTemplateColumns:'2fr auto' }}>
          <div>
            <label className="label">Patient Phone</label>
            <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} />
          </div>
          <div style={{alignSelf:'end'}}>
            <button className="btn" onClick={lookup}>Lookup</button>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns:'1fr 1fr 1fr', gap: 12, marginTop: 10 }}>
          <div>
            <label className="label">Select Patient</label>
            <select
              className="input"
              value={patient ? String(patient.patient_id) : ''}
              onChange={e => {
                const sel = (patients || []).find(p => String(p.patient_id) === e.target.value) || null;
                setPatient(sel);
              }}
            >
              <option value="">— Select —</option>
              {(patients || []).map(p => (
                <option key={String(p.patient_id)} value={String(p.patient_id)}>
                  {p.name}{p.dob ? ` (${p.dob})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Document</label>
            <select className="input" value={tplKey} onChange={e=>setTplKey(e.target.value)}>
              <option value="">— Select —</option>
               {templates.map(t => (
                <option key={t.key} value={t.key}>{t.label}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="label">Format</label>
            <select className="input" value={format} onChange={e=>setFormat(e.target.value)}>
              {FORMAT_OPTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        {patient && (
          <div style={{marginTop:8, fontSize:13, color:'#444'}}>
            <b>{patient.name}</b> • {patient.mobile} • ID: {patient.patient_id}
          </div>
        )}
      </div>

      {/* Extra fields only for Attendant Certificate */}
      {isAttendantCert && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{marginTop:0}}>Attendant Certificate Details</h3>

          <div className="grid" style={{gridTemplateColumns:'1.5fr 0.5fr 1.5fr 2fr', gap: 12}}>
            <div>
              <label className="label">Name of Attendant</label>
              <input className="input" value={form.attendant_name}
                     onChange={e=>setForm({...form, attendant_name: e.target.value})}/>
            </div>
            <div>
              <label className="label">Relation</label>
              <select className="input" value={form.attendant_relation}
                      onChange={e=>setForm({...form, attendant_relation: e.target.value})}>
                <option value="S/O">S/O</option>
                <option value="D/O">D/O</option>
              </select>
            </div>
            <div>
              <label className="label">Guardian Name</label>
              <input className="input" placeholder="Father/Mother Name"
                     value={form.attendant_guardian}
                     onChange={e=>setForm({...form, attendant_guardian: e.target.value})}/>
            </div>
            <div>
              <label className="label">R/O (Address)</label>
              <input className="input" value={form.attendant_address}
                     onChange={e=>setForm({...form, attendant_address: e.target.value})}/>
            </div>
          </div>

          <div className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr', gap: 12, marginTop: 10}}>
            <div>
              <label className="label">Patient Name</label>
              <input className="input" value={patient?.name || ''} disabled />
            </div>
            <div>
              <label className="label">OPD No.</label>
              <input className="input" value={form.opd_no}
                     onChange={e=>setForm({...form, opd_no:e.target.value})}/>
            </div>
            <div>
              <label className="label">Ref No.</label>
              <input className="input" value="Auto at print" disabled />
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date}
                     onChange={e=>setForm({...form, date:e.target.value})}/>
            </div>
          </div>

          <div className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr', gap: 12, marginTop: 10}}>
            <div>
              <label className="label">Doctor</label>
              <select className="input" value={form.doctor_id}
                      onChange={e=>setForm({...form, doctor_id:e.target.value})}>
                <option value="">— Select —</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Diagnosis</label>
              <select className="input" value={form.diagnosis_id}
                      onChange={e=>setForm({...form, diagnosis_id:e.target.value})}>
                <option value="">— Select —</option>
                {diagnostics.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Procedure</label>
              <select className="input" value={form.procedure_id}
                      onChange={e=>setForm({...form, procedure_id:e.target.value})}>
                <option value="">— Select —</option>
                {procedures.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Patient Mobile</label>
              <input className="input" value={patient?.mobile || ''} disabled />
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="card" style={{ marginTop: 12 }}>
        <div style={{display:'flex', gap:12, justifyContent:'flex-end', flexWrap:'wrap'}}>
          <button className="btn outline" onClick={onPreview} disabled={!patient || !tplKey || busy}>
            {busy ? 'Working…' : 'Preview'}
          </button>
          <button className="btn" onClick={onGenerate} disabled={!patient || !tplKey || busy}>
            {busy ? 'Generating…' : 'Generate & Print'}
          </button>
        </div>
      </div>

      {/* Inline Preview (PDF) */}
      {previewUrl && (
        <div className="card" style={{marginTop:12}} ref={frameRef}>
          <h3 style={{marginTop:0}}>Preview</h3>
          <iframe title="preview" src={previewUrl}
                  style={{width:'100%', height:'80vh', border:'1px solid #e2e8f0'}} />
        </div>
      )}
    </div>
  );
}
