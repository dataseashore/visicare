import React, { useState } from 'react';
import { api } from '../api.js';
import Banner from '../components/Banner'; // ✅ Import banner
import './Login.css'; // ✅ Style

export default function Login({ onLogin, onLoggedIn }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    }
    setLoading(false);
  }

  async function bootstrap() {
    setLoading(true);
    setError('');
    try {
      await api('/auth/bootstrap-admin', { method: 'POST' });
      alert('Initial admin created (username: admin).');
    } catch (e) {
      setError(e.message || 'Bootstrap failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Banner /> {/* ✅ Banner at top */}
      <div className="login-page">
        <form className="login-card" onSubmit={submit}>
          <h2 className="login-title">Admin Login</h2>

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

          <div className="login-tip">
            Tip: If this is your first login, create the initial admin:
          </div>
          <button
            type="button"
            className="login-button-outline"
            onClick={bootstrap}
            disabled={loading}
          >
            Run bootstrap-admin
          </button>
        </form>
      </div>
    </>
  );
}
