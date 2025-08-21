// src/pages/ConsentForms.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import ConsentFormField from "../components/ConsentFormField.jsx";
import { getPdfMake } from "../utils/pdfmakeSetup.js";
import { buildDocDefinition, CONSENT_TYPES, getFieldsFor, DOCTOR_OPTIONS } from "../utils/consentTemplates.js";
import { api } from "../api"; // existing API helper

export default function ConsentForms() {
  const [formType, setFormType] = useState(CONSENT_TYPES[0].value);
  const [data, setData] = useState({ date: new Date().toISOString().slice(0,10) });

  // preview state
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const urlRef = useRef(null);

  // attach patient state
  const [attachedPatient, setAttachedPatient] = useState(null);
  const [phoneLookup, setPhoneLookup] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [loadingAttach, setLoadingAttach] = useState(false);
  const [attachErr, setAttachErr] = useState("");

  const fields = useMemo(() => getFieldsFor(formType), [formType]);

  function handleChange(name, value) {
    setData((d) => ({ ...d, [name]: value }));
  }

  // ---- Prefill helpers ----
  function calcAgeSex(p) {
    const dob = p?.dob ? new Date(p.dob) : null;
    let age = "";
    if (dob) {
      const now = new Date();
      let years = now.getFullYear() - dob.getFullYear();
      const m = now.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) years--;
      age = String(Math.max(0, years));
    }
    const sex = (p?.gender || "").toString().trim().charAt(0).toUpperCase();
    return age && sex ? `${age}/${sex}` : (age || sex || "");
  }

  function prefillFromPatient(p) {
    if (!p) return;
    setData((d) => ({
      ...d,
      patientName: p.name ?? d.patientName,
      ageSex: calcAgeSex(p) || d.ageSex,
      patientId: p.patient_id ?? d.patientId,
      address: p.address ?? d.address,
      phone: p.mobile ?? d.phone,
    }));
  }

  async function findByPhone() {
    setAttachErr("");
    setCandidates([]);
    setAttachedPatient(null);
    if (!phoneLookup) return;
    setLoadingAttach(true);
    try {
      const res = await api(`/patients/by-phone/${encodeURIComponent(phoneLookup)}?all=1`);
      setCandidates(res?.patients || []);
      if ((res?.patients || []).length === 1) {
        // auto-attach if single match
        attach(res.patients[0]);
      } else if ((res?.patients || []).length === 0) {
        setAttachErr("No patient found for this number.");
      }
    } catch (e) {
      setAttachErr(e?.message || "Lookup failed");
    } finally {
      setLoadingAttach(false);
    }
  }

  async function attach(p) {
    setAttachedPatient(p);
    prefillFromPatient(p);
    try {
      // get recent visits to prefill doctorName if available
      const visits = await api(`/patients/${encodeURIComponent(p.patient_id)}/visits`);
      if (Array.isArray(visits) && visits[0]?.doctor_name) {
        setData((d) => ({ ...d, doctorName: visits[0].doctor_name }));
      }
    } catch {
      // best-effort only
    }
  }

  function detach() {
    setAttachedPatient(null);
  }

  // Re-apply prefill when switching form types (so visible fields keep patient info)
  useEffect(() => {
    if (attachedPatient) prefillFromPatient(attachedPatient);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formType, attachedPatient]);

  // ---- PDF preview ----
  async function regeneratePreview() {
    try {
      setLoadingPreview(true);
      const pdfMake = await getPdfMake();
      const docDef = buildDocDefinition(formType, data);
      await new Promise((resolve) => {
        pdfMake.createPdf(docDef).getBlob((blob) => {
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          setPreviewUrl(url);
          resolve();
        });
      });
    } finally {
      setLoadingPreview(false);
    }
  }

  // Debounced auto-preview on changes
  useEffect(() => {
    const t = setTimeout(() => { regeneratePreview(); }, 300);
    return () => clearTimeout(t);
  }, [formType, data]);

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  async function handleDownload() {
    const pdfMake = await getPdfMake();
    const docDef = buildDocDefinition(formType, data);
    pdfMake.createPdf(docDef).download(`${formType}_consent.pdf`);
  }

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Consent Forms</h2>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(360px, 520px) 1fr', gap: 16 }}>
        {/* LEFT: Form */}
        <div className="card">
          <div className="grid" style={{ gridTemplateColumns: '1fr', gap: 10 }}>

            {/* Form type */}
            <div>
              <label className="label">Form type</label>
              <select
                className="input"
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
              >
                {CONSENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Attach Patient - inline */}
            <div className="card" style={{ background:'#fafafa', border:'1px dashed #e2e8f0', padding:12 }}>
              <h3 style={{ margin:0, marginBottom:8, fontSize:14 }}>Attach Patient (auto-fill)</h3>

              {!attachedPatient && (
                <div className="grid" style={{ gridTemplateColumns: '1fr auto', gap: 8 }}>
                  <input
                    className="input"
                    placeholder="Enter phone number"
                    value={phoneLookup}
                    onChange={(e) => setPhoneLookup(e.target.value)}
                  />
                  <button className="btn outline" onClick={findByPhone} disabled={!phoneLookup || loadingAttach}>
                    {loadingAttach ? 'Searching…' : 'Find'}
                  </button>
                </div>
              )}

              {!attachedPatient && candidates.length > 1 && (
                <div style={{ marginTop: 8 }}>
                  <label className="label">Select patient</label>
                  <select
                    className="input"
                    defaultValue=""
                    onChange={(e) => {
                      const p = candidates.find(x => x.patient_id === e.target.value);
                      if (p) attach(p);
                    }}
                  >
                    <option value="">Choose…</option>
                    {candidates.map(p => (
                      <option key={p.patient_id} value={p.patient_id}>
                        {p.name} • {p.patient_id} • {p.mobile}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {attachErr && !attachedPatient && (
                <div style={{ color:'#b00020', fontSize:12, marginTop:6 }}>{attachErr}</div>
              )}

              {attachedPatient && (
                <div className="grid" style={{ gridTemplateColumns:'1fr auto', gap:8, marginTop:8 }}>
                  <div style={{ fontSize:13, lineHeight:1.4 }}>
                    <div><b>Attached:</b> {attachedPatient.name} ({attachedPatient.patient_id})</div>
                    <div>{attachedPatient.mobile} • {attachedPatient.address}</div>
                  </div>
                  <button className="btn outline" onClick={detach}>Detach</button>
                </div>
              )}
            </div>

            {/* Patient details - filtered per form type */}
            {fields.map((f) => {
              if (f.name === 'eye') {
                return (
                  <div key={f.name}>
                    <label className="label">{f.label || 'Eye'}</label>
                    <select
                      className="input"
                      value={data.eye || ''}
                      onChange={(e)=>handleChange('eye', e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="RE">RE</option>
                      <option value="LE">LE</option>
                      <option value="OU">OU</option>
                    </select>
                  </div>
                );
              }

              if (f.name === 'doctorName') {
                return (
                  <div key={f.name}>
                    <label className="label">{f.label || 'Doctor Name'}</label>
                    <select
                      className="input"
                      value={data.doctorName || ''}
                      onChange={(e)=>handleChange('doctorName', e.target.value)}
                    >
                      <option value="">Select</option>
                      {(DOCTOR_OPTIONS || []).map((d)=>(
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                );
              }

              const isAddress = f.name === 'address';
              return (
                <ConsentFormField
                  key={f.name}
                  label={f.label}
                  name={f.name}
                  value={data[f.name]}
                  required={f.required}
                  placeholder={f.placeholder}
                  onChange={handleChange}
                  textarea={isAddress}
                />
              );
            })}

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button className="btn" onClick={regeneratePreview} disabled={loadingPreview}>
                {loadingPreview ? 'Generating…' : 'Refresh Preview'}
              </button>
              <button className="btn" onClick={handleDownload}>
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Live PDF preview */}
        <div className="card" style={{ minHeight: '70vh' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
            <h3 style={{ margin: 0 }}>Preview</h3>
            {loadingPreview && <span style={{ fontSize: 12, color: '#667' }}>updating…</span>}
          </div>
          {previewUrl ? (
            <iframe
              title="preview"
              src={previewUrl}
              style={{ width: '100%', height: '78vh', border: '1px solid #e2e8f0', borderRadius: 8 }}
            />
          ) : (
            <div style={{ padding: 12, color: '#556' }}>Fill the form to see a live preview.</div>
          )}
        </div>
      </div>
    </div>
  );
}
