import React, { useState } from 'react';
import authService from '../services/authService';
import './Login.css';

export default function Login({ onLogin, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [username, setUsername] = useState('engineer@arus.marine');
  const [password, setPassword] = useState('arus2026');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    if (nextMode === 'register' && username === 'engineer@arus.marine') {
      setUsername('');
      setPassword('');
    } else if (nextMode === 'login' && !username) {
      setUsername('engineer@arus.marine');
      setPassword('arus2026');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Silakan masukkan email dan password.');
      return;
    }
    if (password.length < 4) {
      setError('Password minimal 4 karakter.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Silakan masukkan nama lengkap Anda.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
    }

    setLoading(true);
    try {
      const userData =
        mode === 'register'
          ? await authService.register(
              {
                email: username.trim(),
                password,
                name: name.trim(),
                company: company.trim()
              },
              rememberMe
            )
          : await authService.login(
              {
                email: username.trim(),
                password
              },
              rememberMe
            );

      onLogin(userData, rememberMe);
    } catch (err) {
      setError(err.message || 'Autentikasi gagal. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="arus-login-container">
      <div className="arus-login-card">
        <div className="arus-login-header">
          <div className="arus-login-logo">
            <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path
                d="M3 19c5-2 7-9 13-9 5 0 7 6 13 5M3 26c5-2 7-9 13-9 5 0 7 6 13 5"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h1 className="arus-login-title">ARUS</h1>
          <p className="arus-login-subtitle">MARINE ENGINEERING COMPUTATION SUITE</p>
          <span className="arus-login-badge">Integrated Studio · User &amp; Profile</span>
        </div>

        <div className="arus-auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`arus-auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`arus-auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Daftar Akun
          </button>
        </div>

        <form onSubmit={handleSubmit} className="arus-login-form">
          {error && <div className="arus-login-error">{error}</div>}

          {mode === 'register' && (
            <>
              <div className="arus-form-group">
                <label htmlFor="full-name">Nama Lengkap</label>
                <div className="arus-input-wrapper">
                  <svg className="arus-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    id="full-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    required
                  />
                </div>
              </div>

              <div className="arus-form-group">
                <label htmlFor="company">Perusahaan / Instansi (Opsional)</label>
                <div className="arus-input-wrapper">
                  <svg className="arus-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M8 9h8M8 13h6" />
                  </svg>
                  <input
                    id="company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Galangan / Konsultan / Universitas"
                  />
                </div>
              </div>
            </>
          )}

          <div className="arus-form-group">
            <label htmlFor="username">Email</label>
            <div className="arus-input-wrapper">
              <svg className="arus-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <input
                id="username"
                type="email"
                autoComplete="email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="engineer@arus.marine"
                required
              />
            </div>
          </div>

          <div className="arus-form-group">
            <label htmlFor="password">Password</label>
            <div className="arus-input-wrapper">
              <svg className="arus-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                id="password"
                type="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="arus-form-group">
              <label htmlFor="confirm-password">Konfirmasi Password</label>
              <div className="arus-input-wrapper">
                <svg className="arus-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  required
                />
              </div>
            </div>
          )}

          <div className="arus-login-options">
            <label className="arus-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Ingat saya di perangkat ini</span>
            </label>
            {mode === 'login' && <span className="arus-demo-hint">Demo: <code>arus2026</code></span>}
          </div>

          <button type="submit" className="arus-login-btn" disabled={loading}>
            {loading ? (
              <span className="arus-btn-loading">
                <span className="arus-spinner"></span> Memproses...
              </span>
            ) : mode === 'register' ? (
              'Daftar & Masuk ke ARUS'
            ) : (
              'Masuk ke Sistem ARUS'
            )}
          </button>
        </form>

        <div className="arus-login-footer">
          <div className="arus-modules-summary">
            <span>6 Modul Terintegrasi:</span>
            <div className="arus-tags">
              <span>01. Resistance</span>
              <span>02. Performance</span>
              <span>03. Selection</span>
              <span>04. PropCad CAD</span>
              <span>05. Propulsion Interaction</span>
              <span>06. Integrated EPM</span>
            </div>
          </div>
          <div className="arus-copyright">
            © 2026 ARUS Marine Engineering · ITS Marine Hydrodynamics
          </div>
        </div>
      </div>
    </div>
  );
}
