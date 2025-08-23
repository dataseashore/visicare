// src/pages/Surgeries.jsx  (Drop-in replacement; shows "Appointments" UI with Age->DOB logic)
import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";

/* ---------- helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");
const yyyy_mm_dd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfWeek = (d = new Date()) => { const x = new Date(d); const day = x.getDay() || 7; x.setDate(x.getDate() - (day - 1)); x.setHours(0,0,0,0); return x; };
const endOfWeek   = (d = new Date()) => { const x = startOfWeek(d); x.setDate(x.getDate()+6); x.setHours(23,59,59,0); return x; };
const toLocalISO  = (d) => `${yyyy_mm_dd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parseHM     = (hm) => { const [h,m] = hm.split(":").map(Number); return {h, m}; };
const addMin      = (d, m) => { const x = new Date(d); x.setMinutes(x.getMinutes() + m); return x; };
const onlyDigits10 = (v) => (v || "").replace(/\D/g, "").slice(0, 10);
const isMobile10 = (v) => /^\d{10}$/.test(v || "");


/* ---------- constants ---------- */
const STATUSES  = ["Scheduled", "Completed", "Cancelled", "Postponed"];
const URGENCIES = ["Planned", "Urgent", "Emergency"];
const APPT_STAT = ["SCHEDULED", "CHECKED_IN", "NO_SHOW", "DONE", "CANCELLED"];

// Working hours / slot sizes
const APPT_FROM = "10:00", APPT_TO = "17:00", APPT_STEP = 15;
const SURG_FROM = "11:00", SURG_TO = "18:00", SURG_STEP = 60;


/* ---------- slot generator (exclusive end) ---------- */
function makeSlots({ day, from = APPT_FROM, to = APPT_TO, step = APPT_STEP }) {
  const slots = [];
  const base = new Date(day || new Date());
  const {h:sh,m:sm} = parseHM(from);
  const {h:eh,m:em} = parseHM(to);
  let t = new Date(base); t.setHours(sh, sm, 0, 0);
  const end = new Date(base); end.setHours(eh, em, 0, 0);
  while (t < end) { // exclusive so last start fits inside end
    slots.push(toLocalISO(t).slice(11,16));
    t = addMin(t, step);
  }
  return slots;
}

/* ---------- busy-map helper (appointments + surgeries) ---------- */
function buildBusyMap({ appointments, surgeries, doctorId, day, step }) {
  const key = yyyy_mm_dd(new Date(day));
  const busy = new Set();

  const mark = (iso, dur) => {
    if (!iso) return;
    const d = new Date(iso);
    if (yyyy_mm_dd(d) !== key) return;
    const count = Math.max(1, Math.ceil(Number(dur || 15) / step));
    for (let i = 0; i < count; i++) busy.add(toLocalISO(addMin(d, i * step)).slice(11,16));
  };

  (appointments || [])
    .filter(a => String(a.doctor_id) === String(doctorId))
    .forEach(a => mark(a.scheduled_at, a.duration_minutes));

  (surgeries || [])
    .filter(s => String(s.doctor_id) === String(doctorId))
    .forEach(s => mark(s.scheduled_at, s.duration_minutes ?? 60)); // default 60m for surgeries

  return busy;
}

/* ---------- Age → DOB helpers ---------- */
function dobFromAge({ years=0, months=0, days=0 }) {
  const y = Number(years||0), m = Number(months||0), d = Number(days||0);
  const now = new Date();
  const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  dt.setFullYear(dt.getFullYear() - y);
  dt.setMonth(dt.getMonth() - m);
  dt.setDate(dt.getDate() - d);
  return yyyy_mm_dd(dt);
}

/* ===================================================================================== */

