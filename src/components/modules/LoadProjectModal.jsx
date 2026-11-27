import React, { useState, useEffect, useRef } from 'react';

export default function LoadProjectModal({
  isOpen,
  projects = [],
  initialSelectedIndex = 0,
  onClose,
  onLoadProject,
  onDeleteProject,
  onImportFile
}) {
  const [selectedIndex, setSelectedIndex] = useState(
    projects.length > 0 ? String(Math.max(0, initialSelectedIndex)) : ''
  );
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasProjects = projects.length > 0;
  const activeIdx = hasProjects
    ? Math.min(Math.max(0, Number(selectedIndex || 0)), projects.length - 1)
    : -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="arus-load-modal-title"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(9, 31, 45, 0.45)',
        backdropFilter: 'blur(2px)'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(460px, 100%)',
          background: '#ffffff',
          border: '1px solid #d9e6ec',
          borderRadius: '12px',
          boxShadow: '0 16px 46px rgba(9, 42, 58, 0.23)',
          color: '#204558',
          padding: '20px 22px 18px',
          display: 'grid',
          gap: '12px',
          fontSize: '13px',
          fontFamily: '"Segoe UI", Inter, Arial, sans-serif'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <h2
            id="arus-load-modal-title"
            style={{ fontSize: '17px', fontWeight: 700, lineHeight: 1.35, margin: 0, color: '#183c4e' }}
          >
            Load Project
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            style={{
              width: '28px',
              height: '28px',
              border: '1px solid #d4e2e7',
              background: '#ffffff',
              borderRadius: '6px',
              fontSize: '20px',
              lineHeight: 1,
              color: '#527486',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ×
          </button>
        </div>

        <p style={{ margin: 0, color: '#5e7b8b', lineHeight: 1.5 }}>
          Choose a project saved in this browser. Project inputs and source data will be restored.
        </p>

        <div style={{ display: 'grid', gap: '6px' }}>
          <label htmlFor="arus-load-project-select" style={{ fontSize: '12px', fontWeight: 700, color: '#31576c' }}>
            Saved project
          </label>
          <select
            id="arus-load-project-select"
            value={hasProjects ? String(activeIdx) : ''}
            disabled={!hasProjects}
            onChange={(e) => setSelectedIndex(e.target.value)}
            style={{
              width: '100%',
              minHeight: '38px',
              border: '1px solid #d2e1e7',
              borderRadius: '7px',
              padding: '0 9px',
              fontSize: '13px',
              color: '#21485a',
              background: hasProjects ? '#ffffff' : '#f4f8fa',
              cursor: hasProjects ? 'pointer' : 'not-allowed'
            }}
          >
            {!hasProjects ? (
              <option value="">No saved projects in this browser</option>
            ) : (
              projects.map((proj, idx) => (
                <option key={`${proj.name}-${idx}`} value={String(idx)}>
                  {proj.name}
                  {proj.savedAt ? ` (${new Date(proj.savedAt).toLocaleDateString()})` : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && onImportFile) {
              onImportFile(file);
            }
            e.target.value = '';
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              height: '36px',
              padding: '0 12px',
              borderRadius: '8px',
              border: '1px solid #d2e1e7',
              background: '#f7fbfc',
              color: '#214b60',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Import JSON…
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: '36px',
                padding: '0 13px',
                borderRadius: '8px',
                border: '1px solid #d2e1e7',
                background: '#ffffff',
                color: '#204558',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!hasProjects}
              onClick={() => onDeleteProject(activeIdx)}
              style={{
                height: '36px',
                padding: '0 13px',
                borderRadius: '8px',
                border: '1px solid #d2e1e7',
                background: '#ffffff',
                color: hasProjects ? '#c53030' : '#94a3b8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: hasProjects ? 'pointer' : 'not-allowed',
                opacity: hasProjects ? 1 : 0.6
              }}
            >
              Delete
            </button>
            <button
              type="button"
              disabled={!hasProjects}
              onClick={() => onLoadProject(activeIdx)}
              style={{
                height: '36px',
                padding: '0 14px',
                borderRadius: '8px',
                border: 'none',
                background: hasProjects ? '#197a98' : '#8db8c5',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: hasProjects ? 'pointer' : 'not-allowed'
              }}
            >
              Load Project
            </button>
          </div>
        </div>

        <small style={{ fontSize: '11.5px', color: '#6c8593', lineHeight: 1.4 }}>
          {hasProjects
            ? 'After loading, press Calculate to refresh the results.'
            : 'Tip: Save a project first using the Save button, or import an exported .json design file.'}
        </small>
      </div>
    </div>
  );
}
