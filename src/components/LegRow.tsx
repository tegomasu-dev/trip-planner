import { routeUrl } from "@/lib/maps";
import { MODE_LABELS, type Leg, type Mode } from "@/lib/types";
import { MapLink, MinutesField } from "./Fields";

const MODE_ICONS: Record<Mode, string> = {
  train: "🚃",
  car: "🚗",
  walk: "🚶",
};

export function LegRow(props: {
  from: string;
  to: string;
  leg: Leg;
  onChange: (leg: Leg) => void;
}) {
  const { from, to, leg, onChange } = props;
  return (
    <div className="ml-4 flex flex-wrap items-center gap-2 border-l-4 border-dotted border-coral py-3 pl-3">
      <select
        aria-label="移動手段"
        className="field !w-28"
        value={leg.mode}
        onChange={(e) => onChange({ ...leg, mode: e.target.value as Mode })}
      >
        {Object.entries(MODE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {MODE_ICONS[value as Mode]} {label}
          </option>
        ))}
      </select>
      <MinutesField
        label="移動"
        value={leg.minutes}
        onChange={(minutes) => onChange({ ...leg, minutes })}
      />
      <MapLink href={routeUrl(from, to, leg.mode)} icon="🗺️">移動時間を見る</MapLink>
    </div>
  );
}
