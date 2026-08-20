import type { DashboardData, LocationOption } from "../types";
import { getWeatherIcon, getWeatherLabel, round } from "../utils/formatters";

type OverviewCardsProps = {
  location: LocationOption;
  dashboard: DashboardData;
};

export const OverviewCards = ({ location, dashboard }: OverviewCardsProps) => {
  const { current, airQuality, daily } = dashboard;
  const today = daily[0];

  return (
    <section className="overview-grid">
      <article className="panel hero-panel">
        <div>
          <p className="eyebrow">Now in {location.name}</p>
          <div className="hero-temp">
            <span className="hero-icon">{getWeatherIcon(current.weatherCode)}</span>
            <div>
              <h2>{round(current.temperature)}°C</h2>
              <p>{getWeatherLabel(current.weatherCode)}</p>
            </div>
          </div>
        </div>
        <div className="hero-metrics">
          <div>
            <span>Feels like</span>
            <strong>{round(current.apparentTemperature)}°C</strong>
          </div>
          <div>
            <span>Humidity</span>
            <strong>{round(current.humidity)}%</strong>
          </div>
          <div>
            <span>Wind</span>
            <strong>{round(current.windSpeed)} km/h</strong>
          </div>
          <div>
            <span>UV index</span>
            <strong>{round(current.uvIndex, 1)}</strong>
          </div>
        </div>
      </article>

      <article className="panel">
        <p className="eyebrow">Today</p>
        <h3>{round(today.temperatureMax)}° / {round(today.temperatureMin)}°</h3>
        <div className="stat-stack">
          <span>Rain chance {round(today.precipitationProbabilityMax)}%</span>
          <span>Peak UV {round(today.uvIndexMax, 1)}</span>
          <span>Sunrise {new Date(today.sunrise).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
          <span>Sunset {new Date(today.sunset).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
        </div>
      </article>

      <article className="panel">
        <p className="eyebrow">Air quality</p>
        <h3>{airQuality ? round(airQuality.aqi) : "--"}</h3>
        <div className="stat-stack">
          <span>PM2.5 {airQuality ? round(airQuality.pm25, 1) : "--"} ug/m3</span>
          <span>PM10 {airQuality ? round(airQuality.pm10, 1) : "--"} ug/m3</span>
          <span>Ozone {airQuality ? round(airQuality.ozone) : "--"} ug/m3</span>
          <span>NO2 {airQuality ? round(airQuality.nitrogenDioxide) : "--"} ug/m3</span>
        </div>
      </article>
    </section>
  );
};
