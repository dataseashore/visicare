// src/App.jsx
import React, { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Billing from './pages/Billing.jsx';
import SplitLayout from './components/SplitLayout.jsx';
import Patients from './pages/Patients.jsx';
import Procedures from './pages/Procedures.jsx';
import Inventory from './pages/Inventory.jsx';
import Financials from './pages/Financials.jsx';
import Surgeries from './pages/Surgeries.jsx';
import Settings from './pages/Settings.jsx';
import Documents from './pages/Documents.jsx';
import ConsentForms from './pages/ConsentForms.jsx';

// ── path/page mapping (your billing path is /opd-billing)
const PATH_TO_PAGE = {
  'dashboard': 'dashboard',
  'opd-billing': 'billing',
  'patients': 'patients',
  'procedures': 'procedures',
  'inventory': 'inventory',
  'financials': 'financials',
  'surgeries': 'surgeries',
  'documents': 'documents',
  'consents': 'consents',
  'settings': 'settings',
};
const pageFromPath = (k) => PATH_TO_PAGE[k] || 'dashboard';
const pathFromPage = (p) => (p === 'billing' ? 'opd-billing' : p);

export default function App() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  // initial page from URL
  const [page, setPage] = useState(() => {
    const key = (window.location.pathname || '/').replace(/^\//,'').split('/')[0] || 'dashboard';
    return pageFromPath(key);
  });

  // handle back/forward
  useEffect(() => {
    const onPop = () => {
      const key = (window.location.pathname || '/').replace(/^\//,'').split('/')[0] || 'dashboard';
      setPage(pageFromPath(key));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // programmatic navigation used by Sidebar
  const navigateTo = (keyOrPage) => {
    // allow either a route key ('inventory') or a page id ('billing')
    let nextPage = PATH_TO_PAGE[keyOrPage] ? PATH_TO_PAGE[keyOrPage] : keyOrPage;
    if (!Object.values(PATH_TO_PAGE).includes(nextPage)) nextPage = 'dashboard';
    setPage(nextPage);
    const pathKey = pathFromPage(nextPage);
    window.history.pushState({ page: pathKey }, '', '/' + pathKey);
    window.scrollTo(0, 0);
  };

  if (!user) return <Login onLoggedIn={(u)=>{ setUser(u); }} />;

  return (
    <SplitLayout page={page} onNavigate={navigateTo} user={user}>
      {page === 'dashboard'  && <Dashboard />}
      {page === 'billing'    && <Billing />}
      {page === 'patients'   && <Patients />}
      {page === 'procedures' && <Procedures />}
      {page === 'inventory'  && <Inventory />}
      {page === 'financials' && <Financials />}
      {page === 'surgeries'  && <Surgeries />}
      {page === 'documents'  && <Documents />}
      {page === 'consents'   && <ConsentForms />}
      {page === 'settings'   && <Settings />}
    </SplitLayout>
  );
}
