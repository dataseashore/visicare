import React from "react";
import BrandHeader from "./BrandHeader.jsx";
import BrandFooter from "./BrandFooter.jsx";
import Sidebar from "./Sidebar.jsx";

export default function SplitLayout({ children, onNavigate }) {
  return (
    <div className="app-shell">
      <BrandHeader />
      <div className="split">
        <aside className="sidebar dark-theme">
          <div className="sidebar-title">Visicare</div>
          <Sidebar onNavigate={onNavigate} />
        </aside>
        <main className="main-shell content modern-content">
          {children}
        </main>
      </div>
      <BrandFooter />
    </div>
  );
}
