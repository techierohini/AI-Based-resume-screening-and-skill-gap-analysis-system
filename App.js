import React, { useState } from 'react';
import Screener from './components/Screener';
import Builder from './components/Builder';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('screener');

  return (
    <div className="app">
      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-text">ResumeAI</span>
          </div>
          <div className="nav-tabs">
            <button
              className={`nav-tab ${tab === 'screener' ? 'active' : ''}`}
              onClick={() => setTab('screener')}
            >
              <span className="tab-icon">🔍</span>
              Resume Screener
            </button>
            <button
              className={`nav-tab ${tab === 'builder' ? 'active' : ''}`}
              onClick={() => setTab('builder')}
            >
              <span className="tab-icon">✍️</span>
              Resume Builder
            </button>
          </div>
          <div className="nav-badge">
            {/* <span>Powered by HuggingFace</span> */}
          </div>
        </div>
      </nav>

      {/* ── PAGE CONTENT ── */}
      <main className="main-content">
        {tab === 'screener' ? <Screener /> : <Builder />}
      </main>
    </div>
  );
}
