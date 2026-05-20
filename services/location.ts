export type GeoPoint = {
  latitude: number;
  longitude: number;
};

export async function getCurrentGeoPoint(): Promise<GeoPoint | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return null;
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }),
      () => resolve(null),
      {
        enableHighAccuracy: true,
        timeout: 8000
      }
    );
  });
}
