import { Plus, Trash2, FileJson, ChevronDown, ChevronUp, Check, X } from "lucide-react";
import { useState, useEffect } from "react";
import type { PortfolioDocument, Section, SectionType } from "../types";

type Props = {
  document: PortfolioDocument;
  onChange: (document: PortfolioDocument) => void;
};

const sectionTypes: SectionType[] = [
  "cards",
  "skills",
  "timeline",
  "projects",
  "certificates",
  "publication",
  "custom"
];

function getDefaultItemsForType(type: SectionType): Record<string, unknown>[] {
  switch (type) {
    case "skills":
      return [{ group: "Core Skills", skills: ["React", "FastAPI", "Firebase"] }];
    case "timeline":
      return [{ title: "Software Engineer", org: "TechNova", period: "2024 - Present", location: "San Francisco", details: ["Built scalable systems", "Improved API latency"] }];
    case "projects":
      return [{ title: "CloudSync", description: "Real-time collaboration platform.", metrics: "10K users", tech: ["React", "Node.js", "WebSocket"] }];
    case "certificates":
      return [{ title: "AWS Solutions Architect", issuer: "AWS", date: "Jan 2024" }];
    case "publication":
      return [{ title: "Scalable Real-Time Collaboration", venue: "Tech Journal", year: "2024" }];
    case "cards":
    default:
      return [{ title: "New Card Title", description: "Describe details of this section item." }];
  }
}

function createSection(type: SectionType): Section {
  const id = `${type}-${crypto.randomUUID().slice(0, 8)}`;
  return {
    id,
    type,
    title: type[0].toUpperCase() + type.slice(1),
    visible: true,
    layout: "default",
    items: getDefaultItemsForType(type),
    settings: {},
  };
}

