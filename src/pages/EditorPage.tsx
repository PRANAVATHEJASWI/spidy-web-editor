import { FolderOpen, ExternalLink, LogIn, Plus, Save, UserPlus, LogOut, ArrowLeft, Check, Sparkles, Eye, EyeOff, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import { SectionEditor } from "../components/SectionEditor";
import { TemplatePicker } from "../components/TemplatePicker";
import { ThemeEditor } from "../components/ThemeEditor";
import { fallbackTemplates } from "../data/fallbackTemplates";
import type { AuthPayload, PortfolioDocument, Runtime, Template, User } from "../types";

export function EditorPage() {
  const [templates, setTemplates] = useState<Template[]>(fallbackTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<Template>(fallbackTemplates[0]);
  const [document, setDocument] = useState<PortfolioDocument>(fallbackTemplates[0].document);
  
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authForm, setAuthForm] = useState<AuthPayload>({
    display_name: "",
    email: "",
    password: "",
  });
  
  const [projects, setProjects] = useState<Runtime[]>([]);
  const [runtime, setRuntime] = useState<Runtime | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState("Local editor ready");
  const [showPreview, setShowPreview] = useState(false);

  // Load templates from API or fallback
  useEffect(() => {
    api.templates()
      .then((data) => {
        if (data && data.length > 0) {
          setTemplates(data);
          setSelectedTemplate(data[0]);
          setDocument(data[0].document);
          setStatus("Backend templates loaded successfully");
        }
      })
      .catch(() => setStatus("Using local offline templates"));
  }, []);

  const runtimeBase = import.meta.env.VITE_RUNTIME_BASE ?? "http://127.0.0.1:5174";
  const runtimeUrl = useMemo(() => (runtime ? `${runtimeBase}/runtime/${runtime.slug}` : ""), [runtime, runtimeBase]);

  // Load user projects
  useEffect(() => {
    if (!user) {
      setProjects([]);
      return;
    }
    api.runtimes(user.id)
      .then((data) => {
        setProjects(data || []);
      })
      .catch(() => setStatus("Could not fetch user projects"));
  }, [user]);

  // Handle template selection change
  const selectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setDocument({
      ...template.document,
      owner_name: user?.display_name ?? template.document.owner_name,
      contact: { ...template.document.contact, email: user?.email ?? template.document.contact.email },
    });
    setStatus(`Selected template: ${template.name}`);
  };

  // Submit Authentication
  const submitAuth = async () => {
    if (!authForm.email || !authForm.password) {
      setStatus("Please enter email and password");
      return;
    }
    setStatus(authMode === "register" ? "Creating user..." : "Logging in...");
    try {
      const currentUser = authMode === "register"
        ? await api.createUser({
            display_name: authForm.display_name || "Portfolio Builder User",
            email: authForm.email,
            password: authForm.password,
          })
        : await api.login(authForm);
      
      setUser(currentUser);
      // prefill profile with user info
      setDocument((prev) => ({
        ...prev,
        owner_name: currentUser.display_name,
        contact: { ...prev.contact, email: currentUser.email },
      }));
      setStatus(`Logged in as ${currentUser.display_name}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Authentication failed");
    }
  };

  // Create new project draft
  const createProjectDraft = () => {
    setDocument({
      ...selectedTemplate.document,
      owner_name: user?.display_name ?? selectedTemplate.document.owner_name,
      contact: { ...selectedTemplate.document.contact, email: user?.email ?? selectedTemplate.document.contact.email },
    });
    setRuntime(null); // Mark as new project draft
    setIsEditing(true);
    setStatus(`Creating new project draft using ${selectedTemplate.name} layout`);
  };

  // Open existing project in workspace
  const openProject = (project: Runtime) => {
    const template = templates.find((item) => item.id === project.template_id) ?? selectedTemplate;
    setSelectedTemplate(template);
    setDocument(project.document);
    setRuntime(project);
    setIsEditing(true);
    setStatus(`Editing project: ${project.document.title}`);
  };

  // Publish / Save Project
  const publish = async () => {
    if (!user) {
      setStatus("Please sign in to publish a project");
      return;
    }
    setStatus("Publishing portfolio config to server...");
    try {
      const saved = runtime
        ? await api.updateRuntime(runtime.id, document)
        : await api.createRuntime(user.id, selectedTemplate.id, document);
      
      setRuntime(saved);
      setProjects((current) => {
        const existing = current.filter((project) => project.id !== saved.id);
        return [saved, ...existing];
      });
      setStatus(`Published successfully! Runtime ID: ${saved.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to publish");
    }
  };

  // Sign out user
  const handleSignOut = () => {
    setUser(null);
    setIsEditing(false);
    setRuntime(null);
    setStatus("Logged out successfully");
  };

  // Render Auth screen
  if (!user) {
    return (
      <div className="auth-landing-container">
        <div className="auth-card">
          <div className="auth-header">
            <Sparkles size={32} className="text-primary" style={{ margin: "0 auto", display: "block", color: "#3b82f6" }} />
            <h1>Spider Portfolio</h1>
            <p>Design and publish interactive websites instantly</p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab-btn ${authMode === "register" ? "active" : ""}`}
              onClick={() => setAuthMode("register")}
            >
              Register
            </button>
            <button
              type="button"
              className={`auth-tab-btn ${authMode === "login" ? "active" : ""}`}
              onClick={() => setAuthMode("login")}
            >
              Login
            </button>
          </div>

          {status && <div className="auth-status-banner">{status}</div>}

          <div className="auth-form">
            {authMode === "register" && (
              <label className="field">
                <span>Display Name</span>
                <input
                  type="text"
                  value={authForm.display_name ?? ""}
                  placeholder="e.g. Pranava Thejaswi"
                  onChange={(e) => setAuthForm({ ...authForm, display_name: e.target.value })}
                />
              </label>
            )}
            <label className="field">
              <span>Email Address</span>
              <input
                type="email"
                value={authForm.email}
                placeholder="yourname@example.com"
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={authForm.password}
                placeholder="••••••••"
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              />
            </label>

            <button type="button" className="primary-button auth-action-btn" onClick={submitAuth}>
              {authMode === "register" ? <UserPlus size={18} /> : <LogIn size={18} />}
              {authMode === "register" ? "Create Free Account" : "Access Account"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Dashboard screen
  if (!isEditing) {
    return (
      <div className="dashboard-landing-container">
        <div className="dashboard-center-panel">
          <div className="dashboard-header-block">
            <div>
              <h1>Portfolio Control Center</h1>
              <p>Welcome back, <strong>{user.display_name}</strong> ({user.email})</p>
            </div>
            <button type="button" className="primary-button user-logout-btn" onClick={handleSignOut}>
              <LogOut size={16} /> Sign Out
            </button>
          </div>

          {status && <div className="auth-status-banner" style={{ background: "#f8fafc" }}>{status}</div>}

          <div className="dashboard-grid">
            <section className="dashboard-projects-section">
              <h2>Your Portfolios</h2>
              <div className="dashboard-projects-list">
                {projects.length === 0 ? (
                  <div className="empty-projects-state">
                    <p>You haven't built any portfolios yet.</p>
                    <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Pick a template on the right to start!</span>
                  </div>
                ) : (
                  projects.map((project) => (
                    <article className="dashboard-project-row" key={project.id}>
                      <div className="proj-info">
                        <h3>{project.document.title}</h3>
                        <span>Layout: {project.document.layout} | ID: {project.id.slice(0, 8)}</span>
                      </div>
                      <div className="proj-actions">
                        <button
                          type="button"
                          className="icon-text-button"
                          onClick={() => openProject(project)}
                          title="Edit portfolio"
                        >
                          <FolderOpen size={16} /> Edit
                        </button>
                        <a
                          className="icon-button"
                          href={`${runtimeBase}/runtime/${project.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Open published runtime link"
                        >
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="dashboard-new-section">
              <h2>Create New Project</h2>
              <div className="field">
                <span>1. Select Design Template</span>
                <TemplatePicker templates={templates} selectedId={selectedTemplate.id} onSelect={selectTemplate} />
              </div>

              <div className="field">
                <span>2. Give Your Project A Title</span>
                <input
                  value={document.title}
                  onChange={(e) => setDocument({ ...document, title: e.target.value })}
                  placeholder="e.g. Pranava Software Portfolio"
                />
              </div>

              <button
                type="button"
                className="primary-button"
                onClick={createProjectDraft}
                style={{ width: "100%", height: "42px", marginTop: "8px" }}
              >
                <Plus size={18} /> Launch Custom Editor
              </button>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // Render Editor Workspace screen
  return (
    <div className="app-frame">
      <aside className="editor-rail">
        <div className="brand-block">
          <span>Editor Workspace</span>
          <h1>Editing: {document.title}</h1>
          <p>Modify design settings, sections, colors, and layouts below.</p>
        </div>

        <button type="button" className="icon-text-button secondary-btn" onClick={() => setIsEditing(false)}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <section className="panel">
          <h2>Layout Template</h2>
          <TemplatePicker templates={templates} selectedId={selectedTemplate.id} onSelect={selectTemplate} />
          {/* Identity Details and Contact & Links have been moved to the Hero section tab in SectionEditor.tsx */}
        </section>

        <section className="panel">
          <h2>Navbar Setup</h2>
          {document.navbar.map((item, index) => (
            <label className="field compact-field" key={`${item.section_id}-${index}`}>
              <span>{item.section_id} label</span>
              <input
                value={item.label}
                onChange={(event) => {
                  const navbar = [...document.navbar];
                  navbar[index] = { ...item, label: event.target.value };
                  setDocument({ ...document, navbar });
                }}
              />
            </label>
          ))}
        </section>

        <section className="panel">
          <h2>Custom Colors</h2>
          <ThemeEditor theme={document.theme} onChange={(theme) => setDocument({ ...document, theme })} />
        </section>
      </aside>

      <main className="workspace">
        <header className="workspace-toolbar">
          <div>
            <span>Status: {status}</span>
            <h2>Section Content Editor</h2>
          </div>
          <div className="toolbar-actions">
            <button type="button" className="icon-text-button secondary-btn" onClick={() => setShowPreview(!showPreview)}>
              {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
              {showPreview ? "Hide Live Preview" : "Show Live Preview"}
            </button>
            <button type="button" className="primary-button" onClick={publish}>
              <Save size={16} /> Save & Publish
            </button>
            {runtimeUrl && (
              <a className="icon-text-button active-toggle" href={runtimeUrl} target="_blank" rel="noreferrer">
                <ExternalLink size={16} /> Open Web Runtime
              </a>
            )}
          </div>
        </header>

        <div className={`work-grid ${showPreview ? "" : "no-preview"}`}>
          <section className="panel section-workbench">
            <h2>Manage Portfolio Sections</h2>
            <SectionEditor document={document} onChange={setDocument} />
          </section>
          
          {showPreview && (
            <section className="preview-pane">
              <PortfolioRenderer document={document} compact />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
