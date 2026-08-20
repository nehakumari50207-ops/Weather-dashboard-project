export type LocationOption = {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
};

export type WeatherSnapshot = {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  precipitationProbability: number;
  weatherCode: number;
  uvIndex: number;
  windSpeed: number;
  windGust?: number;
  cloudCover?: number;
};

export type DailyForecast = {
  date: string;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  uvIndexMax: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  sunrise: string;
  sunset: string;
};

export type AirQualitySnapshot = {
  time: string;
  aqi: number;
  pm25: number;
  pm10: number;
  ozone: number;
  nitrogenDioxide: number;
  sulphurDioxide: number;
  carbonMonoxide: number;
};

export type DashboardData = {
  current: WeatherSnapshot;
  hourly: WeatherSnapshot[];
  daily: DailyForecast[];
  airQuality: AirQualitySnapshot | null;
  timezone: string;
};

export type AlertRuleKey = "rain" | "uv" | "air" | "wind";

export type AlertPreferences = Record<AlertRuleKey, boolean>;
