import { formatTime, schedule } from "./time";
import { endName, MODE_LABELS, startName, type Leg, type Plan } from "./types";

export function planText(plan: Plan): string {
  const lines = ["旅の予定表"];
  if (plan.hotel.trim()) lines.push(`ホテル：${plan.hotel.trim()}`);
  const move = (leg: Leg) =>
    `　↓ ${MODE_LABELS[leg.mode]} ${leg.minutes ?? 0}分`;
  const name = (text: string) => text.trim() || "（未入力）";

  plan.days.forEach((day, index) => {
    const times = schedule(day);
    lines.push("", `【${index + 1}日目】`);
    lines.push(`${formatTime(times.start)} 出発 ${name(startName(plan, day))}`);
    day.stops.forEach((stop, i) => {
      const { arrive, leave } = times.stops[i];
      lines.push(move(stop.leg));
      lines.push(
        `${formatTime(arrive)}〜${formatTime(leave)} ${name(stop.name)}`,
      );
    });
    lines.push(move(day.lastLeg));
    lines.push(`${formatTime(times.end)} 到着 ${name(endName(plan, day))}`);
  });
  return lines.join("\n");
}
