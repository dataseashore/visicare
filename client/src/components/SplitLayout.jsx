import React from 'react';
import BrandHeader from './BrandHeader.jsx';
import BrandFooter from './BrandFooter.jsx';

export default function SplitLayout({ page, onNavigate, user, children }) {
  const items = [
    ['dashboard','Dashboard'],
    ['billing','OPD Billing'],
    ['patients','Patients'],
    ['procedures','Procedures'],
    ['inventory','Inventory'],
    ['financials','Financials'],
    ['documents','Documents'],
    ['consents','Consents'], 
    ['surgeries','Surgeries'],
    ['settings','Settings']
  ];

  return (
    <div className="app-shell">
      <BrandHeader />

      <div className="split">
        <aside className="sidebar dark-theme">
          <div className="sidebar-title">Visicare</div>
          <div className="nav grid">
            {items.map(([k, label]) => (
              <button
                key={k}
                className={page === k ? 'active' : ''}
                onClick={() => onNavigate(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="sidebar-footer">
            <small>Logged in as <b>{user?.name}</b></small>
          </div>
        </aside>

        <main className="main-shell content modern-content">
          {children}
        </main>
      </div>

      <BrandFooter />
    </div>
  );
}
