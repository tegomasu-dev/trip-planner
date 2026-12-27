import { beforeEach, describe, expect, it, vi } from "vitest";
import { foodUrl, routeUrl } from "./maps";
import { parsePlan } from "./storage";
import { planText } from "./text";
import { formatTime, schedule } from "./time";
import { newPlan, newStop } from "./types";

const day = () => ({ ...newPlan().days[0], stops: [newStop()] });

describe("時刻の計算", () => {
  it("移動と滞在を足していく", () => {
    expect(schedule(day())).toEqual({
      start: 540,
      stops: [{ arrive: 570, leave: 630 }],
      end: 660,
    });
  });
  it("滞在を直すと後ろがずれる", () => {
    const d = day();
    d.stops[0].stay = 90;
    expect(schedule(d).end).toBe(690);
  });
  it("出発時刻が空なら計算しない", () => {
    expect(schedule({ ...day(), startTime: "" }).end).toBeNull();
  });
  it("0時を過ぎたら翌と表示する", () => {
    expect(formatTime(1470)).toBe("翌0:30");
  });
});

describe("地図のURL", () => {
  it.each([
    ["train", "transit"],
    ["car", "driving"],
    ["walk", "walking"],
  ] as const)("%s", (mode, expected) => {
    const url = new URL(routeUrl("架空駅 & 北口", "見本公園", mode)!);
    expect(url.searchParams.get("origin")).toBe("架空駅 & 北口");
    expect(url.searchParams.get("destination")).toBe("見本公園");
    expect(url.searchParams.get("travelmode")).toBe(expected);
  });
  it("場所が空なら作らない", () => {
    expect(routeUrl("", "見本公園", "car")).toBeNull();
    expect(foodUrl("  ")).toBeNull();
  });
});

describe("保存と文章", () => {
  it("保存内容を読み戻せる", () => {
    const plan = { ...newPlan(), hotel: "見本ホテル" };
    expect(parsePlan(JSON.stringify(plan))).toEqual(plan);
  });
  it("壊れた保存内容は空の予定にする", () => {
    for (const bad of [null, "x", "{}", '{"hotel":"a","days":[{},{}]}']) {
      expect(parsePlan(bad).hotel).toBe("");
    }
  });
  it("ホテルが1日目の最後と2日目の出発に入る", () => {
    const text = planText({ ...newPlan(), hotel: "見本ホテル" });
    expect(text).toContain("9:30 到着 見本ホテル");
    expect(text).toContain("9:00 出発 見本ホテル");
  });
});

describe("元に戻す", () => {
  const saved = new Map<string, string>();
  // 読み込み直すと、ブラウザの再読み込みと同じ状態になる
  const reload = () => {
    vi.resetModules();
    return import("./storage");
  };
  const setHotel = (hotel: string) => () => ({ ...newPlan(), hotel });

  beforeEach(() => {
    saved.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    });
  });

  it("再読み込みしても、消す直前に1回だけ戻せる", async () => {
    const first = await reload();
    first.updatePlan(setHotel("見本ホテル"));
    first.removeFromPlan(newPlan);

    const second = await reload();
    expect(second.hasNewInput(second.getState())).toBe(false);
    second.undoRemove();
    expect(second.getState().plan.hotel).toBe("見本ホテル");
    expect(second.getState().undo).toBeNull();
    expect((await reload()).getState().undo).toBeNull();
  });
  it("消したあとの入力がわかる", async () => {
    const storage = await reload();
    storage.updatePlan(setHotel("見本ホテル"));
    storage.removeFromPlan(newPlan);
    storage.updatePlan(setHotel("別のホテル"));
    expect(storage.hasNewInput(storage.getState())).toBe(true);
  });
  it("何も消えない操作では、残した内容を上書きしない", async () => {
    const storage = await reload();
    storage.updatePlan(setHotel("見本ホテル"));
    storage.removeFromPlan(newPlan);
    storage.removeFromPlan(newPlan);
    storage.undoRemove();
    expect(storage.getState().plan.hotel).toBe("見本ホテル");
  });
  it("壊れた一時保存は使わない", async () => {
    saved.set("trip-plan-undo-v1", '{"before":{}}');
    expect((await reload()).getState().undo).toBeNull();
  });
});
