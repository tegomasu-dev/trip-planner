import { foodUrl } from "@/lib/maps";
import { formatTime } from "@/lib/time";
import type { Stop } from "@/lib/types";
import { MapLink, MinutesField, TextField } from "./Fields";

export function StopCard(props: {
  stop: Stop;
  arrive: number | null;
  leave: number | null;
  isFirst: boolean;
  isLast: boolean;
  onChange: (stop: Stop) => void;
  onMove: (step: -1 | 1) => void;
  onDelete: () => void;
}) {
  const { stop, onChange } = props;
  return (
    <div className="card space-y-3">
      <p className="time">
        {formatTime(props.arrive)} 〜 {formatTime(props.leave)}
      </p>
      <TextField
        label="行き先"
        value={stop.name}
        onChange={(name) => onChange({ ...stop, name })}
      />
      <MinutesField
        label="滞在"
        value={stop.stay}
        onChange={(stay) => onChange({ ...stop, stay })}
      />
      <div className="flex flex-wrap gap-2">
        <MapLink href={foodUrl(stop.name)} icon="🍽️">周辺のご飯を探す</MapLink>
        <button
          type="button"
          className="btn w-12"
          aria-label="上へ"
          disabled={props.isFirst}
          onClick={() => props.onMove(-1)}
        >
          ↑
        </button>
        <button
          type="button"
          className="btn w-12"
          aria-label="下へ"
          disabled={props.isLast}
          onClick={() => props.onMove(1)}
        >
          ↓
        </button>
        <button
          type="button"
          className="btn ml-auto !bg-coral-soft !text-coral-deep"
          onClick={() => {
            if (window.confirm("この行き先を削除しますか？")) props.onDelete();
          }}
        >
          削除
        </button>
      </div>
    </div>
  );
}
