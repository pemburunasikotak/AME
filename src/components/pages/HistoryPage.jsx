import React, { useState, useEffect } from 'react';
import calculationService from '../../services/calculationService';

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchHistory = () => {
    setLoading(true);
    setError('');
    calculationService
      .getHistory()
      .then((items) => {
        setRecords(Array.isArray(items) ? items : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat riwayat dari server.');
        setLoading(false);
      });
  };

  useEffect(() => {
    let mounted = true;
    calculationService
      .getHistory()
      .then((items) => {
        if (mounted) {
          setRecords(Array.isArray(items) ? items : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || 'Gagal memuat riwayat dari server.');
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await calculationService.deleteHistory(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus riwayat.');
    }
  };

  const filtered = records.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [item.title, item.method, item.snapshot]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  return (
    <section id="history-page" className="info-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">DESIGN WORKSPACE</div>
          <h1 className="title">History</h1>
          <p className="subtitle">Saved calculations synced with MySQL REST API.</p>
        </div>
        <span className="heading-meta">MySQL REST API</span>
      </div>

      <div className="card card-pad">
        <h2 className="panel-title">Your saved results</h2>
        <p className="contact-intro">
          Use Save to History after a calculation to keep a snapshot of its inputs and results.
        </p>
        <label className="field">
          Search history
          <input
            className="input"
            id="history-search"
            type="search"
            placeholder="Module, method or result"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: '14px',
            padding: '12px 16px',
            borderRadius: '8px',
            background: '#fff5f5',
            border: '1px solid #feb2b2',
            color: '#c53030',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <span>{error}</span>
          <button type="button" className="btn" onClick={fetchHistory}>Retry</button>
        </div>
      )}

      <div id="history-list" className="history-list" style={{ marginTop: '20px' }}>
        {loading ? (
          <p className="info-card">Loading saved calculations from API...</p>
        ) : filtered.length === 0 ? (
          <p className="info-card">No saved calculations found.</p>
        ) : (
          filtered.map((item, idx) => (
            <details key={item.id || idx} className="info-card history-entry" style={{ marginBottom: '12px', padding: '14px', background: '#fff', borderRadius: '10px' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <span>
                  {item.title || item.work || 'Calculation'} · {item.method || 'Default'}
                  {item.savedAt && ` (${new Date(item.savedAt).toLocaleString()})`}
                </span>
                {item.id && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete(item.id);
                    }}
                    style={{
                      background: '#fff5f5',
                      border: '1px solid #feb2b2',
                      color: '#c53030',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </button>
                )}
              </summary>
              <div style={{ marginTop: '10px', fontSize: '13px', color: '#4a5568' }}>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>
                  {item.snapshot || JSON.stringify(item, null, 2)}
                </pre>
              </div>
            </details>
          ))
        )}
      </div>
    </section>
  );
}
