import React, { useState, useEffect } from 'react';
import authService from '../../services/authService';

export default function AccountPage({ user, onUserUpdated, onNavigate, onLogout }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || user?.username || '',
    role: user?.role || 'Naval Architect / Marine Engineer',
    company: user?.company || '',
    phone: user?.phone || ''
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    let mounted = true;
    authService
      .getProfile()
      .then((profile) => {
        if (!mounted || !profile) return;
        setForm({
          name: profile.name || '',
          email: profile.email || profile.username || '',
          role: profile.role || 'Naval Architect / Marine Engineer',
          company: profile.company || '',
          phone: profile.phone || ''
        });
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    if (!form.name.trim()) {
      setStatus({ type: 'error', text: 'Nama lengkap wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      const updated = await authService.updateProfile({
        name: form.name,
        role: form.role,
        company: form.company,
        phone: form.phone
      });
      if (onUserUpdated) onUserUpdated(updated);
      setStatus({ type: 'success', text: 'Profil berhasil diperbarui di tabel users.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="account-page" className="info-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ACCOUNT &amp; PROFILE</div>
          <h1 className="title">My Account</h1>
          <p className="subtitle">Kelola profil pengguna Anda yang terhubung dengan autentikasi login &amp; tabel users.</p>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="card card-pad" style={{ marginBottom: '18px' }}>
        <h2 className="panel-title">User Profile</h2>
        <p className="contact-intro">
          Data profil di bawah ini diambil langsung dari tabel <code>users</code> yang sama dengan akun registrasi &amp; login Anda.
        </p>

        {status.text && (
          <div
            role="status"
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '14px',
              fontSize: '13px',
              background: status.type === 'error' ? '#fff5f5' : '#eefbf6',
              border: `1px solid ${status.type === 'error' ? '#feb2b2' : '#9ae6b4'}`,
              color: status.type === 'error' ? '#c53030' : '#22543d'
            }}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'grid', gap: '14px' }}>
          <div className="contact-form-grid">
            <label className="field">
              Nama Lengkap
              <input
                className="input"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </label>

            <label className="field">
              Email (Akun Login)
              <input
                className="input"
                type="email"
                value={form.email}
                disabled
                style={{ background: '#f4f7f9', color: '#617787', cursor: 'not-allowed' }}
              />
            </label>

            <label className="field">
              Jabatan / Role
              <input
                className="input"
                type="text"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              />
            </label>

            <label className="field">
              Perusahaan / Instansi
              <input
                className="input"
                type="text"
                value={form.company}
                onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                placeholder="Galangan / Konsultan / Universitas"
              />
            </label>

            <label className="field">
              No. Telepon
              <input
                className="input"
                type="text"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+62..."
              />
            </label>
          </div>

          <div className="btn-row" style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            <button
              className="btn"
              type="submit"
              disabled={saving}
              style={{ background: '#197a98', borderColor: '#197a98', color: '#fff' }}
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => onNavigate('history')}
            >
              Open History
            </button>
          </div>
        </form>
      </div>

      {/* Calculation Access & Logout */}
      <div className="card card-pad" id="account-calculation-access">
        <h2 className="panel-title">Calculation Access</h2>
        <div className="quota-number">Unlimited</div>
        <p className="contact-intro">
          Calculations in this workspace run locally and sync with your account when backend mode is enabled.
        </p>
        <div className="btn-row" style={{ display: 'flex', gap: '12px' }}>
          <button
            className="btn"
            type="button"
            onClick={() => onNavigate('payment')}
          >
            Payment status
          </button>
          <button
            className="btn"
            type="button"
            style={{ background: '#e53e3e', borderColor: '#c53030', color: '#fff' }}
            onClick={onLogout}
          >
            Keluar / Logout from ARUS
          </button>
        </div>
      </div>
    </section>
  );
}
