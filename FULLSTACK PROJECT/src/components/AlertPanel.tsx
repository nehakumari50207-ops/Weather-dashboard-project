import type { AlertPreferences } from "../types";

type AlertPanelProps = {
  permissionLabel: string;
  alertPreferences: AlertPreferences;
  onPermissionClick: () => void;
  onTogglePreference: (key: keyof AlertPreferences) => void;
};

export const AlertPanel = ({
  permissionLabel,
  alertPreferences,
  onPermissionClick,
  onTogglePreference
}: AlertPanelProps) => (
  <article className="panel">
    <div className="panel-heading">
      <div>
        <p className="eyebrow">Alerts</p>
        <h3>PWA notification center</h3>
      </div>
      <button className="secondary-button" onClick={onPermissionClick} type="button">
        {permissionLabel}
      </button>
    </div>
    <div className="chip-grid">
      {(Object.keys(alertPreferences) as Array<keyof AlertPreferences>).map((key) => (
        <button
          key={key}
          type="button"
          className={`chip ${alertPreferences[key] ? "active" : ""}`}
          onClick={() => onTogglePreference(key)}
        >
          {key === "uv" ? "High UV" : key === "air" ? "AQI risk" : key === "rain" ? "Rain chance" : "Wind gusts"}
        </button>
      ))}
    </div>
    <p className="muted">
      Alerts are triggered from forecast thresholds and displayed through the installed PWA when browser notification permission is granted.
    </p>
  </article>
);
