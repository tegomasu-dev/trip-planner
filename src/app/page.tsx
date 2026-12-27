"use client";

import { useState } from "react";
import { DayView } from "@/components/DayView";
import { MapLink, TextField } from "@/components/Fields";
import { foodUrl } from "@/lib/maps";
import {
  hasNewInput,
  removeFromPlan,
  undoRemove,
  updatePlan,
  usePlan,
} from "@/lib/storage";
import { planText } from "@/lib/text";
import { newPlan, type Day, type Plan } from "@/lib/types";

export default function Home() {
  const state = usePlan();
  const [dayIndex, setDayIndex] = useState<0 | 1>(0);
  const [message, setMessage] = useState("");
  const [manualCopy, setManualCopy] = useState("");

  if (!state) return <p className="p-4">読み込み中…</p>;
  const { plan, saveFailed } = state;

  const inDay = (change: (day: Day) => Day) => (p: Plan) => {
    const days: Plan["days"] = [...p.days];
    days[dayIndex] = change(days[dayIndex]);
    return { ...p, days };
  };

  const copy = async () => {
    const text = planText(plan);
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy("");
      setMessage("コピーしました");
    } catch {
      setManualCopy(text);
      setMessage("自動でコピーできませんでした。下の文章を長押ししてコピーしてください");
    }
  };

  const clearAll = () => {
    if (!window.confirm("予定をすべて消して、最初から作り直しますか？")) return;
    removeFromPlan(newPlan);
    setDayIndex(0);
    setMessage("");
    setManualCopy("");
  };

  const restore = () => {
    if (
      hasNewInput(state) &&
      !window.confirm(
        "消したあとに入力した内容は上書きされます。元に戻しますか？",
      )
    )
      return;
    undoRemove();
    setMessage("");
    setManualCopy("");
  };

  return (
    <main className="mx-auto max-w-md space-y-4 p-4 pb-10">
      <h1 className="text-center text-2xl font-extrabold">
        <span aria-hidden="true">🗺️ </span>旅の予定表メーカー
      </h1>

      {saveFailed && (
        <p role="alert" className="rounded-2xl border-2 border-coral-deep bg-coral-soft p-3 text-sm font-bold">
          保存できませんでした。画面を閉じる前に、予定をコピーしてください。
        </p>
      )}

      <section className="card space-y-3">
        <p aria-hidden="true" className="text-2xl leading-none">
          🏨
        </p>
        <TextField
          label="ホテル名（または場所）"
          value={plan.hotel}
          onChange={(hotel) => updatePlan((p) => ({ ...p, hotel }))}
        />
        <MapLink href={foodUrl(plan.hotel)} icon="🍽️">周辺のご飯を探す</MapLink>
      </section>

      <div className="grid grid-cols-2 gap-2">
        {([0, 1] as const).map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={dayIndex === i}
            className={`btn ${dayIndex === i ? "!border-ink !bg-coral" : "!bg-white"}`}
            onClick={() => setDayIndex(i)}
          >
            {i + 1}日目
          </button>
        ))}
      </div>

      <DayView
        key={dayIndex}
        plan={plan}
        day={plan.days[dayIndex]}
        isSecondDay={dayIndex === 1}
        onChange={(change) => updatePlan(inDay(change))}
        onRemove={(change) => removeFromPlan(inDay(change))}
      />

      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn !bg-coral" onClick={copy}>
          予定をコピー
        </button>
        <button type="button" className="btn !bg-white !text-coral-deep" onClick={clearAll}>
          全部消す
        </button>
      </div>
      <p role="status" className="text-sm font-bold">
        {message}
      </p>
      {manualCopy && (
        <textarea
          readOnly
          aria-label="コピー用の文章"
          className="field h-48 py-2"
          value={manualCopy}
        />
      )}

      <p className="text-xs text-ink-soft">
        予定は、この端末のこのブラウザだけに保存されます。地図を開くと、入力した場所の名前が地図サービスに送られます。
      </p>

      {/* どこで消しても見えるように、画面の下に留める */}
      {state.undo && (
        <div className="sticky bottom-3 flex justify-center">
          <button
            type="button"
            className="btn !border-ink !bg-coral px-8"
            onClick={restore}
          >
            <span aria-hidden="true">↩</span>
            元に戻す
          </button>
        </div>
      )}
    </main>
  );
}
