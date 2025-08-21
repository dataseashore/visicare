import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';

const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD', 'TRANSFER', 'CHEQUE'];
const inr = (n) => `₹ ${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function BillCart({
  patient,
  visitId,
  items,
  setItems,
  onNeedVisit,
  doctorId,
  onBillGenerated
}) {
  // --- totals for current items
  const itemsTotal = useMemo(() => {
    return items.reduce((a, i) => {
      const line = Number(i.qty || 0) * Number(i.rate || 0);
      const disc = line * (Number(i.discount_pct || 0) / 100);
      return a + (line - disc);
    }, 0);
  }, [items]);

  // --- previous due for patient
  const [prevDue, setPrevDue] = useState(0);
  useEffect(() => {
    (async () => {
      if (!patient?.patient_id) { setPrevDue(0); return; }
      try {
        const res = await api(`/billing/outstanding/${patient.patient_id}`);
        setPrevDue(Number(res.outstanding || 0));
      } catch (_) { setPrevDue(0); }
    })();
  }, [patient?.patient_id]);

  // --- payment UI (kept in header)
  const [payMethod, setPayMethod] = useState('CASH');
  const grandTotal = useMemo(() => prevDue + itemsTotal, [prevDue, itemsTotal]);

  const [payAmount, setPayAmount] = useState(0);
  useEffect(() => { setPayAmount(grandTotal); }, [grandTotal]);

  const balanceAfter = useMemo(() => {
    const left = Number(grandTotal) - Number(payAmount || 0);
    return left > 0 ? left : 0;
  }, [grandTotal, payAmount]);

  // --- success banner state
  const [success, setSuccess] = useState(null);

  function update(idx, patch) {
    const next = items.slice();
    next[idx] = { ...next[idx], ...patch };
    setItems(next);
  }
  function remove(idx) {
    const next = items.slice();
    next.splice(idx, 1);
    setItems(next);
  }

  async function generateBill() {
    if (!doctorId) { alert('Please select a doctor first.'); return; }
    if (!patient?.patient_id || items.length === 0) { alert('Select a patient & at least one service'); return; }

    const vId = await (onNeedVisit ? onNeedVisit() : visitId);
    if (!vId) return;

    const payload = {
      patient_id: patient.patient_id,
      visit_id: vId,
      items,
      payment: {
        amount: Number(payAmount || 0),
        method: payMethod,
      }
    };

    const res = await api('/billing', { method: 'POST', body: JSON.stringify(payload) });
    const bill = res.bill;

    // Refresh outstanding AFTER payment recorded
    const out = await api(`/billing/outstanding/${patient.patient_id}`);
    const newOutstanding = Number(out.outstanding || 0);

    // Build success summary
    setSuccess({
      billNo: bill.bill_no,
      date: bill.date,
      paymentMode: bill.payment_mode,
      paid: Number(payAmount || 0),
      prevDue,
      newCharges: itemsTotal,
      grandTotal,
      outstandingNow: newOutstanding,
      patient: { id: patient.patient_id, name: patient.name }
    });

    // Reset UI: empty cart, keep payment fields convenient
    setItems([]);
    setPrevDue(newOutstanding);
    setPayAmount(0);

    // Preview / download PDF
    const pdfRes = await api(`/billing/${bill.id}/pdf`);
    const blob = await pdfRes.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `bill_${bill.bill_no.replace('/','-')}.pdf`; a.click();
    window.open(url, '_blank');
    if (typeof onBillGenerated === 'function') {
    onBillGenerated(res.bill);
  }
}

  const disableGen = !doctorId || !patient?.patient_id || items.length === 0;

  return (
    <div className="card">
      {/* HEADER: title + payment controls */}
      <div className="bill-head" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <h3 style={{ margin: 0 }}>Bill</h3>
        <div className="bill-topbar" style={{ display: 'flex', gap: 12, alignItems: 'end' }}>
          <div style={{ display: 'grid', gap: 4 }}>
            <label className="label">Payment</label>
            <input
              className="input"
              type="number"
              style={{ width: 120 }}
              min={0}
              step="0.01"
              value={payAmount}
              onChange={e => setPayAmount(Number(e.target.value || 0))}
              placeholder="0"
            />
          </div>
          <div style={{ display: 'grid', gap: 4 }}>
            <label className="label">Mode</label>
            <select
              className="input"
              style={{ width: 140 }}
              value={payMethod}
              onChange={e => setPayMethod(e.target.value)}
            >
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* SUCCESS TILE */}
      {success && (
        <div
          className="tile"
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            marginTop: 12
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>✅ Bill generated successfully</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>
                Bill <b>#{success.billNo}</b> for <b>{success.patient.name}</b> ({success.patient.id}) &middot; Mode: {success.paymentMode}
              </div>
            </div>
            <button className="btn outline" onClick={() => setSuccess(null)}>Dismiss</button>
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginTop: 10 }}>
            <div><div className="label">Previous Balance</div><div style={{ fontWeight: 800 }}>{inr(success.prevDue)}</div></div>
            <div><div className="label">New Charges</div><div style={{ fontWeight: 800 }}>{inr(success.newCharges)}</div></div>
            <div><div className="label">Grand Total</div><div style={{ fontWeight: 900 }}>{inr(success.grandTotal)}</div></div>
            <div><div className="label">Paid</div><div style={{ fontWeight: 800 }}>{inr(success.paid)}</div></div>
            <div><div className="label">Outstanding Now</div><div style={{ fontWeight: 900 }}>{inr(success.outstandingNow)}</div></div>
          </div>
        </div>
      )}

      {/* ITEMS TABLE */}
      <div style={{ overflowX: 'auto', marginTop: 10 }}>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Eye</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Disc%</th>
              <th>Total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => {
              const line = Number(it.qty || 0) * Number(it.rate || 0);
              const disc = line * (Number(it.discount_pct || 0) / 100);
              const tot = line - disc;
              return (
                <tr key={idx}>
                  <td>{it.description}</td>
                  <td>{it.eye || '-'}</td>
                  <td>
                    <input
                      className="input" style={{ width: 70 }} type="number"
                      value={it.qty}
                      onChange={e => update(idx, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      className="input" style={{ width: 100 }} type="number"
                      value={it.rate}
                      onChange={e => update(idx, { rate: Number(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      className="input" style={{ width: 80 }} type="number"
                      value={it.discount_pct || 0}
                      onChange={e => update(idx, { discount_pct: Number(e.target.value) })}
                    />
                  </td>
                  <td>{(line - disc).toFixed(2)}</td>
                  <td>
                    <button className="btn outline" onClick={() => remove(idx)}>Remove</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* TILES UNDER THE TABLE */}
      <div style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(3, 1fr)',
        marginTop: 14
      }}>
        <div className="tile">
          <div className="tile-title">Previous Balance</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{inr(prevDue)}</div>
        </div>

        <div className="tile" style={{ background: '#f4f9ff' }}>
          <div className="tile-title">Grand Total</div>
          <div style={{ fontSize: 24, fontWeight: 900 }}>{inr(grandTotal)}</div>
        </div>

        <div className="tile" style={{ background: '#fff7ed' }}>
          <div className="tile-title">Balance</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: '#b45309' }}>
            {inr(balanceAfter)}
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <button className="btn" disabled={disableGen} onClick={generateBill}>
          Generate Bill (PDF)
        </button>
      </div>
    </div>
  );
}
