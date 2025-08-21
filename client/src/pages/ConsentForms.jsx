// src/pages/ConsentForms.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import ConsentFormField from "../components/ConsentFormField.jsx";
import { getPdfMake } from "../utils/pdfmakeSetup.js";
import { buildDocDefinition, CONSENT_TYPES, DEFAULT_FIELDS } from "../utils/consentTemplates.js";

export default function ConsentForms() {
  const [formType, setFormType] = useState(CONSENT_TYPES[0].value);
  const [data, setData] = useState({ date: new Date().toISOString().slice(0,10) });
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const urlRef = useRef(null);

  const fields = useMemo(() => DEFAULT_FIELDS, []);

  function handleChange(name, value) {
    setData((d) => ({ ...d, [name]: value }));
  }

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

            {/* Patient details */}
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
