export const registerServiceWorker = async () => {
  if (!("serviceWorker" in navigator)) {
    return null;
  }

  try {
    return await navigator.serviceWorker.register("/sw.js");
  } catch (error) {
    console.error("Service worker registration failed", error);
    return null;
  }
};

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    return "unsupported" as const;
  }

  return Notification.requestPermission();
};

export const sendNotification = async (title: string, body: string) => {
  if (!("serviceWorker" in navigator) || Notification.permission !== "granted") {
    return;
  }

  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage({
    type: "SHOW_NOTIFICATION",
    payload: {
      title,
      options: {
        body,
        icon: "/weather-icon.svg",
        badge: "/weather-icon.svg"
      }
    }
  });
};