export default function Surgeries() {
  const [view, setView] = useState("list"); // list | day | week
  const [filters, setFilters] = useState(() => {
    const s = startOfWeek(); const e = endOfWeek();
    return {
      start: `${yyyy_mm_dd(s)}T00:00`,
      end:   `${yyyy_mm_dd(e)}T23:59`,
      doctor_id: "",
      status: "",
      urgency: "",
      day: yyyy_mm_dd(new Date())
    };
  });

  // data
  const [rows, setRows] = useState([]);          // surgeries
  const [procedures, setProcedures] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // ✅ add these
const [sQuery, setSQuery] = useState("");
const [sResults, setSResults] = useState([]);
  // surgery form
  const [form, setForm] = useState({
    patient_id: "",
    service_id: "",
    doctor_id: "",
    urgency: "Planned",
    scheduled_at: "",
    notes: "",
  });

  // quick appointment (focus of this page)
const [appt, setAppt] = useState({
  mode: "existing",        // "existing" | "new"
  phone: "",
  matchId: "",
  // new patient fields
  name: "", mobile: "", gender: "", address: "",
  dob: "",                // auto from ageYears; editable
  ageYears: "",           // <-- keep only years
  // scheduling
  patient_id: "",
  doctor_id: "",
  date: yyyy_mm_dd(new Date()),
  time: "",
  duration: 15,
  reason: ""
});


  const [foundPatients, setFoundPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // bottom-table staged edits (save button)
  const [sEdits, setSEdits] = useState({}); // { [id]: {status, urgency} }
  const [aEdits, setAEdits] = useState({}); // { [id]: {status} }

  const onChange  = (n,v)=> setForm(p=>({...p,[n]:v}));
  const onFilter  = (n,v)=> setFilters(p=>({...p,[n]:v}));
  const onAppt    = (n,v)=> setAppt(p=>({...p,[n]:v}));

  async function loadAll() {
    try {
      setLoading(true); setError("");
      const [srgs, procs, docs, appts] = await Promise.all([
        api(`/surgeries?from=${encodeURIComponent(filters.start||"")}&to=${encodeURIComponent(filters.end||"")}&doctor_id=${filters.doctor_id||""}&status=${filters.status||""}&urgency=${filters.urgency||""}`),
        api("/services?category=PROCEDURE"),
        api("/doctors"),
        api(`/appointments?from=${encodeURIComponent(filters.start||"")}&to=${encodeURIComponent(filters.end||"")}&doctor_id=${filters.doctor_id||""}`)
      ]);
      setRows(srgs || []); setProcedures(procs || []); setDoctors(docs || []); setAppointments(appts || []);
    } catch (e) { setError(e.message || "Failed to load"); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, [filters.start, filters.end, filters.doctor_id, filters.status, filters.urgency]);

  /* ---------- patient lookup (existing) ---------- */
  async function lookupByPhone(){
    const phone = onlyDigits10(appt.phone);
    onAppt("phone", phone);
    if (phone.length !== 10) { alert("Enter a 10-digit mobile number"); return; }
    try {
      const res = await api(`/patients/by-phone/${encodeURIComponent(phone)}?all=1`);
      setFoundPatients(res.patients || []);
      if ((res.patients||[]).length === 1) {
        onAppt("patient_id", res.patients[0].patient_id);
        onAppt("matchId",   res.patients[0].patient_id);
      }
    } catch {
      setFoundPatients([]); onAppt("matchId",""); onAppt("patient_id","");
      alert("No patient found for this phone.");
    }
  }

  /* ---------- new patient: Age -> DOB + create ---------- */
  // whenever age fields change, compute DOB (YYYY-MM-DD)
useEffect(() => {
  const y = Number(appt.ageYears || 0);
  if (y > 0) {
    const now = new Date();
    const jan1 = new Date(now.getFullYear() - y, 0, 1); // Jan = 0
    onAppt("dob", yyyy_mm_dd(jan1));
  } else {
    onAppt("dob", ""); // clear when empty/zero
  }
}, [appt.ageYears]);

  async function createPatientAndSelect(){
    const mobile = onlyDigits10(appt.mobile);
    onAppt("mobile", mobile);
    if (!appt.name || mobile.length !== 10) { alert("Name and 10-digit Mobile are required"); return; }

    // Choose DOB: either typed directly or computed from age fields
    const dob = appt.dob || "";

    // Same API & payload shape you already use in the current page (kept intact) :contentReference[oaicite:3]{index=3}
    const { patient } = await api("/patients/create", {
      method: "POST",
      body: JSON.stringify({
        mobile,
        name: appt.name,
        dob: dob || null,
        gender: appt.gender || null,
        address: appt.address || null
      })
    });

    onAppt("mode", "existing");
    onAppt("patient_id", patient.patient_id);
    onAppt("matchId",   patient.patient_id);
    setFoundPatients([patient]);
  }

  /* ---------- appointments CRUD ---------- */
  async function addAppointment(){
    if (!appt.patient_id || !appt.doctor_id || !appt.date || !appt.time) {
      alert("Patient, doctor, date & time are required"); return;
    }
    const scheduled_at = `${appt.date}T${appt.time}`;
    await api("/appointments", {
      method: "POST",
      body: JSON.stringify({
        patient_id: appt.patient_id,
        doctor_id: Number(appt.doctor_id),
        scheduled_at,
        duration_minutes: Number(appt.duration || 15),
        reason: appt.reason || null,
        status: "SCHEDULED"
      })
    });
    onAppt("time", ""); onAppt("reason", "");
    loadAll();
    window.dispatchEvent(new Event('appointments:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }
  async function saveApptRow(id){
    const patch = aEdits[id];
    if (!patch) return;
    await api(`/appointments/${id}`, { method:"PUT", body: JSON.stringify(patch) });
    setAEdits(e => { const x = {...e}; delete x[id]; return x; });
    loadAll();
    window.dispatchEvent(new Event('appointments:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }
  async function removeAppointment(id){
    if (!confirm("Delete appointment?")) return;
    await api(`/appointments/${id}`, { method:"DELETE" });
    loadAll();
    window.dispatchEvent(new Event('appointments:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }

  /* ---------- surgeries CRUD (unchanged) ---------- */
  async function addSurgery(){
    if (!form.patient_id || !form.service_id || !form.doctor_id || !form.scheduled_at) {
      alert("Patient, procedure, doctor, and date/time are required"); return;
    }
    const payload = {
      patient_id: String(form.patient_id).trim(),
      service_id: Number(form.service_id),
      doctor_id: Number(form.doctor_id),
      urgency: form.urgency,
      scheduled_at: form.scheduled_at,
      notes: form.notes || null,
      status: "Scheduled",
    };
    await api("/surgeries", { method: "POST", body: JSON.stringify(payload) });
    setForm({ patient_id:"", service_id:"", doctor_id:"", urgency:"Planned", scheduled_at:"", notes:"" });
    loadAll();
    window.dispatchEvent(new Event('surgeries:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }
  async function updateSurgery(id, patch){
    await api(`/surgeries/${id}`, { method:"PUT", body: JSON.stringify(patch) });
    loadAll();
    window.dispatchEvent(new Event('surgeries:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }
  async function removeSurgery(id){
    if (!confirm("Delete booking?")) return;
    await api(`/surgeries/${id}`, { method:"DELETE" });
    loadAll();
    window.dispatchEvent(new Event('surgeries:changed'));
    window.refreshHeaderStats?.();
    window.dispatchEvent(new Event('statsChanged'));
  }

  /* ---------- slot helpers ---------- */
  const dayDate  = useMemo(() => new Date(filters.day || yyyy_mm_dd(new Date())), [filters.day]);
  const dayRows  = useMemo(() => (rows||[]).filter(r => (r.scheduled_at||"").slice(0,10) === yyyy_mm_dd(dayDate)), [rows, dayDate]);
  const dayAppts = useMemo(() => (appointments||[]).filter(a => (a.scheduled_at||"").slice(0,10) === yyyy_mm_dd(dayDate)), [appointments, dayDate]);
  const weekDays = useMemo(() => { const s = startOfWeek(dayDate); return [...Array(7)].map((_,i)=>{ const d = new Date(s); d.setDate(s.getDate()+i); return d;}); }, [dayDate]);

  return (
    <div style={{ padding: 16 }}>
      <h2>Appointments</h2>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(6, minmax(130px, 1fr))", gap: 8, alignItems: "end" }}>
          <div>
            <label className="label">View</label>
            <select className="input" value={view} onChange={(e)=>setView(e.target.value)}>
              <option value="list">List</option>
              <option value="day">Day planner</option>
              <option value="week">Week planner</option>
            </select>
          </div>
          <div>
            <label className="label">From</label>
            <input className="input" type="datetime-local" value={filters.start} onChange={(e)=>onFilter("start", e.target.value)} />
          </div>
          <div>
            <label className="label">To</label>
            <input className="input" type="datetime-local" value={filters.end} onChange={(e)=>onFilter("end", e.target.value)} />
          </div>
          <div>
            <label className="label">Doctor</label>
            <select className="input" value={filters.doctor_id} onChange={(e)=>onFilter("doctor_id", e.target.value)}>
              <option value="">All</option>
              {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filters.status} onChange={(e)=>onFilter("status", e.target.value)}>
              <option value="">All</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Urgency</label>
            <select className="input" value={filters.urgency} onChange={(e)=>onFilter("urgency", e.target.value)}>
              <option value="">All</option>
              {URGENCIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* QUICK APPOINTMENT */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{marginTop:0}}>Quick Appointment</h3>
        <div style={{display:"flex", gap:12, flexWrap:"wrap", alignItems:"end"}}>
          <div>
            <label className="label">Mode</label>
            <select className="input" value={appt.mode} onChange={(e)=>onAppt("mode", e.target.value)}>
              <option value="existing">Existing patient</option>
              <option value="new">Create new patient</option>
            </select>
          </div>

{appt.mode === "existing" ? (
  <>
    <div>
  <label className="label">Patient Phone</label>
  <div style={{display:"flex", gap:6}}>
    <input
      className="input"
      placeholder="10-digit mobile"
      value={appt.phone}
      inputMode="numeric"
      maxLength={10}
      pattern="\d{10}"
      onChange={(e)=>onAppt("phone", onlyDigits10(e.target.value))}
    />
    <button className="btn" onClick={lookupByPhone} disabled={!isMobile10(appt.phone)}>
      Find
    </button>
  </div>
  {!isMobile10(appt.phone) && appt.phone ? (
    <div style={{fontSize:12, color:"#b91c1c", marginTop:4}}>Enter exactly 10 digits.</div>
  ) : null}
</div>

    <div style={{minWidth:260}}>
      <label className="label">Match</label>
      <select className="input" value={appt.matchId} onChange={(e)=>{ onAppt("matchId", e.target.value); onAppt("patient_id", e.target.value); }}>
        <option value="">— Select —</option>
        {foundPatients.map(p => (
          <option key={p.patient_id} value={p.patient_id}>{p.name} · {p.mobile} · {p.patient_id}</option>
        ))}
      </select>
    </div>
  </>
) : (
  <>
    <div>
      <label className="label">Name</label>
      <input className="input" value={appt.name} onChange={(e)=>onAppt("name", e.target.value)} />
    </div>

    <div>
      <label className="label">Mobile</label>
      <input
        className="input"
        value={appt.mobile}
        maxLength={10}
        inputMode="numeric"
        onChange={(e)=>onAppt("mobile", onlyDigits10(e.target.value))}
      />
       {!isMobile10(appt.mobile) && appt.mobile ? (
    <div style={{fontSize:12, color:"#b91c1c", marginTop:4}}>Enter exactly 10 digits.</div>
  ) : null}
    </div>

    <div>
      <label className="label">Age (Years)</label>
      <input
        className="input"
        value={appt.ageYears}
        inputMode="numeric"
        maxLength={3}
        onChange={(e)=>onAppt("ageYears", e.target.value.replace(/\D/g,''))}
      />
    </div>

    <div>
      <label className="label">DOB (auto from age; editable)</label>
      <input className="input" type="date" value={appt.dob} onChange={(e)=>onAppt("dob", e.target.value)} />
    </div>

    <div>
      <label className="label">Gender</label>
      <select className="input" value={appt.gender} onChange={(e)=>onAppt("gender", e.target.value)}>
        <option value="">—</option><option>Male</option><option>Female</option><option>Other</option>
      </select>
    </div>

    <div style={{minWidth:280}}>
      <label className="label">Address</label>
      <input className="input" value={appt.address} onChange={(e)=>onAppt("address", e.target.value)} />
    </div>

    <div style={{alignSelf:"end"}}>
      <button className="btn" onClick={createPatientAndSelect}>Create & Select</button>
    </div>
  </>
)}


          <div>
            <label className="label">Doctor</label>
            <select className="input" value={appt.doctor_id} onChange={(e)=>onAppt("doctor_id", e.target.value)}>
              <option value="">Select Doctor</option>
              {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Day</label>
            <input className="input" type="date" value={appt.date} onChange={(e)=>onAppt("date", e.target.value)} />
          </div>
          <div style={{alignSelf:'end', color:'#475569', fontSize:12}}><b>Slots:</b> 15 min (10:00–17:00)</div>
        </div>

        {/* Appointment slots (15-min, 10–17). Selected → yellow */}
        <div style={{marginTop:10}}>
          <label className="label">Pick time</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px,1fr))", gap: 6 }}>
            {makeSlots({ day: appt.date, from: APPT_FROM, to: APPT_TO, step: APPT_STEP }).map(t => {
              const busy = buildBusyMap({
                appointments: dayAppts,
                surgeries: dayRows,
                doctorId: appt.doctor_id,
                day: appt.date,
                step: APPT_STEP
              }).has(t);
              const selected = appt.time === t;
              return (
                <button
                  key={t}
                  className="btn"
                  style={{
                    opacity: busy || !appt.doctor_id ? 0.45 : 1,
                    background: selected ? "#fde047" : undefined,   // yellow
                    color: selected ? "#111" : undefined,
                    borderColor: selected ? "#f59e0b" : undefined
                  }}
                  disabled={busy || !appt.doctor_id}
                  onClick={()=>onAppt("time", t)}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <div style={{marginTop:6, color:"#556"}}>Selected: <b>{appt.time || "—"}</b></div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: "1fr 3fr auto", gap: 8, marginTop: 8 }}>
          <input className="input" placeholder="Patient ID (auto after select/create)" value={appt.patient_id} onChange={(e)=>onAppt("patient_id", e.target.value)} />
          <input className="input" placeholder="Reason / Notes" value={appt.reason} onChange={(e)=>onAppt("reason", e.target.value)} />
          <button className="btn" onClick={addAppointment}>Add Appointment</button>
        </div>
      </div>

      {/* SURGERY BOOKING (unchanged) */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{marginTop:0}}>Book Surgery (existing patient)</h3>
        <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1fr 0.8fr auto", alignItems: "end", gap: 8 }}>
          {/* search + select patient */}
          <div>
            <label className="label">Search patient</label>
            <div style={{display:'flex', gap:6}}>
              <input className="input" placeholder="Name or mobile" onChange={(e)=>setSQuery(e.target.value)} />
              <button className="btn" onClick={async()=>{ const q = (sQuery||"").trim(); if (!q) return setSResults([]); const res = await api(`/admin/patients?q=${encodeURIComponent(q)}&page=1&limit=10`); setSResults(res.rows || []); }}>Search</button>
            </div>
            <select className="input" style={{marginTop:6}} value={form.patient_id} onChange={(e)=>onChange("patient_id", e.target.value)}>
              <option value="">— Select —</option>
              {sResults.map(p => <option key={p.patient_id} value={p.patient_id}>{p.name} · {p.mobile} · {p.patient_id}</option>)}
            </select>
          </div>

          <select className="input" value={form.service_id} onChange={(e)=>onChange("service_id", e.target.value)}>
            <option value="">Select Procedure</option>
            {(procedures||[]).map(p => <option key={p.service_id || p.id || p.serviceId} value={p.service_id || p.id || p.serviceId}>{p.name}</option>)}
          </select>

          <select className="input" value={form.doctor_id} onChange={(e)=>onChange("doctor_id", e.target.value)}>
            <option value="">Select Doctor</option>
            {(doctors||[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          {/* datetime shown (read-only) so users pick from slots */}
          <div>
            <label className="label">Selected</label>
            <input className="input" type="datetime-local" value={form.scheduled_at} readOnly />
          </div>
          <select className="input" value={form.urgency} onChange={(e)=>onChange("urgency", e.target.value)}>
            {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <button className="btn" onClick={addSurgery}>Add</button>
        </div>

        {/* Surgery slots (60-min, 11–18). Selected → yellow */}
        <div style={{marginTop:10}}>
          <div className="grid" style={{gridTemplateColumns:"auto 1fr auto", alignItems:"center", gap:8}}>
            <div><label className="label">Day</label><input className="input" type="date" value={filters.day} onChange={(e)=>onFilter("day", e.target.value)} /></div>
            <div>
              <label className="label">Pick time (Doctor’s day)</label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(92px,1fr))", gap: 6 }}>
                {makeSlots({ day: filters.day, from: SURG_FROM, to: SURG_TO, step: SURG_STEP }).map(t => {
                  const busy = buildBusyMap({
                    appointments: dayAppts,
                    surgeries: dayRows,
                    doctorId: form.doctor_id,
                    day: filters.day,
                    step: SURG_STEP
                  }).has(t);
                  const value = `${filters.day}T${t}`;
                  const selected = form.scheduled_at === value;
                  return (
                    <button
                      key={t}
                      className="btn"
                      style={{
                        opacity: busy || !form.doctor_id ? 0.45 : 1,
                        background: selected ? "#fde047" : undefined,  // yellow
                        color: selected ? "#111" : undefined,
                        borderColor: selected ? "#f59e0b" : undefined
                      }}
                      disabled={busy || !form.doctor_id}
                      onClick={()=>onChange("scheduled_at", value)}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{alignSelf:'end', color:'#475569', fontSize:12}}><b>Slots:</b> 60 min (11:00–18:00)</div>
          </div>
          <textarea className="input" placeholder="Notes" value={form.notes} onChange={(e)=>onChange("notes", e.target.value)} style={{ marginTop: 8 }} />
        </div>
      </div>

      {loading && <div>Loading…</div>}
      {error && <div style={{ color: "crimson" }}>{error}</div>}

      {/* ---------- VIEWS ---------- */}
      {view === "list" && (
        <div className="card">
          <h3 style={{marginTop:0}}>Surgery Bookings</h3>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th><th>When</th><th>Patient</th><th>Procedure</th><th>Eye</th><th>Doctor</th><th>Urgency</th><th>Status</th><th>Notes</th><th></th>
              </tr>
            </thead>
            <tbody>
              {(rows||[]).map(r => {
                const rowEdit = sEdits[r.id] || {};
                const urgencyVal = rowEdit.urgency ?? (r.urgency || "Planned");
                const statusVal  = rowEdit.status  ?? r.status;
                const dirty = sEdits[r.id] && (sEdits[r.id].urgency !== undefined || sEdits[r.id].status !== undefined);
                return (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{(r.scheduled_at||"").replace("T"," ").slice(0,16)}</td>
                    <td title={r.patient_name || ""}>{r.patient_id}</td>
                    <td>{r.procedure_name || r.service_id}</td>
                    <td>{r.eye}</td>
                    <td>{r.doctor_name || r.doctor_id}</td>
                    <td>
                      <select className="input" value={urgencyVal} onChange={(e)=>setSEdits(ed=>({...ed,[r.id]:{...(ed[r.id]||{}), urgency:e.target.value}}))}>
                        {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="input" value={statusVal} onChange={(e)=>setSEdits(ed=>({...ed,[r.id]:{...(ed[r.id]||{}), status:e.target.value}}))}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{maxWidth:220, overflow:"hidden", textOverflow:"ellipsis"}} title={r.notes || ""}>{r.notes || ""}</td>
                    <td style={{whiteSpace:'nowrap', display:'flex', gap:6}}>
                      <button className="btn" disabled={!dirty} onClick={()=>{ updateSurgery(r.id, sEdits[r.id]); setSEdits(ed=>{ const x={...ed}; delete x[r.id]; return x; }); }}>Save</button>
                      <button className="btn btn-danger" onClick={()=>removeSurgery(r.id)}>Del</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h3>Appointments (range)</h3>
          <table className="table">
            <thead><tr><th>ID</th><th>When</th><th>Patient</th><th>Doctor</th><th>Reason</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {(appointments||[]).map(a => {
                const edit = aEdits[a.id] || {};
                const statusVal = edit.status ?? (a.status || "SCHEDULED");
                const dirty = aEdits[a.id] && aEdits[a.id].status !== undefined;
                return (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{(a.scheduled_at||"").replace("T"," ").slice(0,16)}</td>
                    <td title={a.patient_name || ""}>{a.patient_id}</td>
                    <td>{a.doctor_name || a.doctor_id}</td>
                    <td>{a.reason || ""}</td>
                    <td>
                      <select className="input" value={statusVal} onChange={(e)=>setAEdits(ed=>({...ed,[a.id]:{...(ed[a.id]||{}), status:e.target.value}}))}>
                        {APPT_STAT.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{whiteSpace:'nowrap', display:'flex', gap:6}}>
                      <button className="btn" disabled={!dirty} onClick={()=>saveApptRow(a.id)}>Save</button>
                      <button className="btn btn-danger" onClick={()=>removeAppointment(a.id)}>Del</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {view === "day" && (
        <div className="card" style={{ overflowX:"auto" }}>
          <h3 style={{marginTop:0}}>Day planner — {yyyy_mm_dd(dayDate)}</h3>
          <table className="table" style={{ minWidth: 920 }}>
            <thead>
              <tr>
                <th>Hour</th>
                {(doctors||[]).filter(d => filters.doctor_id ? String(d.id)===String(filters.doctor_id) : true)
                  .map(d => <th key={d.id}>{d.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...Array(12)].map((_,i) => {
                const hh = pad(8+i);
                return (
                  <tr key={hh}>
                    <td>{hh}:00</td>
                    {(doctors?.filter(d => filters.doctor_id ? String(d.id)===String(filters.doctor_id) : true) || []).map(d => {
                      const slots = dayRows.filter(r => String(r.doctor_id)===String(d.id) && (r.scheduled_at||"").slice(11,13)===hh);
                      const ap = dayAppts.filter(a => String(a.doctor_id)===String(d.id) && (a.scheduled_at||"").slice(11,13)===hh);
                      const both = [...slots, ...ap];
                      return (
                        <td key={d.id}>
                          {both.length === 0 ? <span style={{ color:"#99a" }}>—</span> :
                            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                              {both.map(s => (
                                <div key={(s.id||s.aid)+"-"+(s.scheduled_at||"")} className="pill" style={{ border:"1px solid var(--border-2)", padding:6, borderRadius:8 }}>
                                  <div style={{ fontSize:12, color:"#345" }}>
                                    {(s.procedure_name || s.reason || "—")} {s.eye ? `• ${s.eye}`:""} {s.urgency ? <>• <strong>{s.urgency}</strong></> : null}
                                  </div>
                                  <div style={{ fontSize:11, color:"#556" }}>{s.patient_id} • {s.scheduled_at?.slice(11,16) || ""}</div>
                                </div>
                              ))}
                            </div>
                          }
                        </td>
                      )
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {view === "week" && (
        <div className="card" style={{ overflowX:"auto" }}>
          <table className="table" style={{ minWidth: 920 }}>
            <thead>
              <tr>
                <th>Doctor</th>
                {weekDays.map(d => <th key={d.toDateString()}>{yyyy_mm_dd(d)}</th>)}
              </tr>
            </thead>
            <tbody>
              {(doctors||[]).map(d => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  {weekDays.map(day => {
                    const items = (rows||[]).filter(r => String(r.doctor_id)===String(d.id) && (r.scheduled_at||"").slice(0,10)===yyyy_mm_dd(day));
                    return (
                      <td key={day.toDateString()}>
                        {items.length===0 ? <span style={{ color:"#99a" }}>—</span> :
                          <ul style={{ paddingLeft:16, margin:0 }}>
                            {items.map(s => (
                              <li key={s.id} style={{ marginBottom:4 }}>
                                {s.scheduled_at.slice(11,16)} • {(s.procedure_name || "Proc")} ({s.eye}) • <strong>{s.urgency}</strong> • {s.status}
                              </li>
                            ))}
                          </ul>
                        }
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
