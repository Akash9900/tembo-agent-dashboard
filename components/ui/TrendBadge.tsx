import type { Trend } from "@/lib/types";

export function TrendBadge({ trend }: { trend: Trend }) {
  const arrow = trend.direction === "up" ? "↑" : "↓";
  const color = trend.positive
    ? "text-emerald-400"
    : trend.direction === "up"
      ? "text-red-400"
      : "text-emerald-400";

  return (
    <span className={`font-mono text-xs font-medium ${color}`}>
      {arrow} {trend.label}
    </span>
  );
}
