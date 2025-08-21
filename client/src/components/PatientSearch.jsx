import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function PatientSearch({ onLoaded }) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [candidates, setCandidates] = useState([]); // list of patients on this phone
  const [selectedId, setSelectedId] = useState(''); // patient_id or 'NEW'

  // --- Only digits, max 10
  function handlePhoneChange(e) {
    const v = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(v);
    if (error) setError('');
    if (v.length < 10) {
      setCandidates([]);
      setSelectedId('');
      onLoaded?.(null, []);
    }
  }

  // Helpers for DOB <-> Age ----------------------------------------------
  function dobFromAge(ageStr) {
    const a = parseInt(ageStr, 10);
    if (!Number.isFinite(a) || a < 0 || a > 150) return '';
    const y = new Date().getFullYear() - a;
    // Default to Jan 1 of derived year
    return `${y}-01-01`;
  }

  function ageFromDob(dobStr) {
    if (!dobStr) return '';
    const d = new Date(dobStr);
    if (isNaN(d.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - d.getFullYear();
    const m = today.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
    return age >= 0 && age <= 150 ? String(age) : '';
  }

  // new patient form
  const [genders, setGenders] = useState([]);
  const [form, setForm] = useState({
    name: '',
    dob: '',
    age: '',
    gender: '',
    address: ''
  });

  useEffect(() => {
    (async () => {
      try { setGenders(await api('/lookups/genders')); } catch {}
    })();
  }, []);

  function onEnter(e) {
    if (e.key === 'Enter' && phone.length === 10) find();
  }

  async function find() {
    if (phone.length !== 10) {
      setError('Please enter a 10-digit phone number.');
      return;
    }
    setError(''); setLoading(true);
    setCandidates([]); setSelectedId('');
    try {
      const res = await api(`/patients/by-phone/${phone}?all=1`);
      const list = res.patients || [];
      setCandidates(list);
      if (list.length > 0) {
        setSelectedId(list[0].patient_id);
        await selectPatient(list[0].patient_id);
      } else {
        setSelectedId('NEW');
        setForm({ name: '', dob: '', age: '', gender: '', address: '' });
        onLoaded(null, []);
      }
    } catch (e) {
      setError(e.message || 'Lookup failed');
    }
    setLoading(false);
  }

  async function selectPatient(pid) {
    try {
      setError('');
      const p = candidates.find(x => x.patient_id === pid);
      const visits = await api(`/patients/${pid}/visits`);
      onLoaded(p, visits || []);
    } catch (e) {
      setError(e.message || 'Failed to load patient');
    }
  }

  async function createNew() {
    if (phone.length !== 10) {
      setError('Phone must be 10 digits.');
      return;
    }
    setError(''); setLoading(true);
    try {
      // Ensure we send a DOB — if only age present, derive one.
      const effectiveDob = form.dob || dobFromAge(form.age) || null;
      const body = { mobile: phone, name: form.name, dob: effectiveDob, gender: form.gender, address: form.address };

      const res = await api('/patients/create', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      const p = res.patient;
      setCandidates(prev => [p, ...prev]);
      setSelectedId(p.patient_id);
      onLoaded(p, res.visits || []);
    } catch (e) {
      setError(e.message || 'Failed to create patient');
    }
    setLoading(false);
  }

  const showCreate = selectedId === 'NEW';

  return (
    <div className="card">
      <div className="grid" style={{ gridTemplateColumns: '1fr auto', alignItems: 'end', gap: 8 }}>
        <div>
          <label className="label">Patient Phone</label>
          <input
            className="input"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={10}
            value={phone}
            onKeyDown={onEnter}
            onChange={handlePhoneChange}
            placeholder="Enter 10-digit phone number"
          />
        </div>
        <button className="btn" onClick={find} disabled={loading || phone.length !== 10}>
          Lookup
        </button>
      </div>

      {/* If phone has existing patients, let user pick or choose to create new */}
      {candidates.length > 0 && (
        <div className="grid" style={{ gridTemplateColumns: '1fr auto', gap: 8, marginTop: 10 }}>
          <div>
            <label className="label">Select Patient</label>
            <select
              className="input"
              value={selectedId}
              onChange={async e => {
                const val = e.target.value;
                setSelectedId(val);
                if (val !== 'NEW') await selectPatient(val);
              }}
            >
              {candidates.map(p => (
                <option key={p.patient_id} value={p.patient_id}>
                  {p.name} {p.dob ? `(${new Date(p.dob).toLocaleDateString()})` : ''}
                </option>
              ))}
              <option value="NEW">➕ Create New…</option>
            </select>
          </div>
        </div>
      )}

      {/* Create new patient form */}
      {showCreate && (
        <div className="grid" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 10, marginTop: 12 }}>
          <div>
            <label className="label">Name</label>
            <input
              className="input"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="label">DOB</label>
            <input
              className="input"
              type="date"
              value={form.dob}
              onChange={e => {
                const dob = e.target.value;
                setForm(prev => ({ ...prev, dob, age: ageFromDob(dob) }));
              }}
            />
          </div>

          <div>
            <label className="label">Age</label>
            <input
              className="input"
              type="number"
              min="0"
              max="150"
              placeholder="Years"
              value={form.age}
              onChange={e => {
                const onlyDigits = e.target.value.replace(/\D/g, '');
                const val = onlyDigits === '' ? '' : String(Math.min(150, Math.max(0, parseInt(onlyDigits, 10))));
                const derivedDob = val === '' ? '' : dobFromAge(val);
                setForm(prev => ({ ...prev, age: val, dob: derivedDob || prev.dob }));
              }}
            />
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
              If you type age, DOB is set to 01-01-(currentYear − age).
            </div>
          </div>

          <div>
            <label className="label">Gender</label>
            <select
              className="input"
              value={form.gender}
              onChange={e => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Select</option>
              {genders.map(g => (
                <option key={g.code} value={g.code}>{g.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Address</label>
            <input
              className="input"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div style={{ gridColumn: '1 / span 5', display: 'flex', gap: 8 }}>
            <button
              className="btn"
              onClick={createNew}
              disabled={loading || !form.name || phone.length !== 10}
            >
              Save New Patient
            </button>
            {candidates.length > 0 && (
              <button
                className="btn outline"
                onClick={() => { setSelectedId(candidates[0].patient_id); selectPatient(candidates[0].patient_id); }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {error && <div style={{ color: 'crimson', marginTop: 8 }}>{error}</div>}
    </div>
  );
}
