import React, { useEffect, useState } from 'react';
import { api } from '../api';
import './BrandFooter.css';

export default function BrandFooter() {
  const [h, setH] = useState(null);
  useEffect(() => {
    (async () => { try { setH(await api('/hospital')); } catch { } })();
  }, []);
  const year = new Date().getFullYear();
  const name = h?.name || 'Visicare Eye Hospital';
  const gstin = h?.gstin;
  const pan = h?.pan;

  return (
    <footer className="brand-footer">
      <div className="footer-left">
        © {year} {name}. All rights reserved.
      </div>
      <div className="footer-right">
        {gstin && <span>GSTIN: {gstin}</span>}
        {pan && <span style={{ marginLeft: 12 }}>PAN: {pan}</span>}
      </div>
    </footer>
  );
}
