"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PROutcomeDay } from "@/lib/types";
import { SectionLabel } from "./ui/SectionLabel";

function ChartTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string;
  payload?: {
    name: string;
    value: number;
    color: string;
    payload: PROutcomeDay;
  }[];
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 shadow-xl">
      <div className="mb-1 text-zinc-500">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-6">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{p.value}</span>
        </div>
      ))}
      <div className="mt-1 border-t border-zinc-800 pt-1 text-zinc-400">
        Merge rate {(row.mergeRate * 100).toFixed(1)}%
      </div>
    </div>
  );
}

export function PROutcomeChart({ data }: { data: PROutcomeDay[] }) {
  return (
    <section className="rounded-xl border border-zinc-800/60 bg-zinc-950/30 p-4">
      <SectionLabel>PR outcomes over time</SectionLabel>
      <p className="mt-1 text-sm text-zinc-400">
        Merged (area), opened (line), rejected (points)
      </p>
      <div className="mt-4 h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: "#3f3f46" }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: "#3f3f46" }}
              allowDecimals={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => (
                <span className="text-zinc-400">{value}</span>
              )}
            />
            <Area
              type="monotone"
              dataKey="merged"
              name="Merged"
              stroke="#10b981"
              fill="url(#mergeFill)"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="opened"
              name="Opened"
              stroke="#eab308"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="rejected"
              name="Rejected"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ r: 3, fill: "#ef4444", strokeWidth: 0 }}
            />
            <defs>
              <linearGradient id="mergeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
