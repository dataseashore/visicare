import React from 'react'

export default function SplitLayout({ page, onNavigate, user, children }){
  const items = [
    ['dashboard','Dashboard'],
    ['billing','OPD Billing'],
    ['patients','Patients'],
    ['procedures','Procedures'],
    ['inventory','Inventory'],
    ['financials','Financials'],
    ['reports','Reports'],
    ['settings','Settings']
  ];
  return (
    <div className="split">
      <aside className="sidebar">
        <h2>Visicare</h2>
        <div className="nav grid">
          {items.map(([k,label])=>(
            <button key={k} className={page===k?'active':''} onClick={()=>onNavigate(k)}>{label}</button>
          ))}
        </div>
        <div style={{position:'absolute', bottom:16}}>
          <small>Logged in as <b>{user?.name}</b></small>
        </div>
      </aside>
      <main>
        <div className="topbar">
          <h3 style={{color:'var(--blue)'}}>Visicare Eye Hospital</h3>
          <div className="right-actions">
            <button className="btn outline" onClick={()=>{ localStorage.clear(); location.reload(); }}>Logout</button>
          </div>
        </div>
        {children}
      </main>
    </div>
  )
}
