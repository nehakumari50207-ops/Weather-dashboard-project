import type { DailyForecast } from "../types";
import { formatDate, formatWeekday, getWeatherIcon, round } from "../utils/formatters";

type DailyForecastPanelProps = {
  data: DailyForecast[];
};

export const DailyForecastPanel = ({ data }: DailyForecastPanelProps) => (
  <article className="panel">
    <div className="panel-heading">
      <div>
        <p className="eyebrow">7-day forecast</p>
        <h3>Weekly planning view</h3>
      </div>
    </div>
    <div className="daily-list">
      {data.map((item) => (
        <div className="daily-row" key={item.date}>
          <div>
            <strong>{formatWeekday(item.date)}</strong>
            <span>{formatDate(item.date)}</span>
          </div>
          <div className="daily-icon">{getWeatherIcon(item.weatherCode)}</div>
          <div>
            <strong>{round(item.temperatureMax)}°</strong>
            <span>{round(item.temperatureMin)}°</span>
          </div>
          <div>
            <strong>{round(item.precipitationProbabilityMax)}%</strong>
            <span>Rain</span>
          </div>
          <div>
            <strong>{round(item.uvIndexMax, 1)}</strong>
            <span>UV</span>
          </div>
        </div>
      ))}
    </div>
  </article>
);
