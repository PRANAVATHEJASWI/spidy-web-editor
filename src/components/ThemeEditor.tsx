import type { Theme } from "../types";

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

const colorFields: (keyof Theme)[] = ["primary", "secondary", "accent", "background", "surface", "text"];
const availableFonts = ["Inter", "Playfair Display", "Space Grotesk", "JetBrains Mono", "Outfit", "Roboto"];

export function ThemeEditor({ theme, onChange }: Props) {
  return (
    <div className="panel-grid">
      <label className="field">
        <span>Font Family</span>
        <select
          value={theme.font || "Inter"}
          onChange={(event) => onChange({ ...theme, font: event.target.value })}
        >
          {availableFonts.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
          ))}
        </select>
      </label>
      {colorFields.map((field) => (
        <label className="field compact-field" key={field}>
          <span>{field}</span>
          <input
            type="color"
            value={String(theme[field])}
            onChange={(event) => onChange({ ...theme, [field]: event.target.value })}
          />
        </label>
      ))}
      <label className="field">
        <span>Radius</span>
        <input
          min="0"
          max="24"
          type="range"
          value={theme.radius}
          onChange={(event) => onChange({ ...theme, radius: Number(event.target.value) })}
        />
      </label>
    </div>
  );
}
