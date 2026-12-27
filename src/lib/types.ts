export type Mode = "train" | "car" | "walk";

export const MODE_LABELS: Record<Mode, string> = {
  train: "電車",
  car: "車",
  walk: "徒歩",
};

/** その地点まで行くための移動。minutes の null は入力欄が空の状態 */
export type Leg = { mode: Mode; minutes: number | null };

export type Stop = { id: string; name: string; stay: number | null; leg: Leg };

export type Day = {
  /** null のときはホテル欄の内容を使う（1日目の出発地点だけは使わない） */
  start: string | null;
  startTime: string;
  end: string | null;
  stops: Stop[];
  lastLeg: Leg;
};

export type Plan = { hotel: string; days: [Day, Day] };

export const DEFAULT_STAY = 60;
export const DEFAULT_TRAVEL = 30;

export const newLeg = (): Leg => ({ mode: "train", minutes: DEFAULT_TRAVEL });

export const newStop = (): Stop => ({
  id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
  name: "",
  stay: DEFAULT_STAY,
  leg: newLeg(),
});

export const newPlan = (): Plan => ({
  hotel: "",
  days: [
    { start: "", startTime: "09:00", end: null, stops: [], lastLeg: newLeg() },
    { start: null, startTime: "09:00", end: "", stops: [], lastLeg: newLeg() },
  ],
});

export const startName = (plan: Plan, day: Day) => day.start ?? plan.hotel;
export const endName = (plan: Plan, day: Day) => day.end ?? plan.hotel;
