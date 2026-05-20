import { getFirebaseServices } from "@/services/firebase";

export async function requestPushPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported" as const;
  }

  const permission = await Notification.requestPermission();
  const firebase = getFirebaseServices();

  if (permission === "granted" && firebase) {
    const messaging = await firebase.messaging();
    return messaging ? "ready" : "granted";
  }

  return permission;
}

export function scheduleLocalStreakWarning() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return;
  }

  if (Notification.permission === "granted") {
    new Notification("SPORLA streak uyarisi", {
      body: "Serini korumak icin bugunku gorevlerden birini tamamla."
    });
  }
}
