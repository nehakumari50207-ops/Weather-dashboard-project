import type { AirQualitySnapshot } from "../types";
import { getAqiLabel, round } from "../utils/formatters";

type AirQualityPanelProps = {
  data: AirQualitySnapshot | null;
};

export const AirQualityPanel = ({ data }: AirQualityPanelProps) => (
  <article className="panel">
    <div className="panel-heading">
      <div>
        <p className="eyebrow">Air quality insights</p>
        <h3>Outdoor comfort score</h3>
      </div>
    </div>
    {data ? (
      <div className="air-quality-grid">
        <div className="air-highlight">
          <strong>{round(data.aqi)}</strong>
          <span>{getAqiLabel(data.aqi)}</span>
        </div>
        <div className="air-metric">
          <span>PM2.5</span>
          <strong>{round(data.pm25, 1)} ug/m3</strong>
        </div>
        <div className="air-metric">
          <span>PM10</span>
          <strong>{round(data.pm10, 1)} ug/m3</strong>
        </div>
        <div className="air-metric">
          <span>CO</span>
          <strong>{round(data.carbonMonoxide)} ug/m3</strong>
        </div>
        <div className="air-metric">
          <span>SO2</span>
          <strong>{round(data.sulphurDioxide)} ug/m3</strong>
        </div>
        <div className="air-metric">
          <span>Ozone</span>
          <strong>{round(data.ozone)} ug/m3</strong>
        </div>
      </div>
    ) : (
      <p className="muted">Air quality data is temporarily unavailable for this location.</p>
    )}
  </article>
);
