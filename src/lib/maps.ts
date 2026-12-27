import type { Mode } from "./types";

const TRAVEL_MODES: Record<Mode, string> = {
  train: "transit",
  car: "driving",
  walk: "walking",
};

/** 場所が空のときは null（ボタンを押せなくする） */
export function routeUrl(from: string, to: string, mode: Mode): string | null {
  if (!from.trim() || !to.trim()) return null;
  const query = new URLSearchParams({
    api: "1",
    origin: from.trim(),
    destination: to.trim(),
    travelmode: TRAVEL_MODES[mode],
  });
  return `https://www.google.com/maps/dir/?${query}`;
}

export function foodUrl(place: string): string | null {
  if (!place.trim()) return null;
  const query = new URLSearchParams({
    api: "1",
    query: `${place.trim()} 周辺 ご飯`,
  });
  return `https://www.google.com/maps/search/?${query}`;
}
