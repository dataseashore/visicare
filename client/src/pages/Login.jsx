import React, { useState } from 'react';
import { api } from '../api.js';
import BrandHeader from '../components/BrandHeader.jsx';
import './Login.css';
import logo from '../assets/visicare-logo.png';

export default function Login({ onLogin, onLoggedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      if (typeof onLogin === 'function') onLogin(res.user);
      else if (typeof onLoggedIn === 'function') onLoggedIn(res.user);
      else window.location.href = '/';
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Hide session controls (Logout) on the login page */}
      <BrandHeader hospitalName="Visicare Eye Hospital" showLogout={false} />

      <div className="login-page">
        <form className="login-card" onSubmit={submit}>
                 <div className="login-brand">
         <img src={logo} alt="VisiCare" />
         <div className="brand-text">
          <div className="name">VisiCare Login</div>
            <div className="tag">Secure access</div>
         </div>
        </div>

          <label className="login-label">Username</label>
          <input
            className="login-input"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Your username"
            autoFocus
          />

          <label className="login-label">Password</label>
          <input
            className="login-input"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
          />

          {error && <div className="login-error">{error}</div>}

          <button className="login-button" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          {/* Bootstrap tip & button removed on purpose */}
        </form>
      </div>
    </>
  );
}
