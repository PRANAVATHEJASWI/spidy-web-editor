import { Check } from "lucide-react";
import type { Template } from "../types";

type Props = {
  templates: Template[];
  selectedId: string;
  onSelect: (template: Template) => void;
};

export function TemplatePicker({ templates, selectedId, onSelect }: Props) {
  return (
    <div className="template-grid">
      {templates.map((template) => (
        <button
          className={`template-card tone-${template.preview_tone}`}
          key={template.id}
          onClick={() => onSelect(template)}
          type="button"
        >
          <span>{template.name}</span>
          <p>{template.description}</p>
          {selectedId === template.id && <Check size={18} aria-label="Selected" />}
        </button>
      ))}
    </div>
  );
}
