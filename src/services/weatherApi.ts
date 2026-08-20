import type { AirQualitySnapshot, DailyForecast, DashboardData, LocationOption, WeatherSnapshot } from "../types";

const forecastBase = "https://api.open-meteo.com/v1/forecast";
const geocodingBase = "https://geocoding-api.open-meteo.com/v1/search";
const airQualityBase = "https://air-quality-api.open-meteo.com/v1/air-quality";

const fetchJson = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
};

type ForecastResponse = {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    uv_index: number;
    wind_speed_10m: number;
    cloud_cover: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    precipitation: number[];
    precipitation_probability: number[];
    weather_code: number[];
    uv_index: number[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    cloud_cover: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    sunrise: string[];
    sunset: string[];
  };
};

type AirQualityResponse = {
  hourly: {
    time: string[];
    us_aqi: number[];
    pm2_5: number[];
    pm10: number[];
    ozone: number[];
    nitrogen_dioxide: number[];
    sulphur_dioxide: number[];
    carbon_monoxide: number[];
  };
};

type GeocodingResponse = {
  results?: Array<{
    id: number;
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  }>;
};

const toHourlySnapshots = (hourly: ForecastResponse["hourly"]): WeatherSnapshot[] =>
  hourly.time.map((time, index) => ({
    time,
    temperature: hourly.temperature_2m[index],
    apparentTemperature: hourly.apparent_temperature[index],
    humidity: hourly.relative_humidity_2m[index],
    precipitation: hourly.precipitation[index],
    precipitationProbability: hourly.precipitation_probability[index],
    weatherCode: hourly.weather_code[index],
    uvIndex: hourly.uv_index[index],
    windSpeed: hourly.wind_speed_10m[index],
    windGust: hourly.wind_gusts_10m[index],
    cloudCover: hourly.cloud_cover[index]
  }));

const toDailySnapshots = (daily: ForecastResponse["daily"]): DailyForecast[] =>
  daily.time.map((date, index) => ({
    date,
    weatherCode: daily.weather_code[index],
    temperatureMax: daily.temperature_2m_max[index],
    temperatureMin: daily.temperature_2m_min[index],
    uvIndexMax: daily.uv_index_max[index],
    precipitationProbabilityMax: daily.precipitation_probability_max[index],
    windSpeedMax: daily.wind_speed_10m_max[index],
    sunrise: daily.sunrise[index],
    sunset: daily.sunset[index]
  }));

const findNearestAirQualitySnapshot = (
  airQuality: AirQualityResponse["hourly"],
  referenceTime: string
): AirQualitySnapshot | null => {
  if (!airQuality.time.length) {
    return null;
  }

  const exactIndex = airQuality.time.findIndex((time) => time === referenceTime);
  const index = exactIndex >= 0 ? exactIndex : 0;

  return {
    time: airQuality.time[index],
    aqi: airQuality.us_aqi[index],
    pm25: airQuality.pm2_5[index],
    pm10: airQuality.pm10[index],
    ozone: airQuality.ozone[index],
    nitrogenDioxide: airQuality.nitrogen_dioxide[index],
    sulphurDioxide: airQuality.sulphur_dioxide[index],
    carbonMonoxide: airQuality.carbon_monoxide[index]
  };
};

export const searchLocations = async (query: string): Promise<LocationOption[]> => {
  if (!query.trim()) {
    return [];
  }

  const url = `${geocodingBase}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const response = await fetchJson<GeocodingResponse>(url);

  return (response.results ?? []).map((result) => ({
    id: String(result.id),
    name: result.name,
    country: result.country,
    admin1: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone
  }));
};

export const fetchDashboard = async (location: LocationOption): Promise<DashboardData> => {
  const forecastUrl =
    `${forecastBase}?latitude=${location.latitude}&longitude=${location.longitude}` +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,uv_index,wind_speed_10m,cloud_cover" +
    "&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,precipitation_probability,weather_code,uv_index,wind_speed_10m,wind_gusts_10m,cloud_cover" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset" +
    "&timezone=auto&forecast_days=7";

  const airQualityUrl =
    `${airQualityBase}?latitude=${location.latitude}&longitude=${location.longitude}` +
    "&hourly=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide" +
    "&timezone=auto&forecast_days=2";

  const [forecast, airQuality] = await Promise.all([
    fetchJson<ForecastResponse>(forecastUrl),
    fetchJson<AirQualityResponse>(airQualityUrl)
  ]);

  const hourly = toHourlySnapshots(forecast.hourly);

  return {
    current: {
      time: forecast.current.time,
      temperature: forecast.current.temperature_2m,
      apparentTemperature: forecast.current.apparent_temperature,
      humidity: forecast.current.relative_humidity_2m,
      precipitation: forecast.current.precipitation,
      precipitationProbability: hourly[0]?.precipitationProbability ?? 0,
      weatherCode: forecast.current.weather_code,
      uvIndex: forecast.current.uv_index,
      windSpeed: forecast.current.wind_speed_10m,
      cloudCover: forecast.current.cloud_cover
    },
    hourly,
    daily: toDailySnapshots(forecast.daily),
    airQuality: findNearestAirQualitySnapshot(airQuality.hourly, forecast.current.time),
    timezone: forecast.timezone
  };
};
