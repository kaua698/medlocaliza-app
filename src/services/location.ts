import * as Location from 'expo-location';

import { distritosSanitarios, type DistritoSanitario } from '@/constants/distritos';
import type { Coords } from '@/types';

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

// Fórmula de Haversine: distância em linha reta entre dois pontos na superfície da Terra
export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

// Distrito sanitário cuja sede está mais perto do usuário
export function getNearestDistrito(coords: Coords): { distrito: DistritoSanitario; distanciaKm: number } {
  let best = distritosSanitarios[0];
  let bestDist = Infinity;

  for (const d of distritosSanitarios) {
    const dist = getDistanceKm(coords.latitude, coords.longitude, d.latitude, d.longitude);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }

  return { distrito: best, distanciaKm: bestDist };
}

export async function getCurrentUserLocation(): Promise<Coords | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  // Balanced: equilíbrio entre precisão, tempo de resposta e bateria
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });

  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
}

export function formatDistance(km: number | null): string {
  if (km === null) return 'Distância indisponível';

  if (km < 1) {
    const meters = Math.round((km * 1000) / 10) * 10;
    return `${meters} m`;
  }

  return `${(Math.round(km * 10) / 10).toLocaleString('pt-BR')} km`;
}
