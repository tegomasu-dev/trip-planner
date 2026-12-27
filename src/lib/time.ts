import type { Day } from "./types";

/** 時刻はすべて「0時からの分」。出発時刻が空なら null */
export type Schedule = {
  start: number | null;
  stops: { arrive: number | null; leave: number | null }[];
  end: number | null;
};

export function parseTime(text: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function formatTime(total: number | null): string {
  if (total === null) return "--:--";
  const days = Math.floor(total / 1440);
  const hour = Math.floor((total % 1440) / 60);
  const minute = String(total % 60).padStart(2, "0");
  const prefix = days === 0 ? "" : days === 1 ? "翌" : `${days}日後 `;
  return `${prefix}${hour}:${minute}`;
}

export function schedule(day: Day): Schedule {
  const start = parseTime(day.startTime);
  let now = start;
  const add = (minutes: number | null) =>
    (now = now === null ? null : now + (minutes ?? 0));

  const stops = day.stops.map((stop) => ({
    arrive: add(stop.leg.minutes),
    leave: add(stop.stay),
  }));
  return { start, stops, end: add(day.lastLeg.minutes) };
}
