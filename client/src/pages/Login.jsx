import React, { useState } from 'react'
import { api } from '../api.js'

export default function Login({ onLoggedIn }){
  const [phone,setPhone]=useState('9999999999');
  const [password,setPassword]=useState('admin123');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');

  async function submit(e){
    e.preventDefault();
    setLoading(true); setError('');
    try{
      const res = await api('/auth/login', { method:'POST', body: JSON.stringify({ phone, password }) });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      onLoggedIn(res.user);
    }catch(err){ setError(err.message) }
    setLoading(false);
  }

  return (
    <div style={{display:'grid', placeItems:'center', height:'100vh', background:'#f5f9ff'}}>
      <form className="card" style={{width:360}} onSubmit={submit}>
        <h2 style={{marginTop:0, color:'var(--blue)'}}>Login</h2>
        <label className="label">Phone</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number"/>
        <label className="label">Password</label>
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/>
        {error && <div style={{color:'crimson', marginTop:8}}>{error}</div>}
        <button className="btn" style={{marginTop:12}} disabled={loading}>{loading?'Signing in…':'Sign in'}</button>
        <p style={{fontSize:12, color:'#555'}}>Tip: First run <code>POST /auth/bootstrap-admin</code> to create the initial admin</p>
      </form>
    </div>
  )
}
