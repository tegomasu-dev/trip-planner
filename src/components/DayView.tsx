import { formatTime, schedule } from "@/lib/time";
import {
  endName,
  newStop,
  startName,
  type Day,
  type Plan,
  type Stop,
} from "@/lib/types";
import { TextField } from "./Fields";
import { LegRow } from "./LegRow";
import { StopCard } from "./StopCard";

export function DayView(props: {
  plan: Plan;
  day: Day;
  isSecondDay: boolean;
  onChange: (change: (day: Day) => Day) => void;
  onRemove: (change: (day: Day) => Day) => void;
}) {
  const { plan, day, onChange } = props;
  const times = schedule(day);
  const start = startName(plan, day);
  const end = endName(plan, day);

  const setStops = (change: (stops: Stop[]) => Stop[]) =>
    onChange((d) => ({ ...d, stops: change(d.stops) }));

  const move = (index: number, step: -1 | 1) =>
    setStops((stops) => {
      const next = [...stops];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });

  return (
    <div>
      <div className="card space-y-3">
        <TextField
          label="出発地点"
          value={start}
          onChange={(value) => onChange((d) => ({ ...d, start: value }))}
          // 2日目は、空にして欄を離れるとホテル名に戻る
          onBlur={() => {
            if (props.isSecondDay && day.start === "") {
              onChange((d) => ({ ...d, start: null }));
            }
          }}
        />
        <label className="block text-sm font-bold text-ink-soft">
          出発時刻
          <input
            type="time"
            className="field time mt-1 min-h-14"
            value={day.startTime}
            onChange={(e) =>
              onChange((d) => ({ ...d, startTime: e.target.value }))
            }
          />
        </label>
      </div>

      {day.stops.map((stop, i) => (
        <div key={stop.id}>
          <LegRow
            from={i === 0 ? start : day.stops[i - 1].name}
            to={stop.name}
            leg={stop.leg}
            onChange={(leg) =>
              setStops((stops) =>
                stops.map((s) => (s.id === stop.id ? { ...s, leg } : s)),
              )
            }
          />
          <StopCard
            stop={stop}
            {...times.stops[i]}
            isFirst={i === 0}
            isLast={i === day.stops.length - 1}
            onChange={(next) =>
              setStops((stops) =>
                stops.map((s) => (s.id === next.id ? next : s)),
              )
            }
            onMove={(step) => move(i, step)}
            onDelete={() =>
              props.onRemove((d) => ({
                ...d,
                stops: d.stops.filter((s) => s.id !== stop.id),
              }))
            }
          />
        </div>
      ))}

      <button
        type="button"
        className="btn mt-3 w-full !border-dashed !border-ink-soft !bg-mint-soft"
        onClick={() => setStops((stops) => [...stops, newStop()])}
      >
        ＋ 行き先を追加
      </button>

      <LegRow
        from={day.stops.at(-1)?.name ?? start}
        to={end}
        leg={day.lastLeg}
        onChange={(lastLeg) => onChange((d) => ({ ...d, lastLeg }))}
      />
      <div className="card space-y-3">
        <p className="time">
          {formatTime(times.end)} 着
        </p>
        <TextField
          label="最後に着く地点"
          value={end}
          onChange={(value) => onChange((d) => ({ ...d, end: value }))}
          // 1日目は、空にして欄を離れるとホテル名に戻る
          onBlur={() => {
            if (!props.isSecondDay && day.end === "") {
              onChange((d) => ({ ...d, end: null }));
            }
          }}
        />
      </div>
    </div>
  );
}
