// client/src/pages/Procedures.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

const TABS = [
  { key: 'PROCEDURE', label: 'Procedure' },
  { key: 'DIAGNOSTIC', label: 'Diagnostic' },
  { key: 'OPD',        label: 'OPD' },
  { key: 'LAB',        label: 'Lab' },
  { key: 'OPTICAL',    label: 'Opticals' },
];

export default function Procedures() {
  const [active, setActive] = useState('PROCEDURE');
  const [rows, setRows] = useState([]);
  const [showDisabled, setShowDisabled] = useState(false);

  // add form
  const [form, setForm] = useState({
    code: '', name: '', rate: 0, sac: '', eye_required: false,
  });

  async function load() {
    const list = await api(`/services?category=${active}`);
    setRows(showDisabled ? list : list.filter(r => r.active));
  }

  useEffect(() => { load(); }, [active, showDisabled]);

  async function add() {
    if (!form.code || !form.name) return;
    await api(`/services/upsert`, {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        rate: Number(form.rate || 0),
        category: active,
        active: true,
      })
    });
    setForm({ code: '', name: '', rate: 0, sac: '', eye_required: false });
    await load();
  }

  async function saveRow(r) {
    await api(`/services/upsert`, {
      method: 'POST',
      body: JSON.stringify({
        code: r.code,
        name: r.name,
        rate: Number(r.rate || 0),
        sac: r.sac || '',
        eye_required: !!r.eye_required,
        category: r.category || active,
        active: !!r.active,
        sort_order: r.sort_order ?? null,
      })
    });
    await load();
  }

  async function toggle(code) {
    await api(`/services/${encodeURIComponent(code)}/toggle`, { method: 'POST' });
    await load();
  }

  async function remove(code) {
    if (!confirm('Delete this service?')) return;
    await api(`/services/${encodeURIComponent(code)}`, { method: 'DELETE' });
    await load();
  }

  function updateRow(idx, patch) {
    const next = rows.slice();
    next[idx] = { ...next[idx], ...patch };
    setRows(next);
  }

  const headerTitle = useMemo(() => {
    const tab = TABS.find(t => t.key === active);
    return tab ? tab.label : 'Services';
  }, [active]);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="seg">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`seg-btn ${active === t.key ? 'active' : ''}`}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display:'flex', alignItems:'center', gap:8 }}>
          <label className="label" style={{ margin:0 }}>
            <input
              type="checkbox"
              checked={showDisabled}
              onChange={e => setShowDisabled(e.target.checked)}
              style={{ marginRight:8 }}
            />
            Show disabled
          </label>
        </div>
      </div>

      {/* Add new */}
      <div className="card">
        <div className="label" style={{ fontWeight:700, marginBottom:8 }}>Add {headerTitle} Service</div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr 1fr', gap: 12 }}>
          <div>
            <label className="label">Code</label>
            <input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          </div>
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Rate</label>
            <input className="input" type="number" value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} />
          </div>
          <div>
            <label className="label">SAC</label>
            <input className="input" value={form.sac} onChange={e => setForm({ ...form, sac: e.target.value })} />
          </div>
          <div>
            <label className="label">Eye Req?</label>
            <select className="input" value={form.eye_required ? 'Y' : 'N'} onChange={e => setForm({ ...form, eye_required: e.target.value === 'Y' })}>
              <option value="N">No</option>
              <option value="Y">Yes</option>
            </select>
          </div>
          <div style={{ display:'flex', alignItems:'end' }}>
            <button className="btn" onClick={add}>Add</button>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="card">
        <div className="label" style={{ fontWeight:700, marginBottom:8 }}>{headerTitle} Services</div>
        <table>
          <thead>
            <tr>
              <th style={{ width:160 }}>Code</th>
              <th>Name</th>
              <th style={{ width:160 }}>Rate</th>
              <th style={{ width:140 }}>SAC</th>
              <th style={{ width:110 }}>Eye</th>
              <th style={{ width:140 }}>Status</th>
              <th style={{ width:260 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => {
              const inactive = !r.active;
              return (
                <tr key={r.code} className={inactive ? 'row-inactive' : ''}>
                  <td>{r.code}</td>
                  <td>
                    <input className="input" value={r.name || ''} onChange={e => updateRow(idx, { name: e.target.value })} />
                  </td>
                  <td>
                    <input className="input" type="number" value={r.rate ?? 0} onChange={e => updateRow(idx, { rate: e.target.value })} />
                  </td>
                  <td>
                    <input className="input" value={r.sac || ''} onChange={e => updateRow(idx, { sac: e.target.value })} />
                  </td>
                  <td>
                    <select className="input" value={r.eye_required ? 'Y' : 'N'} onChange={e => updateRow(idx, { eye_required: e.target.value === 'Y' })}>
                      <option value="N">No</option>
                      <option value="Y">Yes</option>
                    </select>
                  </td>
                  <td>{r.active ? <span className="badge badge-green">Enabled</span> : <span className="badge badge-grey">Disabled</span>}</td>
                  <td style={{ display:'flex', gap:8 }}>
                    <button className="btn" onClick={() => saveRow(r)}>Save</button>
                    <button className="btn warn" onClick={() => toggle(r.code)}>{r.active ? 'Disable' : 'Enable'}</button>
                    <button className="btn danger" onClick={() => remove(r.code)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={7} style={{ color:'#667', padding:'16px 8px' }}>No services</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
