import React, { useState, useEffect } from 'react';
import './InvoiceModal.css';

export default function InvoiceModal({ invoice, onClose, onConfirmPayment }) {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  useEffect(() => {
    if (!invoice || invoice.status === 'paid') return;

    const expiresTime = new Date(invoice.expiresAt).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expiresTime - now) / 1000));
      setSecondsRemaining(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [invoice]);

  if (!invoice) return null;

  const isPaid = invoice.status === 'paid';
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timerStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleCopyRef = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(invoice.qrisReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleConfirm = async () => {
    if (confirming || isPaid) return;
    setConfirming(true);
    try {
      await onConfirmPayment(invoice.id);
    } finally {
      setConfirming(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="invoice-modal-backdrop" onClick={onClose}>
      <div
        className="invoice-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-title"
      >
        {/* Header */}
        <div className="invoice-modal-header">
          <div className="brand-title">
            <span style={{ color: '#38bdf8', fontSize: '18px' }}>⚓</span>
            <span id="invoice-title">Invoice &amp; Pembayaran QRIS</span>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Tutup invoice"
          >
            &times;
          </button>
        </div>

        {/* Invoice Paper Body */}
        <div className="invoice-modal-body">
          <div className="invoice-paper">
            {/* Top Row: Company & Invoice Meta */}
            <div className="invoice-top-row">
              <div className="invoice-company">
                <h2>ARUS MARINE ENGINEERING</h2>
                <p>Naval Architecture &amp; Marine Propulsion Suite</p>
                <p style={{ color: '#0f766e', fontWeight: 600 }}>PT ARUS MARITIM ENJINIRING</p>
              </div>
              <div className="invoice-meta-block">
                <div className="invoice-number">{invoice.invoiceNumber}</div>
                <div className="invoice-date">
                  Diterbitkan:{' '}
                  {new Date(invoice.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                <span className={`status-badge-lg ${isPaid ? 'paid' : 'pending'}`}>
                  {isPaid ? '✓ LUNAS / PAID' : '● MENUNGGU PEMBAYARAN'}
                </span>
              </div>
            </div>

            {/* Parties Grid: Billed From & Billed To */}
            <div className="invoice-parties-grid">
              <div>
                <div className="party-title">Diterbitkan Oleh:</div>
                <div className="party-name">{invoice.merchant?.name || 'PT ARUS MARITIM ENJINIRING'}</div>
                <div className="party-info">
                  {invoice.merchant?.address || 'Gedung R&D Kampus Maritim, Jakarta Pusat 10110'}
                  <br />
                  Email: {invoice.merchant?.supportEmail || 'billing@arus.marine'}
                  <br />
                  Acquirer: {invoice.merchant?.acquirer || 'Bank Indonesia / ASPI'}
                </div>
              </div>

              <div>
                <div className="party-title">Ditagihkan Kepada:</div>
                <div className="party-name">{invoice.customer?.name || 'Naval Architect'}</div>
                <div className="party-info">
                  Email: {invoice.customer?.email || 'engineer@arus.marine'}
                  <br />
                  Institusi / PT: {invoice.customer?.company || 'Marine Engineering Consultant'}
                  <br />
                  Telepon: {invoice.customer?.phone || '-'}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="invoice-items-table">
              <thead>
                <tr>
                  <th style={{ width: '55%' }}>Deskripsi Layanan</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Harga Satuan</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items || []).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                        {item.description}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>{item.qty}</td>
                    <td style={{ textAlign: 'right' }}>
                      Rp {Number(item.unitPrice).toLocaleString('id-ID')}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      Rp {Number(item.total).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary */}
            <div className="invoice-summary">
              <table className="summary-table">
                <tbody>
                  <tr>
                    <td style={{ color: '#64748b' }}>Subtotal</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      Rp {Number(invoice.subtotal || invoice.amountIdr).toLocaleString('id-ID')}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ color: '#64748b' }}>PPN (11% Promo)</td>
                    <td style={{ textAlign: 'right', color: '#0f766e' }}>Rp 0</td>
                  </tr>
                  <tr className="total-row">
                    <td>Total Tagihan</td>
                    <td style={{ textAlign: 'right' }}>
                      Rp {Number(invoice.total || invoice.amountIdr).toLocaleString('id-ID')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* QRIS Section */}
            {isPaid ? (
              <div className="paid-stamp-box">
                <h3>✓ PEMBAYARAN QRIS TELAH DITERIMA</h3>
                <p>
                  Transaksi telah diverifikasi dan lunas pada{' '}
                  <strong>
                    {invoice.paidAt
                      ? new Date(invoice.paidAt).toLocaleString('id-ID')
                      : new Date().toLocaleString('id-ID')}
                  </strong>
                  .
                </p>
                <p style={{ marginTop: '4px', fontSize: '12px', color: '#15803d' }}>
                  Ref Transaksi: <code>{invoice.qrisReference}</code> · Metode: QRIS Dinamis MPM (Bank Indonesia)
                </p>
              </div>
            ) : (
              <div className="qris-card">
                {/* Banner */}
                <div className="qris-header-banner">
                  <div className="qris-logo-text">
                    <span style={{ fontSize: '18px' }}>💳</span> QRIS
                    <span style={{ fontSize: '11px', opacity: 0.9 }}>
                      (Quick Response Code Indonesian Standard)
                    </span>
                  </div>
                  <span className="qris-gpn-pill">GPN</span>
                </div>

                {/* QRIS Body */}
                <div className="qris-body">
                  <div className="qris-code-frame">
                    {invoice.qris?.qrCodeDataUrl ? (
                      <img
                        src={invoice.qris.qrCodeDataUrl}
                        alt="QRIS QR Code"
                        className="qris-code-img"
                      />
                    ) : (
                      <div
                        style={{
                          width: '210px',
                          height: '210px',
                          background: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#64748b',
                          fontSize: '12px'
                        }}
                      >
                        Memuat QR Code...
                      </div>
                    )}
                    <span className="qris-nmid">NMID: {invoice.merchant?.nmid || 'ID1020260982736'}</span>
                  </div>

                  <div className="qris-details">
                    <h3 className="qris-merchant-title">ARUS MARINE ENGINEERING</h3>
                    <div className="qris-subtext">
                      Nominal:{' '}
                      <strong style={{ color: '#0f766e', fontSize: '15px' }}>
                        Rp {Number(invoice.amountIdr).toLocaleString('id-ID')}
                      </strong>
                    </div>

                    <div className="qris-countdown-box">
                      <span>⏱</span>
                      <span>
                        Batas waktu pembayaran: <strong>{timerStr}</strong>
                      </span>
                    </div>

                    <div className="qris-supported-wallets">
                      <strong>Mendukung Semua Pembayaran:</strong>
                      <br />
                      BCA Mobile, Livin' by Mandiri, BRImo, BNI Mobile, Permata, GoPay, OVO, DANA, ShopeePay, LinkAja.
                    </div>

                    <ol className="qris-instructions">
                      <li>Buka aplikasi m-Banking atau e-Wallet favorit Anda.</li>
                      <li>Pilih menu <strong>Scan / Bayar QRIS</strong>.</li>
                      <li>Arahkan kamera ke kode QR di samping.</li>
                      <li>Periksa nama penerima: <strong>ARUS MARINE ENG</strong>.</li>
                      <li>Selesaikan pembayaran dengan PIN Anda.</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="invoice-modal-footer">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={handleCopyRef}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              {copied ? '✓ Ref Tersalin!' : 'Salin Kode Ref'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={handlePrint}
              style={{ fontSize: '12px', padding: '6px 12px', background: '#f1f5f9', color: '#334155' }}
            >
              🖨 Cetak Invoice
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {!isPaid && (
              <button
                type="button"
                className="btn"
                disabled={confirming}
                onClick={handleConfirm}
                style={{
                  background: '#0ca994',
                  borderColor: '#0ca994',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13px'
                }}
              >
                {confirming ? 'Memverifikasi...' : '⚡ Cek Status / Simulasi Bayar QRIS'}
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={onClose}
              style={{ fontSize: '12px' }}
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
