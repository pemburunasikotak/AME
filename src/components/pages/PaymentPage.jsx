import React, { useState, useEffect } from 'react';
import calculationService from '../../services/calculationService';
import InvoiceModal from './InvoiceModal';

export default function PaymentPage({ onNavigate }) {
  const [activePlan, setActivePlan] = useState('Free / Studio Access');
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loadingInvoiceId, setLoadingInvoiceId] = useState(null);

  const loadPayments = () => {
    setLoading(true);
    calculationService
      .getPayments()
      .then((res) => {
        setActivePlan(res?.activePlan || 'Free / Studio Access');
        setPayments(Array.isArray(res?.items) ? res.items : []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let mounted = true;
    calculationService
      .getPayments()
      .then((res) => {
        if (!mounted) return;
        setActivePlan(res?.activePlan || 'Free / Studio Access');
        setPayments(Array.isArray(res?.items) ? res.items : []);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCreateQris = async () => {
    setCreating(true);
    setStatusMsg('');
    try {
      const res = await calculationService.createQrisPayment({
        planName: 'ARUS Pro Engineer (Monthly)',
        amountIdr: 150000
      });
      setStatusMsg('Invoice QRIS baru berhasil diterbitkan. Silakan scan QRIS untuk pembayaran.');
      loadPayments();
      if (res?.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      setStatusMsg(err.message || 'Gagal membuat invoice QRIS.');
    } finally {
      setCreating(false);
    }
  };

  const handleViewInvoice = async (id) => {
    setLoadingInvoiceId(id);
    try {
      const res = await calculationService.getInvoice(id);
      if (res?.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      setStatusMsg(err.message || 'Gagal memuat detail invoice.');
    } finally {
      setLoadingInvoiceId(null);
    }
  };

  const handleConfirm = async (id) => {
    try {
      const res = await calculationService.confirmPayment(id);
      setStatusMsg('Pembayaran QRIS berhasil dikonfirmasi dan paket telah aktif!');
      loadPayments();
      if (res?.invoice) {
        setSelectedInvoice(res.invoice);
      } else if (selectedInvoice && selectedInvoice.id === id) {
        setSelectedInvoice({
          ...selectedInvoice,
          status: 'paid',
          paidAt: new Date().toISOString()
        });
      }
    } catch (err) {
      setStatusMsg(err.message || 'Gagal mengonfirmasi pembayaran.');
    }
  };

  return (
    <section id="payment-page" className="info-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ACCOUNT &amp; BILLING</div>
          <h1 className="title">Payments &amp; QRIS</h1>
          <p className="subtitle">
            Kelola langganan workspace dan terbitkan invoice QRIS terintegrasi resmi Bank Indonesia.
          </p>
        </div>
        <span className="heading-meta">Plan: {activePlan}</span>
      </div>

      <div className="card card-pad" style={{ marginBottom: '18px' }}>
        <h2 className="panel-title">Workspace Subscription</h2>
        <p className="contact-intro">
          Status paket aktif Anda saat ini: <strong>{activePlan}</strong>
        </p>

        {statusMsg && (
          <div
            role="status"
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '14px',
              fontSize: '13px',
              background: '#eefbf6',
              border: '1px solid #9ae6b4',
              color: '#22543d'
            }}
          >
            {statusMsg}
          </div>
        )}

        <div className="btn-row" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className="btn"
            type="button"
            disabled={creating}
            onClick={handleCreateQris}
            style={{ background: '#197a98', borderColor: '#197a98', color: '#fff', fontWeight: 600 }}
          >
            {creating ? 'Menerbitkan QRIS...' : '💳 Buat Invoice QRIS (Rp 150.000)'}
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => onNavigate('contact')}
          >
            Hubungi Tim Billing
          </button>
        </div>
      </div>

      <div className="card card-pad">
        <h2 className="panel-title">Riwayat Invoice &amp; Transaksi QRIS</h2>
        {loading ? (
          <p className="contact-intro">Memuat data transaksi dari server...</p>
        ) : payments.length === 0 ? (
          <p className="contact-intro">Belum ada transaksi QRIS.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
            {payments.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 16px',
                  border: '1px solid #e2eaf0',
                  borderRadius: '10px',
                  background: '#f8fbfc',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong>{p.planName}</strong>
                    <span
                      style={{
                        fontSize: '11px',
                        background: '#e2e8f0',
                        color: '#475569',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontFamily: 'monospace'
                      }}
                    >
                      {p.invoiceNumber || `INV/ARUS/2026/${String(p.id).padStart(5, '0')}`}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#5e7b8b', marginTop: '3px' }}>
                    Ref: <code>{p.qrisReference}</code> · Rp {Number(p.amountIdr).toLocaleString('id-ID')} ·{' '}
                    {new Date(p.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: p.status === 'paid' ? '#e6fffa' : '#fffaf0',
                      color: p.status === 'paid' ? '#234e52' : '#9c4221',
                      border: `1px solid ${p.status === 'paid' ? '#81e6d9' : '#fbd38d'}`
                    }}
                  >
                    {p.status === 'paid' ? 'LUNAS' : 'PENDING'}
                  </span>

                  <button
                    type="button"
                    className="btn"
                    disabled={loadingInvoiceId === p.id}
                    onClick={() => handleViewInvoice(p.id)}
                    style={{
                      background: '#ffffff',
                      borderColor: '#cbd5e1',
                      color: '#0f172a',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 600
                    }}
                  >
                    {loadingInvoiceId === p.id ? 'Memuat...' : '📄 Lihat Invoice & QRIS'}
                  </button>

                  {p.status === 'pending' && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => handleConfirm(p.id)}
                      style={{
                        background: '#0ca994',
                        borderColor: '#0ca994',
                        color: '#fff',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      ⚡ Konfirmasi Bayar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invoice & QRIS Modal */}
      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onConfirmPayment={handleConfirm}
        />
      )}
    </section>
  );
}
