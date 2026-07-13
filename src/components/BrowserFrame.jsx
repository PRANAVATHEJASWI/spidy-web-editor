import React, { useState } from 'react';
import { Menu, X, BookOpen, ExternalLink, PenTool } from 'lucide-react';
import Hero from './Hero';

export default function BrowserFrame({ 
  resumeData, 
  isEditing, 
  onChange, 
  onNavigate 
}) {
  const runtimeUrl = import.meta.env.VITE_RUNTIME_URL || 'https://pranavathejaswi.dev';
  const { name = '', title = '', description = '', askMrNoob = null } = resumeData;
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const currentEditorUrl = typeof window !== 'undefined' ? window.location.origin : 'https://editor.pranavathejaswi.dev';

  const handleNameChange = (val) => {
    onChange({ ...resumeData, name: val });
  };

  const handleTitleChange = (val) => {
    onChange({ ...resumeData, title: val });
  };

  const handleLinkClick = (tab) => {
    onNavigate(tab);
    setDropdownOpen(false);
  };

  return (
    <div className="browser-mockup" style={{ position: 'relative' }}>
      {/* Browser Header Bar */}
      <div className="browser-header">
        <div className="browser-dots">
          <span className="browser-dot"></span>
          <span className="browser-dot"></span>
          <span className="browser-dot"></span>
        </div>
        
        <div className="browser-address-bar mono">
          {currentEditorUrl}
        </div>
        
        {/* Hamburger Expand Button */}
        <div 
          className="browser-menu-icon" 
          onClick={() => setDropdownOpen(!dropdownOpen)} 
          title="Navigation"
        >
          {dropdownOpen ? <X size={18} /> : <Menu size={18} />}
        </div>
      </div>

      {/* Dropdown Navigation Menu */}
      {dropdownOpen && (
        <div 
          style={{
            position: 'absolute',
            top: '43px',
            right: '0',
            width: '240px',
            backgroundColor: '#ffffff',
            borderLeft: '1.5px solid #000000',
            borderBottom: '1.5px solid #000000',
            zIndex: 999,
            animation: 'fadeIn 0.2s ease-out',
            boxShadow: '4px 4px 0px #000000'
          }}
          className="mono"
        >
          <ul style={{ listStyle: 'none', padding: '0.5rem 0' }}>
            <li style={{ borderBottom: '1px solid #eee' }}>
              <button 
                onClick={() => handleLinkClick('portfolio')} 
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#000'
                }}
              >
                <PenTool size={14} /> Configure Portfolio
              </button>
            </li>
            <li style={{ borderBottom: '1px solid #eee' }}>
              <button 
                onClick={() => handleLinkClick('blog')} 
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#000'
                }}
              >
                <BookOpen size={14} /> Blog Editor
              </button>
            </li>
            <li>
              <a 
                href={runtimeUrl}
                target="_blank" 
                rel="noreferrer"
                style={{
                  width: '100%',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'left',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#000',
                  textDecoration: 'none'
                }}
              >
                <ExternalLink size={14} /> Preview Live Site
              </a>
            </li>
          </ul>
        </div>
      )}

      {/* Browser Webpage Content */}
      <div className="browser-content">
        {isEditing ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className="editor-badge" style={{ alignSelf: 'flex-start' }}>Hero Banner Form</span>
            <Hero 
              name={name} 
              title={title} 
              description={description}
              askMrNoob={askMrNoob}
              contact={resumeData.contact || {}}
              isEditing={true} 
              onNameChange={handleNameChange}
              onTitleChange={handleTitleChange}
            />
          </div>
        ) : (
          <Hero 
            name={name} 
            title={title} 
            description={description}
            askMrNoob={askMrNoob}
            contact={resumeData.contact || {}}
            isEditing={false} 
          />
        )}
      </div>
    </div>
  );
}
