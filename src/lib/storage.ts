import { useSyncExternalStore } from "react";
import { newPlan, type Day, type Leg, type Plan, type Stop } from "./types";

const KEY = "trip-plan-v1";
const UNDO_KEY = "trip-plan-undo-v1";

/** before は消す直前、after は消した直後の予定表 */
type Undo = { before: Plan; after: Plan };

type State = { plan: Plan; undo: Undo | null; saveFailed: boolean };

const isMinutes = (v: unknown) => v === null || typeof v === "number";
const isName = (v: unknown) => v === null || typeof v === "string";
const isLeg = (v: Leg) =>
  ["train", "car", "walk"].includes(v?.mode) && isMinutes(v.minutes);
const isStop = (v: Stop) =>
  typeof v?.id === "string" &&
  typeof v.name === "string" &&
  isMinutes(v.stay) &&
  isLeg(v.leg);
const isDay = (v: Day) =>
  isName(v?.start) &&
  isName(v.end) &&
  typeof v.startTime === "string" &&
  Array.isArray(v.stops) &&
  v.stops.every(isStop) &&
  isLeg(v.lastLeg);

const isPlan = (v: Plan) =>
  typeof v?.hotel === "string" && v.days?.length === 2 && v.days.every(isDay);

/** 保存内容が壊れているときは、空の予定表にする */
export function parsePlan(json: string | null): Plan {
  try {
    const data = JSON.parse(json ?? "null") as Plan;
    if (isPlan(data)) return data;
  } catch {}
  return newPlan();
}

/** 保存内容が壊れているときは、戻せるものがないことにする */
function parseUndo(json: string | null): Undo | null {
  try {
    const data = JSON.parse(json ?? "null") as Undo;
    if (isPlan(data?.before) && isPlan(data.after)) return data;
  } catch {}
  return null;
}

const isSame = (a: Plan, b: Plan) => JSON.stringify(a) === JSON.stringify(b);

let state: State | null = null;
const listeners = new Set<() => void>();

export function getState(): State {
  if (!state) {
    let saved: string | null = null;
    let savedUndo: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
      savedUndo = localStorage.getItem(UNDO_KEY);
    } catch {}
    state = {
      plan: parsePlan(saved),
      undo: parseUndo(savedUndo),
      saveFailed: false,
    };
  }
  return state;
}

function commit(plan: Plan, undo: Undo | null) {
  let saveFailed = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
    if (undo) localStorage.setItem(UNDO_KEY, JSON.stringify(undo));
    else localStorage.removeItem(UNDO_KEY);
  } catch {
    saveFailed = true;
  }
  state = { plan, undo, saveFailed };
  listeners.forEach((listener) => listener());
}

export function updatePlan(change: (plan: Plan) => Plan) {
  const { plan, undo } = getState();
  commit(change(plan), undo);
}

/** 消す操作。直前の状態を1回分だけ残す */
export function removeFromPlan(change: (plan: Plan) => Plan) {
  const before = getState().plan;
  const after = change(before);
  // 何も消えないときは、前に残した内容を上書きしない
  if (!isSame(before, after)) commit(after, { before, after });
}

/** 消したあとに入力があると、戻すときに上書きされる */
export function hasNewInput({ plan, undo }: State): boolean {
  return undo !== null && !isSame(plan, undo.after);
}

export function undoRemove() {
  const { undo } = getState();
  if (undo) commit(undo.before, null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** サーバー側と読み込み前は null */
export function usePlan(): State | null {
  return useSyncExternalStore(subscribe, getState, () => null);
}
