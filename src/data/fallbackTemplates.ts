import type { Template } from "../types";

const baseDocument = {
  title: "Alex Johnson Portfolio",
  owner_name: "Alex Johnson",
  role: "Software Engineer",
  summary: "Software engineer focused on scalable web platforms, developer tools, and intuitive user experiences.",
  layout: "vibrant",
  contact: {
    email: "alex@example.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/alexjohnson",
    github: "github.com/alexjohnson",
  },
  navbar: [
    { label: "Experience", section_id: "experience", visible: true },
    { label: "Projects", section_id: "projects", visible: true },
    { label: "Skills", section_id: "skills", visible: true },
  ],
  sections: [
    {
      id: "hero",
      type: "hero",
      title: "Alex Johnson",
      subtitle: "Software Engineer at TechNova",
      visible: true,
      layout: "default",
      settings: {},
      items: [{ headline: "Building scalable web platforms and developer tools that ship fast.", cta: "View Projects" }],
    },
    {
      id: "experience",
      type: "timeline",
      title: "Experience",
      visible: true,
      layout: "default",
      settings: {},
      items: [
        { title: "Software Engineer", org: "TechNova Inc.", period: "Jan 2024 - Present", details: ["Architected a microservices platform", "Led migration to event-driven architecture"] },
        { title: "Frontend Developer", org: "PixelCraft Studios", period: "Jun 2022 - Dec 2023", details: ["Built real-time collaborative design tool", "Improved Lighthouse scores"] },
      ],
    },
    {
      id: "projects",
      type: "projects",
      title: "Projects",
      visible: true,
      layout: "grid",
      settings: {},
      items: [{ title: "CloudSync", description: "Real-time collaboration platform with offline sync.", metrics: "10K+ users", tech: ["React", "Node.js", "WebSocket"] }],
    },
    {
      id: "skills",
      type: "skills",
      title: "Skills",
      visible: true,
      layout: "chips",
      settings: {},
      items: [{ group: "Core", skills: ["TypeScript", "Python", "React", "Node.js", "SQL", "Docker"] }],
    },
  ],
};

export const fallbackTemplates: Template[] = [
  {
    id: "vibrant",
    name: "Vibrant",
    description: "Bold colors for energetic software portfolios.",
    category: "portfolio",
    preview_tone: "vibrant",
    document: {
      ...baseDocument,
      theme: { name: "Vibrant", primary: "#ef4444", secondary: "#2563eb", accent: "#f59e0b", background: "#fff7ed", surface: "#ffffff", text: "#111827", radius: 8, font: "Inter" },
    },
  },
  {
    id: "professional",
    name: "Professional",
    description: "Recruiter-friendly layout with quiet color and clear sections.",
    category: "portfolio",
    preview_tone: "professional",
    document: {
      ...baseDocument,
      layout: "professional",
      theme: { name: "Professional", primary: "#0f766e", secondary: "#334155", accent: "#14b8a6", background: "#f8fafc", surface: "#ffffff", text: "#111827", radius: 6, font: "Inter" },
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    description: "Dark engineering showcase for AI and automation projects.",
    category: "portfolio",
    preview_tone: "midnight",
    document: {
      ...baseDocument,
      layout: "midnight",
      theme: { name: "Midnight", primary: "#38bdf8", secondary: "#a78bfa", accent: "#facc15", background: "#020617", surface: "#0f172a", text: "#e5e7eb", radius: 8, font: "Inter" },
    },
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Content-first layout with thin rules and compact sections.",
    category: "portfolio",
    preview_tone: "minimal",
    document: {
      ...baseDocument,
      layout: "minimal",
      theme: { name: "Minimal", primary: "#111827", secondary: "#6b7280", accent: "#10b981", background: "#ffffff", surface: "#ffffff", text: "#111827", radius: 0, font: "Inter" },
    },
  },
];
