import { Suspense, lazy, useEffect, useState } from "react";
import { SearchBar } from "./components/SearchBar";
import { OverviewCards } from "./components/OverviewCards";
import { DailyForecastPanel } from "./components/DailyForecastPanel";
import { AirQualityPanel } from "./components/AirQualityPanel";
import { AlertPanel } from "./components/AlertPanel";
import { useWeatherDashboard } from "./hooks/useWeatherDashboard";
import { registerServiceWorker, requestNotificationPermission } from "./services/notificationService";

const HourlyChartPanel = lazy(() =>
  import("./components/HourlyChartPanel").then((module) => ({ default: module.HourlyChartPanel }))
);
const WeatherMap = lazy(() =>
  import("./components/WeatherMap").then((module) => ({ default: module.WeatherMap }))
);

const App = () => {
  const [notificationState, setNotificationState] = useState("Enable alerts");
  const {
    query,
    setQuery,
    searchResults,
    searchLoading,
    selectedLocation,
    setSelectedLocation,
    dashboard,
    loading,
    error,
    refresh,
    alertPreferences,
    setAlertPreferences
  } = useWeatherDashboard();

  useEffect(() => {
    void registerServiceWorker();
    if ("Notification" in window) {
      setNotificationState(
        Notification.permission === "granted"
          ? "Alerts enabled"
          : Notification.permission === "denied"
            ? "Permission blocked"
            : "Enable alerts"
      );
    }
  }, []);

  const subtitle = [selectedLocation.admin1, selectedLocation.country].filter(Boolean).join(", ");

  const requestAlerts = async () => {
    const permission = await requestNotificationPermission();
    setNotificationState(
      permission === "granted"
        ? "Alerts enabled"
        : permission === "denied"
          ? "Permission blocked"
          : "Enable alerts"
    );
  };

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSelectedLocation({
          id: "manual-geolocation",
          name: "Current Location",
          country: "Detected",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <main className="page">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          results={searchResults}
          loading={searchLoading}
          onSelect={(location) => {
            setSelectedLocation(location);
            setQuery("");
          }}
          onUseMyLocation={useMyLocation}
        />

        <section className="location-strip">
          <div>
            <p className="eyebrow">Active location</p>
            <h2>{selectedLocation.name}</h2>
            <p className="muted">{subtitle || "Live environmental conditions"}</p>
          </div>
          <button className="primary-button" onClick={refresh} type="button">
            Refresh data
          </button>
        </section>

        {loading && <section className="panel loading-panel">Loading forecast intelligence...</section>}
        {error && <section className="panel error-panel">{error}</section>}

        {dashboard && !loading && (
          <>
            <OverviewCards location={selectedLocation} dashboard={dashboard} />
            <section className="content-grid">
              <Suspense fallback={<article className="panel">Loading analytics panel...</article>}>
                <HourlyChartPanel data={dashboard.hourly} />
              </Suspense>
              <AlertPanel
                permissionLabel={notificationState}
                alertPreferences={alertPreferences}
                onPermissionClick={requestAlerts}
                onTogglePreference={(key) =>
                  setAlertPreferences((previous) => ({
                    ...previous,
                    [key]: !previous[key]
                  }))
                }
              />
            </section>
            <section className="content-grid">
              <DailyForecastPanel data={dashboard.daily} />
              <AirQualityPanel data={dashboard.airQuality} />
            </section>
            <Suspense fallback={<article className="panel">Loading radar map...</article>}>
              <WeatherMap location={selectedLocation} />
            </Suspense>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
