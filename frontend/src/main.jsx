import React from 'react';
import ReactDOM from 'react-dom/client';
import AuditAIConsole from './AuditAIConsole';

class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error, info) {
    console.error('AuditAI Render Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          <div style={{ maxWidth: 480, width: '100%', background: '#FFFFFF', border: '1px solid #BAE6FD', borderRadius: 14, padding: 28, boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#0284C7', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>AuditAI Console Recovery</div>
            <h2 style={{ margin: '0 0 10px', fontSize: 20, fontWeight: 800, color: '#0F172A' }}>Something interrupted the view</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#475569', lineHeight: 1.5 }}>{this.state.errorMessage}</p>
            <button
              onClick={() => { try { localStorage.removeItem('auditai_user'); localStorage.removeItem('auditai_token'); } catch {} window.location.reload(); }}
              style={{ background: 'linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '10px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            >
              Reset Session & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <AuditAIConsole />
    </RootErrorBoundary>
  </React.StrictMode>
);
