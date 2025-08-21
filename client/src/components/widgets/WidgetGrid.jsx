// src/components/widgets/WidgetGrid.jsx
import React, { useEffect, useMemo, useState } from 'react';
import ClockWidget from './ClockWidget.jsx';
import Revenue7dWidget from './Revenue7dWidget.jsx';
import ReceivablesWidget from './ReceivablesWidget.jsx';

const REGISTRY = {
  clock: { title: 'Clock', component: ClockWidget },
  rev7: { title: 'Revenue (7 days)', component: Revenue7dWidget },
  recv: { title: 'Top Receivables', component: ReceivablesWidget },
};

const KEY = 'widgets.layout.v1';

export default function WidgetGrid({ defaultLayout = ['clock','rev7','recv'] }) {
  const [layout, setLayout] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || defaultLayout; }
    catch { return defaultLayout; }
  });
  const [edit, setEdit] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(layout)); }, [layout]);

  const items = useMemo(() => layout.filter(k => REGISTRY[k]), [layout]);

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= layout.length) return;
    const next = layout.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setLayout(next);
  };

  const remove = (i) => setLayout(layout.filter((_, idx) => idx !== i));
  const reset = () => setLayout(defaultLayout);
  const add = (k) => !layout.includes(k) && setLayout([...layout, k]);

  return (
    <div>
      <div style={{ display:'flex', gap:8, marginBottom:8 }}>
        <button className={`btn ${edit ? '' : 'outline'}`} onClick={() => setEdit(!edit)}>
          {edit ? 'Done' : 'Customize'}
        </button>
        {edit && (
          <>
            <button className="btn outline" onClick={reset}>Reset</button>
            <select className="input" onChange={e => { if (e.target.value) add(e.target.value) }}>
              <option value="">Add widget…</option>
              {Object.entries(REGISTRY).map(([k,v]) => (
                <option key={k} value={k} disabled={layout.includes(k)}>{v.title}</option>
              ))}
            </select>
          </>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        {items.map((k, i) => {
          const W = REGISTRY[k];
          const Comp = W.component;
          return (
            <div key={k} className="card" style={{ position:'relative' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <h3 style={{ margin:0 }}>{W.title}</h3>
                {edit && (
                  <div style={{ display:'flex', gap:6 }}>
                    <button className="btn outline" onClick={() => move(i,-1)} title="Move left">◀</button>
                    <button className="btn outline" onClick={() => move(i,+1)} title="Move right">▶</button>
                    <button className="btn danger" onClick={() => remove(i)} title="Remove">✕</button>
                  </div>
                )}
              </div>
              <Comp />
            </div>
          );
        })}
      </div>
    </div>
  );
}
