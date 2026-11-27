import React, { useState } from 'react';
import calculationService from '../../services/calculationService';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Technical question',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    setSubmitting(true);
    try {
      await calculationService.sendContactMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.topic,
        message: formData.message
      });
      setStatus({ type: 'success', text: 'Pesan Anda berhasil dikirim dan disimpan ke server.' });
      setFormData((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Gagal mengirim pesan ke server.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact-page" className="info-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">SUPPORT</div>
          <h1 className="title">Contact Us</h1>
          <p className="subtitle">Questions, feedback and technical collaboration.</p>
        </div>
        <span className="heading-meta">ARUS · Support</span>
      </div>
      <div className="contact-full">
        <form id="contact-form" className="card card-pad" onSubmit={handleSubmit}>
          <h2 className="panel-title">Send an inquiry</h2>
          {status.text && (
            <div
              role="status"
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                margin: '12px 0',
                fontSize: '13px',
                background: status.type === 'error' ? '#fff5f5' : '#eefbf6',
                border: `1px solid ${status.type === 'error' ? '#feb2b2' : '#9ae6b4'}`,
                color: status.type === 'error' ? '#c53030' : '#22543d'
              }}
            >
              {status.text}
            </div>
          )}
          <div className="contact-form-grid">
            <label className="field">
              Name
              <input
                className="input"
                name="name"
                required
                autoComplete="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </label>
            <label className="field">
              Email
              <input
                className="input"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </label>
            <label className="field full">
              Topic
              <select
                className="input"
                name="topic"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              >
                <option value="Technical question">Technical question</option>
                <option value="Method & validation">Method &amp; validation</option>
                <option value="Account & access">Account &amp; access</option>
                <option value="Partnership">Partnership</option>
              </select>
            </label>
            <label className="field full">
              Message
              <textarea
                className="contact-input"
                name="message"
                required
                rows="4"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </label>
          </div>
          <div style={{ marginTop: '14px' }}>
            <button
              className="btn"
              type="submit"
              disabled={submitting}
              style={{ background: '#197a98', borderColor: '#197a98', color: '#fff' }}
            >
              {submitting ? 'Mengirim...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
