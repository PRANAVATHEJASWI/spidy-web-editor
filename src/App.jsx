import React, { useState, useEffect } from 'react';
import { Lock, Save, BookOpen, PenTool, ExternalLink, Plus } from 'lucide-react';
import BrowserFrame from './components/BrowserFrame';
import BlogSection from './components/BlogSection';
import ResumeSection from './components/ResumeSection';

export default function App() {
  const runtimeUrl = (import.meta.env.VITE_RUNTIME_URL || 'https://spidy-web-runtime.onrender.com').replace(/\/$/, '');
  const apiBase = (import.meta.env.VITE_API_URL || 'https://spidy-web-backend.onrender.com').replace(/\/$/, '');
  const apiUrl = (path) => `${apiBase}${path}`;
  const [activeTab, setActiveTab] = useState('portfolio'); // 'portfolio' or 'blog'
  const [editorSection, setEditorSection] = useState('contact');
  const [resumeData, setResumeData] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [isEditing, setIsEditing] = useState(true); // Always true on editor server
  const [authToken, setAuthToken] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [tokenRole, setTokenRole] = useState('editor');
  const [backendStatus, setBackendStatus] = useState({ auth_enabled: false, firebase_connected: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch initial data
  useEffect(() => {
    async function initFetch() {
      try {
        setLoading(true);
        // Check backend status
        const statusRes = await fetch(apiUrl('/api/status'));
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          setBackendStatus(statusData);
          
          if (statusData.auth_enabled) {
            setShowAuthModal(true);
          }
        }

        // Fetch resume
        const resumeRes = await fetch(apiUrl('/api/resume'));
        if (!resumeRes.ok) throw new Error('Failed to load resume details.');
        const resumeJson = await resumeRes.json();
        setResumeData(resumeJson);

        // Fetch blogs
        const blogsRes = await fetch(apiUrl('/api/blogs'));
        if (!blogsRes.ok) throw new Error('Failed to load blog posts.');
        const blogsJson = await blogsRes.json();
        setBlogs(blogsJson);

        setError(null);
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Could not connect to the backend. Make sure the FastAPI server is running on port 8000.');
      } finally {
        setLoading(false);
      }
    }

    initFetch();
  }, []);

  // Fetch blogs helper
  const refreshBlogs = async () => {
    try {
      const res = await fetch(apiUrl('/api/blogs'));
      if (res.ok) {
        const json = await res.json();
        setBlogs(json);
      }
    } catch (e) {
      console.error('Error refreshing blogs:', e);
    }
  };

  // Helper headers for authenticated requests
  const getAuthHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  // Submit Password for Auth
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (passwordInput) {
      try {
        const res = await fetch(apiUrl('/api/auth/verify'), {
          headers: { 'Authorization': `Bearer ${passwordInput}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.role === 'none') {
            alert('Invalid token');
            return;
          }
          setAuthToken(passwordInput);
          setIsEditing(true);
          setTokenRole(data.role);
          setShowAuthModal(false);
          setPasswordInput('');
        } else {
          alert('Failed to verify token');
        }
      } catch (err) {
        console.error(err);
        alert('Error connecting to authentication server.');
      }
    }
  };

  // Save Resume API call
  const handleSaveResume = async () => {
    try {
      const res = await fetch(apiUrl('/api/resume'), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(resumeData)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to update resume details on server.');
      }
      
      alert('Resume configuration saved successfully!');
    } catch (err) {
      alert(`Save failed: ${err.message}`);
    }
  };

  // Save/Create Blog API call
  const handleSaveBlog = async (blogId, payload, isUpdate) => {
    try {
      const url = isUpdate ? apiUrl(`/api/blogs/${blogId}`) : apiUrl('/api/blogs');
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to persist blog post.');
      }

      await refreshBlogs();
      alert(isUpdate ? 'Blog post updated!' : 'Blog post created successfully!');
      return true;
    } catch (err) {
      alert(`Save failed: ${err.message}`);
      return false;
    }
  };

  // Delete Blog API call
  const handleDeleteBlog = async (blogId) => {
    try {
      const res = await fetch(apiUrl(`/api/blogs/${blogId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to delete blog post.');
      }

      await refreshBlogs();
      alert('Blog post deleted.');
      return true;
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
      return false;
    }
  };

  // Resume Form modification helpers
  const updateResumeField = (field, value) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  const updateContactField = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      contact: { ...prev.contact, [field]: value }
    }));
  };

  const updateArrayItem = (section, index, field, value) => {
    setResumeData(prev => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [section]: updated };
    });
  };

  const addArrayItem = (section, defaultObj) => {
    setResumeData(prev => ({
      ...prev,
      [section]: [...prev[section], defaultObj]
    }));
  };

  const removeArrayItem = (section, index) => {
    setResumeData(prev => {
      const updated = [...prev[section]];
      updated.splice(index, 1);
      return { ...prev, [section]: updated };
    });
  };

  const handleSkillsChange = (category, value) => {
    const list = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setResumeData(prev => ({
      ...prev,
      skills: { ...prev.skills, [category]: list }
    }));
  };

  return (
    <div>
      {/* Navigation Header */}
      <nav className="site-nav">
        <div className="site-logo mono">
          PRANAVA THEJASWI &bull; EDITOR
        </div>
        <div className="nav-links">
          <button 
            className={`nav-btn ${activeTab === 'portfolio' ? 'active' : ''}`} 
            onClick={() => setActiveTab('portfolio')}
          >
            <PenTool size={14} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} /> Resume Config
          </button>
          <button 
            className={`nav-btn ${activeTab === 'blog' ? 'active' : ''}`} 
            onClick={() => setActiveTab('blog')}
          >
            <BookOpen size={14} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} /> Blog Config
          </button>
          <a 
            href={runtimeUrl}
            target="_blank" 
            rel="noreferrer"
            className="btn btn-sm btn-solid mono"
            style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
          >
            Live Site <ExternalLink size={12} style={{ marginLeft: '0.2rem' }} />
          </a>
        </div>
      </nav>

      {/* Error Banner */}
      {error && (
        <div style={{ backgroundColor: '#000', color: '#fff', borderBottom: '1px solid #000', padding: '1rem', textAlign: 'center' }} className="mono">
          <p style={{ fontWeight: '700' }}>[ WARNING ]</p>
          <p style={{ fontSize: '0.9rem' }}>{error}</p>
          <p style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '0.5rem' }}>Running in offline editor emulation.</p>
        </div>
      )}

      {/* Loading Screen */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <div className="mono" style={{ fontSize: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
            Loading Editor Workspace...
          </div>
        </div>
      ) : (
        <div className="container">
          {/* Portfolio Tab */}
          {activeTab === 'portfolio' && resumeData && (
            <div>
              {/* Header Editor Controls */}
              <div className="editor-actions-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {tokenRole === 'readonly' && (
                  <span className="mono" style={{ backgroundColor: '#ffeb3b', padding: '0.2rem 0.5rem', fontWeight: 'bold', fontSize: '0.8rem' }}>READ-ONLY MODE</span>
                )}
                <button className="btn btn-solid" onClick={handleSaveResume} disabled={tokenRole === 'readonly'}>
                  <Save size={16} /> Save Portfolio Config
                </button>
              </div>

              {/* Browser Hero Component */}
              <BrowserFrame 
                resumeData={resumeData} 
                isEditing={true}
                onChange={setResumeData}
                onNavigate={setActiveTab}
              />

              {/* Editor Sub-Navigation Tabs */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '2rem 0' }}>
                {[
                  { id: 'contact', label: 'Hero & Contact' },
                  { id: 'education', label: 'Education' },
                  { id: 'experience', label: 'Experience' },
                  { id: 'projects', label: 'Projects' },
                  { id: 'skills', label: 'Skills' },
                  { id: 'certificates', label: 'Certificates' },
                  { id: 'publications', label: 'Publications' },
                  { id: 'custom', label: 'Custom Sections' },
                  { id: 'mrnoob', label: 'Ask MrNoob' }
                ].map(tab => (
                  <button 
                    key={tab.id}
                    className={`btn btn-sm ${editorSection === tab.id ? 'btn-solid' : ''}`}
                    onClick={() => setEditorSection(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Resume Sheet Form */}
              <div className="resume-container">
                {editorSection === 'contact' && (
                  <header className="resume-header" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <span className="editor-badge">Contact Information</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>Browser Description (Shows below title)</label>
                      <textarea className="form-control" rows={3} value={resumeData.description || ''} onChange={(e) => updateResumeField('description', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Display Subtitle (e.g. Software Engineer &bull; Azentio)</label>
                      <input type="text" className="form-control" value={resumeData.subTitle} onChange={(e) => updateResumeField('subTitle', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input type="text" className="form-control" value={resumeData.contact.phone} onChange={(e) => updateContactField('phone', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input type="text" className="form-control" value={resumeData.contact.email} onChange={(e) => updateContactField('email', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>LinkedIn URL</label>
                      <input type="text" className="form-control" value={resumeData.contact.linkedin} onChange={(e) => updateContactField('linkedin', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>GitHub URL</label>
                      <input type="text" className="form-control" value={resumeData.contact.github} onChange={(e) => updateContactField('github', e.target.value)} />
                    </div>
                  </div>

                  <span className="editor-badge">Extra URLs</span>
                  <div>
                    {resumeData.contact.extraUrls && resumeData.contact.extraUrls.map((urlObj, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                        <div className="form-group">
                          <label>Label</label>
                          <input type="text" className="form-control" value={urlObj.label} onChange={(e) => {
                            const updated = [...resumeData.contact.extraUrls];
                            updated[idx].label = e.target.value;
                            updateContactField('extraUrls', updated);
                          }} />
                        </div>
                        <div className="form-group">
                          <label>URL</label>
                          <input type="text" className="form-control" value={urlObj.url} onChange={(e) => {
                            const updated = [...resumeData.contact.extraUrls];
                            updated[idx].url = e.target.value;
                            updateContactField('extraUrls', updated);
                          }} />
                        </div>
                        <button className="btn btn-sm" style={{ color: 'red', borderColor: 'red', marginTop: '20px' }} onClick={() => {
                          const updated = [...resumeData.contact.extraUrls];
                          updated.splice(idx, 1);
                          updateContactField('extraUrls', updated);
                        }}>Remove</button>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => updateContactField('extraUrls', [...(resumeData.contact.extraUrls || []), { label: '', url: '' }])}>
                      + Add Extra URL
                    </button>
                  </div>
                </header>
                )}

                {/* EDUCATION CONFIG */}
                {editorSection === 'education' && (
                <ResumeSection title="Education Setup">
                  <div>
                    {resumeData.education.map((edu, idx) => (
                      <div key={idx} className="editor-list-item">
                        <button className="editor-item-remove" onClick={() => removeArrayItem('education', idx)}>Remove</button>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className="form-group">
                            <label>Institution</label>
                            <input type="text" className="form-control" value={edu.institution} onChange={(e) => updateArrayItem('education', idx, 'institution', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Degree</label>
                            <input type="text" className="form-control" value={edu.degree} onChange={(e) => updateArrayItem('education', idx, 'degree', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>CGPA</label>
                            <input type="text" className="form-control" value={edu.cgpa} onChange={(e) => updateArrayItem('education', idx, 'cgpa', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Duration / Years</label>
                            <input type="text" className="form-control" value={edu.duration} onChange={(e) => updateArrayItem('education', idx, 'duration', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Link / URL (Optional)</label>
                            <input type="text" className="form-control" value={edu.link || ''} onChange={(e) => updateArrayItem('education', idx, 'link', e.target.value)} />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => addArrayItem('education', { institution: '', degree: '', cgpa: '', duration: '' })}>
                      + Add Education Item
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* EXPERIENCE CONFIG */}
                {editorSection === 'experience' && (
                <ResumeSection title="Experience Setup">
                  <div>
                    {resumeData.experience.map((exp, idx) => (
                      <div key={idx} className="editor-list-item">
                        <button className="editor-item-remove" onClick={() => removeArrayItem('experience', idx)}>Remove</button>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className="form-group">
                            <label>Role</label>
                            <input type="text" className="form-control" value={exp.role} onChange={(e) => updateArrayItem('experience', idx, 'role', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Company / Agency</label>
                            <input type="text" className="form-control" value={exp.company} onChange={(e) => updateArrayItem('experience', idx, 'company', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Location (City)</label>
                            <input type="text" className="form-control" value={exp.location} onChange={(e) => updateArrayItem('experience', idx, 'location', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Duration Range (e.g. Jun 2025 - Present)</label>
                            <input type="text" className="form-control" value={exp.duration} onChange={(e) => updateArrayItem('experience', idx, 'duration', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Link / URL (Optional)</label>
                            <input type="text" className="form-control" value={exp.link || ''} onChange={(e) => updateArrayItem('experience', idx, 'link', e.target.value)} />
                          </div>
                        </div>
                        <div className="form-group" style={{ marginTop: '1rem' }}>
                          <label>Work Highlights (One bullet point highlight per line)</label>
                          <textarea 
                            className="form-control" 
                            value={exp.highlights.join('\n')} 
                            onChange={(e) => updateArrayItem('experience', idx, 'highlights', e.target.value.split('\n'))}
                            placeholder="- Developed automations...&#10;- Fixed backend pipelines..."
                          />
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => addArrayItem('experience', { role: '', company: '', location: '', duration: '', highlights: [] })}>
                      + Add Experience Item
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* PROJECTS CONFIG */}
                {editorSection === 'projects' && (
                <ResumeSection title="Projects Setup">
                  <div>
                    {resumeData.projects.map((proj, idx) => (
                      <div key={idx} className="editor-list-item">
                        <button className="editor-item-remove" onClick={() => removeArrayItem('projects', idx)}>Remove</button>
                        <div className="form-group">
                          <label>Project Title</label>
                          <input type="text" className="form-control" value={proj.title} onChange={(e) => updateArrayItem('projects', idx, 'title', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Tech Stack Used (comma-separated)</label>
                          <input type="text" className="form-control" value={proj.techStack} onChange={(e) => updateArrayItem('projects', idx, 'techStack', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Link / URL (Optional)</label>
                          <input type="text" className="form-control" value={proj.link || ''} onChange={(e) => updateArrayItem('projects', idx, 'link', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Highlights (One bullet point per line)</label>
                          <textarea 
                            className="form-control" 
                            value={proj.highlights.join('\n')} 
                            onChange={(e) => updateArrayItem('projects', idx, 'highlights', e.target.value.split('\n'))}
                          />
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => addArrayItem('projects', { title: '', techStack: '', highlights: [] })}>
                      + Add Project Item
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* SKILLS CONFIG */}
                {editorSection === 'skills' && (
                <ResumeSection title="Technical Skills Setup">
                  <div style={{ border: '1px solid #000', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label>Languages (comma separated list)</label>
                      <input type="text" className="form-control" value={resumeData.skills.languages.join(', ')} onChange={(e) => handleSkillsChange('languages', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Automation & Testing (comma separated list)</label>
                      <input type="text" className="form-control" value={resumeData.skills.automationTesting.join(', ')} onChange={(e) => handleSkillsChange('automationTesting', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>AI & LLM (comma separated list)</label>
                      <input type="text" className="form-control" value={resumeData.skills.aiLlm.join(', ')} onChange={(e) => handleSkillsChange('aiLlm', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Tools & Technologies (comma separated list)</label>
                      <input type="text" className="form-control" value={resumeData.skills.toolsTechnologies.join(', ')} onChange={(e) => handleSkillsChange('toolsTechnologies', e.target.value)} />
                    </div>
                  </div>
                </ResumeSection>
                )}

                {/* CERTIFICATES CONFIG */}
                {editorSection === 'certificates' && (
                <ResumeSection title="Certificates Setup">
                  <div>
                    {resumeData.certificates.map((cert, idx) => (
                      <div key={idx} className="form-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={cert} 
                          onChange={(e) => {
                            const updated = [...resumeData.certificates];
                            updated[idx] = e.target.value;
                            updateResumeField('certificates', updated);
                          }} 
                        />
                        <button className="btn btn-sm" style={{ height: '42px', color: 'red', borderColor: 'red' }} onClick={() => {
                          const updated = [...resumeData.certificates];
                          updated.splice(idx, 1);
                          updateResumeField('certificates', updated);
                        }}>
                          Delete
                        </button>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => updateResumeField('certificates', [...resumeData.certificates, ''])}>
                      + Add Certificate Item
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* PUBLICATIONS CONFIG */}
                {editorSection === 'publications' && (
                <ResumeSection title="Publications Setup">
                  <div>
                    {resumeData.publications.map((pub, idx) => (
                      <div key={idx} className="editor-list-item">
                        <button className="editor-item-remove" onClick={() => removeArrayItem('publications', idx)}>Remove</button>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className="form-group">
                            <label>Publication Title</label>
                            <input type="text" className="form-control" value={pub.title} onChange={(e) => updateArrayItem('publications', idx, 'title', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Journal Name</label>
                            <input type="text" className="form-control" value={pub.journal} onChange={(e) => updateArrayItem('publications', idx, 'journal', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Volume / Issue Details</label>
                            <input type="text" className="form-control" value={pub.volumeInfo} onChange={(e) => updateArrayItem('publications', idx, 'volumeInfo', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Paper Link (URL)</label>
                            <input type="text" className="form-control" value={pub.url} onChange={(e) => updateArrayItem('publications', idx, 'url', e.target.value)} />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-sm" onClick={() => addArrayItem('publications', { title: '', journal: '', volumeInfo: '', url: '' })}>
                      + Add Publication Item
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* CUSTOM SECTIONS CONFIG */}
                {editorSection === 'custom' && (
                <ResumeSection title="Custom Sections Setup">
                  <div>
                    {resumeData.customSections && resumeData.customSections.map((sec, secIdx) => (
                      <div key={secIdx} className="editor-list-item" style={{ border: '2px dashed #000' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                          <h4 className="mono" style={{ margin: 0 }}>Custom Section {secIdx + 1}</h4>
                          <button className="editor-item-remove" onClick={() => removeArrayItem('customSections', secIdx)}>Remove Section</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className="form-group">
                            <label>Section Title</label>
                            <input type="text" className="form-control" value={sec.title} onChange={(e) => updateArrayItem('customSections', secIdx, 'title', e.target.value)} />
                          </div>
                          <div className="form-group">
                            <label>Section Display Type</label>
                            <select className="form-control" value={sec.type || 'list'} onChange={(e) => updateArrayItem('customSections', secIdx, 'type', e.target.value)}>
                              <option value="list">Bullet List</option>
                              <option value="grid">Grid Layout</option>
                              <option value="badges">Inline Badges</option>
                            </select>
                          </div>
                        </div>
                        <div style={{ marginTop: '1.5rem' }}>
                          <span className="editor-badge">Section Items</span>
                          {sec.items.map((item, itemIdx) => (
                            <div key={itemIdx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                              <div className="form-group">
                                <label>Item Text / Description</label>
                                <textarea className="form-control" rows={2} value={item.text} onChange={(e) => {
                                  const updated = [...resumeData.customSections];
                                  updated[secIdx].items[itemIdx].text = e.target.value;
                                  updateResumeField('customSections', updated);
                                }} />
                              </div>
                              <div className="form-group">
                                <label>Link (Optional)</label>
                                <input type="text" className="form-control" value={item.link || ''} onChange={(e) => {
                                  const updated = [...resumeData.customSections];
                                  updated[secIdx].items[itemIdx].link = e.target.value;
                                  updateResumeField('customSections', updated);
                                }} />
                              </div>
                              <button className="btn btn-sm" style={{ color: 'red', borderColor: 'red' }} onClick={() => {
                                const updated = [...resumeData.customSections];
                                updated[secIdx].items.splice(itemIdx, 1);
                                updateResumeField('customSections', updated);
                              }}>Remove</button>
                            </div>
                          ))}
                          <button className="btn btn-sm" onClick={() => {
                            const updated = [...resumeData.customSections];
                            updated[secIdx].items.push({ text: '', link: '' });
                            updateResumeField('customSections', updated);
                          }}>+ Add Item</button>
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-solid" style={{ width: '100%' }} onClick={() => updateResumeField('customSections', [...(resumeData.customSections || []), { title: 'New Section', type: 'list', items: [] }])}>
                      + Add New Custom Section
                    </button>
                  </div>
                </ResumeSection>
                )}

                {/* ASK MR NOOB CONFIG */}
                {editorSection === 'mrnoob' && (
                <ResumeSection title="Ask MrNoob AI Setup">
                  <div className="editor-list-item">
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                      <input type="checkbox" id="mrNoobEnabled" checked={resumeData.askMrNoob?.enabled || false} onChange={(e) => {
                        updateResumeField('askMrNoob', { ...(resumeData.askMrNoob || {}), enabled: e.target.checked });
                      }} style={{ width: '20px', height: '20px' }} />
                      <label htmlFor="mrNoobEnabled" style={{ margin: 0, fontWeight: 'bold' }}>Enable Ask MrNoob Button (Note: Logic added later)</label>
                    </div>
                    <div className="form-group">
                      <label>Button Label</label>
                      <input type="text" className="form-control" value={resumeData.askMrNoob?.label || ''} onChange={(e) => {
                        updateResumeField('askMrNoob', { ...(resumeData.askMrNoob || {}), label: e.target.value });
                      }} />
                    </div>
                    <div className="form-group">
                      <label>Disabled Hover Message (when disabled)</label>
                      <input type="text" className="form-control" value={resumeData.askMrNoob?.disabledMessage || ''} onChange={(e) => {
                        updateResumeField('askMrNoob', { ...(resumeData.askMrNoob || {}), disabledMessage: e.target.value });
                      }} />
                    </div>
                  </div>
                </ResumeSection>
                )}

                <div style={{ textAlign: 'center', padding: '3rem 0', borderTop: '1px solid #000', marginTop: '3rem' }}>
                  <button className="btn btn-solid" style={{ fontSize: '1.1rem', padding: '1rem 2rem' }} onClick={handleSaveResume} disabled={tokenRole === 'readonly'}>
                    <Save size={18} /> Save Portfolio Config
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Blogs Tab */}
          {activeTab === 'blog' && (
            <BlogSection 
              blogs={blogs} 
              isEditing={true} 
              onSaveBlog={handleSaveBlog}
              onDeleteBlog={handleDeleteBlog}
            />
          )}
        </div>
      )}

      {/* Access Token Authentication Modal */}
      {showAuthModal && (
        <div className="auth-overlay">
          <div className="auth-modal">
            <h3 className="mono" style={{ textAlign: 'center', marginBottom: '1rem', textTransform: 'uppercase' }}>
              Editor Lock Enabled
            </h3>
            <p style={{ fontSize: '0.85rem', textAlign: 'center', marginBottom: '1.5rem', opacity: 0.8 }}>
              This administration workspace is secure. Please input the passcode token to proceed.
            </p>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <input
                  type="password"
                  className="form-control"
                  placeholder="Passcode Key"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-solid" style={{ flexGrow: 1, justifyContent: 'center' }}>
                  Unlock Configurator
                </button>
                <button 
                  type="button" 
                  className="btn" 
                  style={{ flexGrow: 1, justifyContent: 'center' }} 
                  onClick={() => {
                    // Redirect back to the runtime public site if canceled
                    window.location.href = runtimeUrl;
                  }}
                >
                  Go to Live Site
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* tag-liner requested by user */}
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', margin: '4rem 0 2rem' }}>
          <div style={{ flexGrow: 1, height: '1.5px', backgroundColor: '#000' }} />
          <span style={{ padding: '0 1.5rem', fontSize: '0.75rem', letterSpacing: '0.25em', fontWeight: 'bold', textAlign: 'center' }} className="mono">
            By MrPTNM - A Personal Portfolio & Blog
          </span>
          <div style={{ flexGrow: 1, height: '1.5px', backgroundColor: '#000' }} />
        </div>
      </div>

      {/* Footer Branding */}
      <footer style={{ padding: '1rem 0 3rem', textAlign: 'center' }} className="mono">
        <p style={{ fontSize: '0.8rem', letterSpacing: '0.15em' }}>
          &copy; {new Date().getFullYear()} PRANAVA THEJASWI N M. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
}
