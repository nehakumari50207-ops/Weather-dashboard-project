import type { AlertPreferences, DashboardData } from "../types";

export type TriggeredAlert = {
  key: keyof AlertPreferences;
  title: string;
  body: string;
};

const sentKey = "weather-dashboard-sent-alerts";

const readSentAlerts = () => {
  try {
    return JSON.parse(localStorage.getItem(sentKey) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
};

const writeSentAlerts = (value: Record<string, string>) => {
  localStorage.setItem(sentKey, JSON.stringify(value));
};

export const getTriggeredAlerts = (
  dashboard: DashboardData,
  locationLabel: string,
  preferences: AlertPreferences
): TriggeredAlert[] => {
  const nextTwelveHours = dashboard.hourly.slice(0, 12);
  const alerts: TriggeredAlert[] = [];

  const rainSlot = nextTwelveHours.find((item) => item.precipitationProbability >= 70);
  if (preferences.rain && rainSlot) {
    alerts.push({
      key: "rain",
      title: "Rain alert",
      body: `High rain chance near ${locationLabel} around ${new Date(rainSlot.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`
    });
  }

  const uvSlot = nextTwelveHours.find((item) => item.uvIndex >= 8);
  if (preferences.uv && uvSlot) {
    alerts.push({
      key: "uv",
      title: "UV alert",
      body: `UV index is expected to peak near ${uvSlot.uvIndex.toFixed(1)} in ${locationLabel}.`
    });
  }

  if (preferences.air && dashboard.airQuality && dashboard.airQuality.aqi >= 100) {
    alerts.push({
      key: "air",
      title: "Air quality alert",
      body: `AQI is ${dashboard.airQuality.aqi.toFixed(0)} in ${locationLabel}. Consider limiting outdoor activity.`
    });
  }

  const windSlot = nextTwelveHours.find((item) => (item.windGust ?? item.windSpeed) >= 45);
  if (preferences.wind && windSlot) {
    alerts.push({
      key: "wind",
      title: "Wind alert",
      body: `Strong winds are forecast in ${locationLabel}. Gusts may reach ${Math.round(windSlot.windGust ?? windSlot.windSpeed)} km/h.`
    });
  }

  return alerts;
};

export const filterUnsentAlerts = (alerts: TriggeredAlert[]) => {
  const sent = readSentAlerts();
  const today = new Date().toISOString().slice(0, 10);
  const unsent = alerts.filter((alert) => sent[alert.key] !== today);

  if (unsent.length > 0) {
    const nextSent = { ...sent };
    unsent.forEach((alert) => {
      nextSent[alert.key] = today;
    });
    writeSentAlerts(nextSent);
  }

  return unsent;
};