export function SectionEditor({ document, onChange }: Props) {
  const [activeTabId, setActiveTabId] = useState<string | null>(document.sections[0]?.id || null);
  const [editingRaw, setEditingRaw] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Keep active tab in sync if sections change (e.g. deletion)
  useEffect(() => {
    if (document.sections.length > 0 && !document.sections.find(s => s.id === activeTabId)) {
      setActiveTabId(document.sections[0].id);
    }
  }, [document.sections, activeTabId]);

  const updateSection = (index: number, patch: Partial<Section>) => {
    const sections = [...document.sections];
    sections[index] = { ...sections[index], ...patch };
    onChange({ ...document, sections });
  };

  const removeSection = (index: number) => {
    if (document.sections[index].type === "hero") {
      alert("The Hero section cannot be deleted because it contains your core identity and contact details.");
      return;
    }
    onChange({
      ...document,
      sections: document.sections.filter((_, current) => current !== index),
    });
  };

  const updateItemsJson = (index: number, value: string) => {
    const section = document.sections[index];
    try {
      const parsed = JSON.parse(value);
      updateSection(index, {
        items: Array.isArray(parsed) ? parsed : [parsed],
        settings: { ...section.settings, invalidJson: undefined },
      });
    } catch {
      updateSection(index, {
        settings: { ...section.settings, invalidJson: value },
      });
    }
  };

  const updateItemField = (sectionIndex: number, itemIndex: number, field: string, value: unknown) => {
    const section = document.sections[sectionIndex];
    const items = [...section.items];
    items[itemIndex] = { ...items[itemIndex], [field]: value };
    updateSection(sectionIndex, { items });
  };

  const addItem = (sectionIndex: number, type: SectionType) => {
    const section = document.sections[sectionIndex];
    const defaultItem = getDefaultItemsForType(type)[0];
    updateSection(sectionIndex, {
      items: [...section.items, defaultItem],
    });
  };

  const removeItem = (sectionIndex: number, itemIndex: number) => {
    const section = document.sections[sectionIndex];
    updateSection(sectionIndex, {
      items: section.items.filter((_, current) => current !== itemIndex),
    });
  };

  const addSection = (type: SectionType) => {
    const newSection = createSection(type);
    onChange({ ...document, sections: [...document.sections, newSection] });
    setActiveTabId(newSection.id);
    setShowAddModal(false);
  };

  const activeSectionIndex = document.sections.findIndex(s => s.id === activeTabId);
  const activeSection = document.sections[activeSectionIndex];

  return (
    <div className="section-editor">
      {/* TABS HEADER */}
      <div className="section-tabs" style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "12px", borderBottom: "1px solid #e2e8f0", marginBottom: "16px" }}>
        {document.sections.map((section) => (
          <button
            type="button"
            key={section.id}
            onClick={() => {
              setActiveTabId(section.id);
              setEditingRaw(false);
            }}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: activeTabId === section.id ? "#0f172a" : "#f1f5f9",
              color: activeTabId === section.id ? "#ffffff" : "#475569",
              border: "1px solid",
              borderColor: activeTabId === section.id ? "#0f172a" : "#cbd5e1",
              fontWeight: 600,
              fontSize: "0.85rem",
              whiteSpace: "nowrap",
              opacity: section.visible ? 1 : 0.6
            }}
          >
            {section.title || "Untitled"}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#ffffff",
            color: "#3b82f6",
            border: "1px dashed #3b82f6",
            fontWeight: 600,
            fontSize: "0.85rem",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            whiteSpace: "nowrap"
          }}
        >
          <Plus size={14} /> New Section
        </button>
      </div>

      {/* ADD SECTION MODAL */}
      {showAddModal && (
        <div style={{ padding: "16px", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "12px", marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>Choose Section Type</h3>
            <button type="button" className="icon-button" onClick={() => setShowAddModal(false)}><X size={16} /></button>
          </div>
          <div className="add-row" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {sectionTypes.map((type) => (
              <button
                type="button"
                className="icon-text-button secondary-btn"
                key={type}
                onClick={() => addSection(type)}
              >
                <Plus size={14} /> {type}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ACTIVE SECTION EDITOR */}
      {activeSection && (
        <article className="editor-card" key={activeSection.id}>
          <div className="editor-card-head" style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: "12px", marginBottom: "12px" }}>
            <div className="head-left">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={activeSection.visible}
                  onChange={(event) => updateSection(activeSectionIndex, { visible: event.target.checked })}
                />
                <span className="section-badge">{activeSection.type}</span>
              </label>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b", marginLeft: "8px" }}>
                {activeSection.visible ? "Visible" : "Hidden"}
              </span>
            </div>
            <div className="head-actions">
              <button
                type="button"
                className={`icon-button ${editingRaw ? "active-toggle" : ""}`}
                onClick={() => setEditingRaw(!editingRaw)}
                title="Toggle JSON editor"
              >
                <FileJson size={16} />
              </button>
              <button
                type="button"
                className="icon-button danger"
                onClick={() => removeSection(activeSectionIndex)}
                aria-label="Delete section"
                title="Delete Section"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="editor-card-body">
            <div className="form-group-row">
              <label className="field">
                <span>Section Title</span>
                <input
                  value={activeSection.title}
                  onChange={(event) => updateSection(activeSectionIndex, { title: event.target.value })}
                  placeholder={`${activeSection.type} section title`}
                />
              </label>
              <label className="field">
                <span>Subtitle (Optional)</span>
                <input
                  value={activeSection.subtitle ?? ""}
                  onChange={(event) => updateSection(activeSectionIndex, { subtitle: event.target.value })}
                  placeholder="Section subtitle"
                />
              </label>
            </div>

            {editingRaw ? (
              <label className="field">
                <div className="field-header">
                  <span>Raw Items JSON</span>
                  {activeSection.settings.invalidJson && <span className="error-text">Invalid JSON syntax!</span>}
                </div>
                <textarea
                  className={activeSection.settings.invalidJson ? "input-error" : ""}
                  value={
                    activeSection.settings.invalidJson !== undefined
                      ? String(activeSection.settings.invalidJson)
                      : JSON.stringify(activeSection.items, null, 2)
                  }
                  onChange={(event) => updateItemsJson(activeSectionIndex, event.target.value)}
                  rows={12}
                />
              </label>
            ) : (
              <div className="items-visual-editor">
                {activeSection.items.map((item, itemIndex) => (
                  <div className="sub-item-card" key={itemIndex}>
                    <div className="sub-item-card-header">
                      <span>Item #{itemIndex + 1}</span>
                      <button
                        type="button"
                        className="item-delete-btn"
                        onClick={() => removeItem(activeSectionIndex, itemIndex)}
                        title="Delete Item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Render fields dynamically based on section type */}
                    {activeSection.type === "hero" && (
                      <div className="sub-item-fields">
                        <div className="form-group-row">
                          <label className="field">
                            <span>Your Name</span>
                            <input
                              value={document.owner_name}
                              onChange={(e) => onChange({ ...document, owner_name: e.target.value })}
                              placeholder="e.g. Alex Johnson"
                            />
                          </label>
                          <label className="field">
                            <span>Current Role</span>
                            <input
                              value={document.role}
                              onChange={(e) => onChange({ ...document, role: e.target.value })}
                              placeholder="e.g. Software Engineer"
                            />
                          </label>
                        </div>
                        <label className="field">
                          <span>Avatar / Profile Picture URL (Optional)</span>
                          <input
                            value={document.avatar_url ?? ""}
                            onChange={(e) => onChange({ ...document, avatar_url: e.target.value })}
                            placeholder="https://example.com/my-photo.jpg"
                          />
                        </label>
                        <label className="field">
                          <span>Portfolio Title</span>
                          <input
                            value={document.title}
                            onChange={(e) => onChange({ ...document, title: e.target.value })}
                          />
                        </label>
                        <label className="field">
                          <span>Summary Intro</span>
                          <textarea
                            value={document.summary}
                            onChange={(e) => onChange({ ...document, summary: e.target.value })}
                            rows={3}
                          />
                        </label>
                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Contact & Links</h3>
                            <button
                              type="button"
                              className="icon-text-button add-item-btn"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', height: 'auto' }}
                              onClick={() => {
                                const newKey = prompt("Enter link name (e.g. GitHub, LinkedIn)");
                                if (newKey && !document.contact[newKey]) {
                                  onChange({ ...document, contact: { ...document.contact, [newKey]: "" } });
                                }
                              }}
                            >
                              <Plus size={12} /> Add Link
                            </button>
                          </div>
                          {Object.entries(document.contact).map(([key, value]) => (
                            <label className="field compact-field" key={key}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase"}}>{key}</span>
                                <button
                                  type="button"
                                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                                  onClick={() => {
                                    const newContact = { ...document.contact };
                                    delete newContact[key];
                                    onChange({ ...document, contact: newContact });
                                  }}
                                  title="Remove Link"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                              <input
                                value={value}
                                onChange={(event) => onChange({ ...document, contact: { ...document.contact, [key]: event.target.value } })}
                                placeholder={`Enter ${key}...`}
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeSection.type === "skills" && (
                      <div className="sub-item-fields">
                        <label className="field">
                          <span>Skill Group Name</span>
                          <input
                            value={String(item.group ?? item.title ?? "")}
                            onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "group", e.target.value)}
                            placeholder="e.g. Frontend, Databases"
                          />
                        </label>
                        <label className="field">
                          <span>Skills List (Comma separated)</span>
                          <input
                            value={Array.isArray(item.skills) ? (item.skills as string[]).join(", ") : ""}
                            onChange={(e) =>
                              updateItemField(
                                activeSectionIndex,
                                itemIndex,
                                "skills",
                                e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                              )
                            }
                            placeholder="React, Vue, HTML, CSS"
                          />
                        </label>
                      </div>
                    )}

                    {activeSection.type === "timeline" && (
                      <div className="sub-item-fields">
                        <div className="form-group-row">
                          <label className="field">
                            <span>Job/Education Title</span>
                            <input
                              value={String(item.title ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "title", e.target.value)}
                              placeholder="e.g. Software Engineer"
                            />
                          </label>
                          <label className="field">
                            <span>Organization</span>
                            <input
                              value={String(item.org ?? item.school ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "org", e.target.value)}
                              placeholder="e.g. TechNova, University"
                            />
                          </label>
                        </div>
                        <div className="form-group-row">
                          <label className="field">
                            <span>Period</span>
                            <input
                              value={String(item.period ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "period", e.target.value)}
                              placeholder="e.g. Jan 2024 - Present"
                            />
                          </label>
                          <label className="field">
                            <span>Location</span>
                            <input
                              value={String(item.location ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "location", e.target.value)}
                              placeholder="e.g. San Francisco, Remote"
                            />
                          </label>
                        </div>
                        <label className="field">
                          <span>Details / Bullet points (one per line)</span>
                          <textarea
                            value={Array.isArray(item.details) ? (item.details as string[]).join("\n") : ""}
                            onChange={(e) =>
                              updateItemField(
                                activeSectionIndex,
                                itemIndex,
                                "details",
                                e.target.value.split("\n").filter(Boolean)
                              )
                            }
                            placeholder="Built scalable systems&#10;Improved API latency"
                            rows={3}
                          />
                        </label>
                      </div>
                    )}

                    {activeSection.type === "projects" && (
                      <div className="sub-item-fields">
                        <div className="form-group-row">
                          <label className="field">
                            <span>Project Name</span>
                            <input
                              value={String(item.title ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "title", e.target.value)}
                              placeholder="e.g. CloudSync Platform"
                            />
                          </label>
                          <label className="field">
                            <span>Key Metric / Result</span>
                            <input
                              value={String(item.metrics ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "metrics", e.target.value)}
                              placeholder="e.g. 94% accuracy, 25% speedup"
                            />
                          </label>
                        </div>
                        <label className="field">
                          <span>Tech Stack (Comma separated)</span>
                          <input
                            value={Array.isArray(item.tech) ? (item.tech as string[]).join(", ") : ""}
                            onChange={(e) =>
                              updateItemField(
                                activeSectionIndex,
                                itemIndex,
                                "tech",
                                e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                              )
                            }
                            placeholder="React, Node.js, WebSocket"
                          />
                        </label>
                        <label className="field">
                          <span>Description</span>
                          <textarea
                            value={String(item.description ?? "")}
                            onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "description", e.target.value)}
                            placeholder="Describe the project achievements and functionality..."
                            rows={3}
                          />
                        </label>
                      </div>
                    )}

                    {activeSection.type === "certificates" && (
                      <div className="sub-item-fields">
                        <label className="field">
                          <span>Certificate Title</span>
                          <input
                            value={String(item.title ?? "")}
                            onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "title", e.target.value)}
                            placeholder="e.g. AWS Solutions Architect"
                          />
                        </label>
                        <div className="form-group-row">
                          <label className="field">
                            <span>Issuer</span>
                            <input
                              value={String(item.issuer ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "issuer", e.target.value)}
                              placeholder="e.g. Google Cloud, AWS"
                            />
                          </label>
                          <label className="field">
                            <span>Date (Optional)</span>
                            <input
                              value={String(item.date ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "date", e.target.value)}
                              placeholder="e.g. Feb 2025"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {activeSection.type === "publication" && (
                      <div className="sub-item-fields">
                        <label className="field">
                          <span>Publication Title</span>
                          <input
                            value={String(item.title ?? "")}
                            onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "title", e.target.value)}
                            placeholder="e.g. Scalable Real-Time Collaboration"
                          />
                        </label>
                        <div className="form-group-row">
                          <label className="field">
                            <span>Venue / Journal / Conf</span>
                            <input
                              value={String(item.venue ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "venue", e.target.value)}
                              placeholder="e.g. IEEE, IJACEN"
                            />
                          </label>
                          <label className="field">
                            <span>Year</span>
                            <input
                              value={String(item.year ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "year", e.target.value)}
                              placeholder="e.g. 2025"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {activeSection.type !== "hero" &&
                      activeSection.type !== "skills" &&
                      activeSection.type !== "timeline" &&
                      activeSection.type !== "projects" &&
                      activeSection.type !== "certificates" &&
                      activeSection.type !== "publication" && (
                        <div className="sub-item-fields">
                          <label className="field">
                            <span>Title</span>
                            <input
                              value={String(item.title ?? item.name ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "title", e.target.value)}
                              placeholder="Item Title"
                            />
                          </label>
                          <label className="field">
                            <span>Description</span>
                            <textarea
                              value={String(item.description ?? item.details ?? "")}
                              onChange={(e) => updateItemField(activeSectionIndex, itemIndex, "description", e.target.value)}
                              placeholder="Item description or contents..."
                              rows={3}
                            />
                          </label>
                        </div>
                      )}
                  </div>
                ))}

                {activeSection.type !== "hero" && (
                  <button
                    type="button"
                    className="icon-text-button add-item-btn"
                    onClick={() => addItem(activeSectionIndex, activeSection.type)}
                  >
                    <Plus size={14} /> Add Item to {activeSection.title}
                  </button>
                )}
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
