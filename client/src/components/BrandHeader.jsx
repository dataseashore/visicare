import React, { useEffect, useState } from 'react';
import { api } from '../api';
import logo from '../assets/visicare-logo.png'; // ✅ Ensure this exists
import './BrandHeader.css';

export default function BrandHeader() {
  const [h, setH] = useState(null);
  const u = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    (async () => {
      try { setH(await api('/hospital')); } catch { setH(null); }
    })();
  }, []);

  const name = h?.name || 'Visicare Eye Hospital';
  const addr = h?.address || '';

  return (
    <header className="brand-header">
      <div className="brand-left">
        <img src={logo} alt="Logo" className="brand-logo" />
        <div className="brand-name-block">
          <div className="brand-name">{name}</div>
          {addr && <div className="brand-sub">{addr}</div>}
        </div>
      </div>

      <div className="brand-right">
        <div className="user-chip">
          {u?.username && <>@{u.username}</>}
          {u?.role && <> <b>({u.role})</b></>}
        </div>
        <button
          className="btn outline"
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
