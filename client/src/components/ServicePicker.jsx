// src/components/ServicePicker.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

// Match Procedures page naming & order
const TABS = [
  { key: 'OPD',  label: 'OPD + Investigation' }, // Investigation = Diagnostic
  { key: 'PROC', label: 'Procedure' },
  { key: 'LAB',  label: 'Clinical Lab' },        // renamed from "Lab"
  { key: 'OPT',  label: 'Opticals' },
  { key: 'INV',  label: 'Inventory' },           // kept as requested
];

const INV_LOCS = ['OPD', 'OT'];

export default function ServicePicker({
  onAdd,
  refreshKey,               // 🔁 bump this after bill to reload tiles
  hideSearch = false,

  // inventory orchestration from parent (optional)
  inventoryLocation,         // e.g. "OPD"
  onInventoryLocationChange, // fn(newLoc)
  inventoryItems,            // list already fetched by parent (optional)
}) {
  const [tab, setTab] = useState('OPD');

  // ------- services data per tab -------
  const [opd, setOpd]   = useState([]);
  const [diag, setDiag] = useState([]);
  const [proc, setProc] = useState([]);
  const [lab,  setLab ] = useState([]);
  const [opt,  setOpt ] = useState([]);

  const [q, setQ] = useState('');

  // load all services; re-run when refreshKey changes
  useEffect(() => {
    (async () => {
      try { setOpd(await api('/services?category=OPD')); } catch {}
      try { setDiag(await api('/services?category=DIAGNOSTIC')); } catch {}
      try { setProc(await api('/services?category=PROCEDURE')); } catch {}
      try { setLab(await api('/services?category=LAB')); } catch {}
      try { setOpt(await api('/services?category=OPTICAL')); } catch {}
    })();
  }, [refreshKey]);

  // ------- inventory (local fallback when parent not wiring it) -------
  const [localInvLoc, setLocalInvLoc] = useState('OPD');
  const [localInv, setLocalInv] = useState([]);
  const effInvLoc = inventoryLocation ?? localInvLoc; // effective location

  async function loadLocalInventory(loc) {
    if (!loc) { setLocalInv([]); return; }
    try {
      const list = await api(`/inventory/items?location=${loc}&all=1`);
      setLocalInv((list || []).filter(x => x.is_active !== false));
    } catch {
      setLocalInv([]);
    }
  }

  // reload inventory when location or refreshKey changes
  useEffect(() => {
    if (!inventoryItems) loadLocalInventory(effInvLoc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effInvLoc, refreshKey]);

  const invList = inventoryItems ?? localInv;

  // ------- helpers -------
  function addServiceRow(svc, qty = 1, rate = svc.rate) {
    onAdd?.({
      service_id: svc.id || null,
      description: svc.name,
      qty: Number(qty || 1),
      rate: Number(rate || 0),
      discount_pct: 0,
      eye: svc.eye || '-',
    });
  }

  function addInventoryRow(it, qty, rate) {
    onAdd?.({
      service_id: null,
      description: `Consumable - ${it.name}`,
      qty: Number(qty || 1),
      rate: Number(rate ?? it.unit_cost ?? 0),
      discount_pct: 0,
      eye: '-',
      inv_item_id: it.id,
      inv_location: effInvLoc,
    });
  }

  // search / filter for service tabs
  const filterByQ = (list) => {
    if (!q.trim()) return list;
    const qq = q.toLowerCase();
    return list.filter(
      x =>
        String(x.name || '').toLowerCase().includes(qq) ||
        String(x.code || '').toLowerCase().includes(qq)
    );
  };

  const stockPill = (onhand) => {
    const n = Number(onhand || 0);
    let bg = '#eef6ff', color = '#0b5ed7'; // normal
    if (n === 0)       { bg = '#fee2e2'; color = '#b91c1c'; }     // red
    else if (n <= 10)  { bg = '#fef3c7'; color = '#b45309'; }     // amber
    return (
      <span style={{
        display:'inline-block',
        padding:'2px 8px',
        borderRadius:999,
        background:bg,
        color,
        fontSize:12,
        fontWeight:700
      }}>
        On hand: {n.toLocaleString('en-IN')}
      </span>
    );
  };

  // services combined for "OPD + Investigation" (aka Diagnostic)
  const opdCombined = useMemo(() => [...(opd || []), ...(diag || [])], [opd, diag]);

  // ------- UI blocks -------
  const renderCards = (list, { showQty = false } = {}) => (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
      {list.map((s) => {
        const isInv = s.unit_cost != null;       // inventory card if it has unit_cost
        const rate  = isInv ? s.unit_cost : s.rate;

        return (
          <div key={(s.id ?? s.sku) + '-' + s.name} className="card" style={{ transition:'transform .12s ease' }}>
            <div style={{ fontWeight: 700 }}>{s.name}</div>
            <div style={{ fontSize: 12, color: '#666' }}>{s.code || s.sku}</div>

            <div style={{ marginTop: 6, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
              {isInv ? stockPill(s.qty_on_hand) : <span/>}
              <span>₹ {Number(rate || 0).toLocaleString('en-IN')}</span>
            </div>

            {showQty ? (
              <QtyAdder
                defaultQty={1}
                defaultRate={rate ?? 0}
                disabled={!effInvLoc}
                onAdd={(qty, r) => isInv ? addInventoryRow(s, qty, r) : addServiceRow(s, qty, r)}
              />
            ) : (
              <div style={{ marginTop: 10 }}>
                <button className="btn" onClick={() => addServiceRow(s)}>Add</button>
              </div>
            )}
          </div>
        );
      })}
      {list.length === 0 && (
        <div style={{ gridColumn: '1 / -1', padding: 8, color: '#666' }}>No items here.</div>
      )}
    </div>
  );

  return (
    <div className="card" style={{ marginTop: 12 }}>
      <div className="seg" style={{ marginBottom: 10 }}>
        {TABS.map(t => (
          <button
            key={t.key}
            className={`seg-btn ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* toolbar */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
        {!hideSearch && (
          <input
            className="input"
            placeholder="Search by name or code..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ flex: 1 }}
          />
        )}

        {tab === 'INV' && (
          <div style={{ width: 220 }}>
            <label className="label" style={{ fontWeight: 800 }}>Location</label>
            <select
              className="input"
              value={inventoryLocation ?? localInvLoc ?? ''}
              onChange={(e) => {
                const next = e.target.value;
                onInventoryLocationChange ? onInventoryLocationChange(next) : setLocalInvLoc(next);
              }}
            >
              {((inventoryLocation ?? localInvLoc) ? [] : ['']).concat(INV_LOCS).map(l => (
                <option key={String(l)} value={l}>{l || '— Select —'}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* TAB CONTENT */}
      {tab === 'OPD'  && renderCards(filterByQ(opdCombined))}
      {tab === 'PROC' && renderCards(filterByQ(proc))}
      {tab === 'LAB'  && renderCards(filterByQ(lab))}
      {tab === 'OPT'  && renderCards(filterByQ(opt))}
      {tab === 'INV'  && renderCards(inventoryItems ?? localInv, { showQty: true })}
    </div>
  );
}

/* small reusable qty+rate adder used in cards */
function QtyAdder({ defaultQty = 1, defaultRate = 0, onAdd, disabled }) {
  const [qty, setQty]   = useState(defaultQty);
  const [rate, setRate] = useState(defaultRate);

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'end', marginTop: 8 }}>
      <div>
        <label className="label">Qty</label>
        <input
          className="input"
          type="number"
          min={1}
          value={qty}
          onChange={(e)=>setQty(Math.max(1, Number(e.target.value || 0)))}
        />
      </div>
      <div>
        <label className="label">Rate</label>
        <input
          className="input"
          type="number"
          step="0.01"
          value={rate}
          onChange={(e)=>setRate(Number(e.target.value || 0))}
        />
      </div>
      <button className="btn" disabled={disabled} onClick={() => onAdd?.(qty, rate)}>
        Add
      </button>
    </div>
  );
}
