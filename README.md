# Weather Dashboard Pro

A professional React weather dashboard with:

- 7-day forecast and 24-hour trend visualization
- UV index and air quality insights
- location search with geolocation support
- radar map overlay
- PWA offline caching and installable manifest
- browser notification alerts for forecast thresholds

## Stack

- React + TypeScript + Vite
- Recharts for hourly analytics
- Leaflet for map rendering
- Open-Meteo APIs for forecast, geocoding, and air quality
- RainViewer radar tiles for weather map context

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## Notes

- Notifications use the browser Notification API through the registered service worker.
- Offline support caches the app shell and weather-related requests after first use.
- The default location is New York until the user shares device geolocation or searches for another place.
