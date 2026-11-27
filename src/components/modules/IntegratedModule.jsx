import React, { useRef, useEffect, useState } from 'react';
import { buildIntegratedDocument } from '../../utils/integratedBuilder';
import calculationService from '../../services/calculationService';
import LoadingSpinner from '../common/LoadingSpinner';
import LoadProjectModal from './LoadProjectModal';

export default function IntegratedModule() {
  const iframeRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadModal, setLoadModal] = useState({
    isOpen: false,
    projects: [],
    selectedIndex: 0
  });

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    let obs = null;

    const syncProjectsFromBackend = async () => {
      try {
        const items = await calculationService.getProjects();
        if (cancelled) return;
        const normalized = items.map((p) => ({
          id: p.id,
          name: p.name,
          schema: p.schemaVersion || 'arus.integrated.design.v21',
          workspace: p.workspace,
          fields: p.fields,
          savedAt: p.savedAt || p.updatedAt
        }));
        iframe.contentWindow?.postMessage(
          { channel: 'arus-integrated', type: 'sync-projects', projects: normalized },
          '*'
        );
        return normalized;
      } catch (err) {
        console.warn('Could not sync projects from MySQL:', err.message);
        return null;
      }
    };

    buildIntegratedDocument()
      .then((srcDoc) => {
        if (cancelled) return;
        iframe.srcdoc = srcDoc;
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load Integrated Calculation from backend:', err);
        setLoading(false);
      });

    const handleLoad = () => {
      setLoading(false);
      try {
        const doc = iframe.contentDocument;
        if (!doc) return;

        const fitHeight = () => {
          try {
            const h = doc.documentElement.scrollHeight || doc.body.scrollHeight;
            if (h && h >= 200 && h <= 25000) {
              iframe.style.setProperty('height', `${h + 10}px`, 'important');
            }
          } catch {}
        };

        fitHeight();
        obs = new ResizeObserver(fitHeight);
        if (doc.body) obs.observe(doc.body);

        // Sync saved projects from MySQL into the integrated module
        syncProjectsFromBackend();
      } catch (e) {
        console.warn('Integrated iframe setup warning:', e);
      }
    };

    const handleMessage = async (event) => {
      const data = event.data;
      if (!data || data.channel !== 'arus-integrated') return;
      if (data.type === 'open-load-modal') {
        const latest = (await syncProjectsFromBackend()) || data.projects || [];
        setLoadModal({
          isOpen: true,
          projects: Array.isArray(latest) ? latest : [],
          selectedIndex: Number(data.selectedIndex || 0)
        });
      } else if (data.type === 'save-project' && data.project) {
        try {
          await calculationService.saveProject({
            name: data.project.name,
            schema: data.project.schema || 'arus.integrated.design.v21',
            workspace: data.project.workspace,
            fields: data.project.fields
          });
          await syncProjectsFromBackend();
        } catch (err) {
          console.error('Failed to save project to MySQL:', err);
        }
      } else if (data.type === 'delete-project-by-id') {
        if (data.id) {
          try {
            await calculationService.deleteProject(data.id);
          } catch (err) {
            console.error('Failed to delete project from MySQL:', err);
          }
        }
        const latest = (await syncProjectsFromBackend()) || data.projects || [];
        setLoadModal((prev) => ({
          ...prev,
          projects: Array.isArray(latest) ? latest : [],
          selectedIndex: 0
        }));
      } else if (data.type === 'projects-updated') {
        setLoadModal((prev) => ({
          ...prev,
          projects: Array.isArray(data.projects) ? data.projects : [],
          selectedIndex: 0
        }));
      }
    };

    iframe.addEventListener('load', handleLoad);
    window.addEventListener('message', handleMessage);
    return () => {
      cancelled = true;
      if (obs) obs.disconnect();
      iframe.removeEventListener('load', handleLoad);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const postToIframe = (payload) => {
    iframeRef.current?.contentWindow?.postMessage(
      { channel: 'arus-integrated', ...payload },
      '*'
    );
  };

  return (
    <div className="workspace-card card" style={{ padding: 0, overflow: 'visible', position: 'relative' }}>
      {loading && <LoadingSpinner message="Opening Integrated Calculation…" />}
      <iframe
        ref={iframeRef}
        id="integrated-frame"
        title="Integrated Calculation"
        scrolling="no"
        allow="fullscreen"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals"
        style={{
          width: '100%',
          height: 'auto',
          minHeight: '400px',
          border: 'none',
          display: 'block'
        }}
      />

      <LoadProjectModal
        isOpen={loadModal.isOpen}
        projects={loadModal.projects}
        initialSelectedIndex={loadModal.selectedIndex}
        onClose={() => setLoadModal((prev) => ({ ...prev, isOpen: false }))}
        onLoadProject={(index) => {
          postToIframe({ type: 'load-project', index });
          setLoadModal((prev) => ({ ...prev, isOpen: false }));
        }}
        onDeleteProject={(index) => {
          postToIframe({ type: 'delete-project', index });
        }}
        onImportFile={async (file) => {
          try {
            const text = await file.text();
            postToIframe({ type: 'import-project-json', text });
            setLoadModal((prev) => ({ ...prev, isOpen: false }));
          } catch (err) {
            console.error('Failed to read JSON file:', err);
          }
        }}
      />
    </div>
  );
}
