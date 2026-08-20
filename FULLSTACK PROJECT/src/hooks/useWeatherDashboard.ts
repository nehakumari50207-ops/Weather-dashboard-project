import { useEffect, useRef, useState } from "react";
import { fetchDashboard, searchLocations } from "../services/weatherApi";
import { filterUnsentAlerts, getTriggeredAlerts } from "../utils/alerts";
import { sendNotification } from "../services/notificationService";
import type { AlertPreferences, DashboardData, LocationOption } from "../types";

const defaultLocation: LocationOption = {
  id: "default-nyc",
  name: "New York",
  admin1: "New York",
  country: "United States",
  latitude: 40.7128,
  longitude: -74.006
};

const alertKey = "weather-dashboard-alert-preferences";

const readAlertPreferences = (): AlertPreferences => {
  try {
    return {
      rain: true,
      uv: true,
      air: true,
      wind: false,
      ...JSON.parse(localStorage.getItem(alertKey) ?? "{}")
    };
  } catch {
    return {
      rain: true,
      uv: true,
      air: true,
      wind: false
    };
  }
};

export const useWeatherDashboard = () => {
  const [selectedLocation, setSelectedLocation] = useState<LocationOption>(defaultLocation);
  const [searchResults, setSearchResults] = useState<LocationOption[]>([]);
  const [query, setQuery] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alertPreferences, setAlertPreferences] = useState<AlertPreferences>(readAlertPreferences);
  const didInitGeolocation = useRef(false);

  const loadDashboard = async (location: LocationOption) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboard(location);
      setDashboard(data);

      if ("Notification" in window && Notification.permission === "granted") {
        const unsent = filterUnsentAlerts(
          getTriggeredAlerts(data, `${location.name}`, alertPreferences)
        );

        for (const alert of unsent) {
          await sendNotification(alert.title, alert.body);
        }
      }
    } catch (loadError) {
      console.error(loadError);
      setError("Weather data could not be loaded. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard(selectedLocation);
  }, [selectedLocation]);

  useEffect(() => {
    if (!didInitGeolocation.current && "geolocation" in navigator) {
      didInitGeolocation.current = true;
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSelectedLocation({
            id: "geo-current",
            name: "Current Location",
            country: "Detected",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        () => undefined,
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);
      try {
        setSearchResults(await searchLocations(query));
      } catch {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 280);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    localStorage.setItem(alertKey, JSON.stringify(alertPreferences));
  }, [alertPreferences]);

  return {
    query,
    setQuery,
    searchResults,
    searchLoading,
    selectedLocation,
    setSelectedLocation,
    dashboard,
    loading,
    error,
    refresh: () => loadDashboard(selectedLocation),
    alertPreferences,
    setAlertPreferences
  };
};
