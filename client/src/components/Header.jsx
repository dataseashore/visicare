// client/src/components/Header.jsx
import React from 'react';

export default function Header({ hospitalName = 'Visicare Eye Hospital' }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          {/* Put your logo into client/public/visicare-logo.png */}
          <img src="/visicare-logo.png" alt="Visicare" className="brand-logo" />
          <div className="brand-text">
            <div className="brand-title">{hospitalName}</div>
            <div className="brand-sub">Chabhal Road · Tarn Taran Sahib · Punjab 143401</div>
          </div>
        </div>
        <div className="header-right">
          {/* room for quick actions in future */}
        </div>
      </div>
    </header>
  );
}
