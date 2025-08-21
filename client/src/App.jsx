// src/App.jsx
import React, { useState } from 'react'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Billing from './pages/Billing.jsx'
import SplitLayout from './components/SplitLayout.jsx'
import Patients from './pages/Patients.jsx'
import Procedures from './pages/Procedures.jsx'
import Inventory from './pages/Inventory.jsx'
import Financials from './pages/Financials.jsx'
import Surgeries from './pages/Surgeries.jsx'
import Settings from './pages/Settings.jsx'
import Documents from './pages/Documents.jsx'
import ConsentForms from './pages/ConsentForms.jsx'  // <-- UNCOMMENT THIS

export default function App(){
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });
  const [page, setPage] = useState('dashboard');

  if(!user) return <Login onLoggedIn={(u)=>{ setUser(u); }}/>

  return (
    <SplitLayout page={page} onNavigate={setPage} user={user}>
      {page === 'dashboard'  && <Dashboard />}
      {page === 'billing'    && <Billing />}
      {page === 'patients'   && <Patients />}
      {page === 'procedures' && <Procedures />}
      {page === 'inventory'  && <Inventory />}
      {page === 'financials' && <Financials />}
      {page === 'surgeries'  && <Surgeries />}
      {page === 'documents'  && <Documents />}
      {page === 'consents'   && <ConsentForms />}     {/* <-- ADD THIS */}
      {page === 'settings'   && <Settings />}
    </SplitLayout>
  )
}
