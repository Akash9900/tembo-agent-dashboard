"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TokenCostDay } from "@/lib/types";
import { SectionLabel } from "./ui/SectionLabel";

type BarTooltipRow = TokenCostDay & {
  Anthropic: number;
  OpenAI: number;
  Google: number;
  "AWS Bedrock": number;
};

function TokenTooltip({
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
    payload: BarTooltipRow;
  }[];
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + p.value, 0);
  const row = payload[0].payload;
  return (
    <div className="max-w-xs rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 shadow-xl">
      <div className="mb-1 text-zinc-500">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-6">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{(p.value / 1000).toFixed(0)}k</span>
        </div>
      ))}
      <div className="mt-1 border-t border-zinc-800 pt-1 text-zinc-500">
        Total {(total / 1_000_000).toFixed(2)}M tokens
      </div>
      {row.failoverNote ? (
        <p className="mt-2 text-[11px] leading-snug text-emerald-400/95">
          Provider failover activated — zero downtime
        </p>
      ) : null}
    </div>
  );
}

export function TokenCostChart({ data }: { data: TokenCostDay[] }) {
  const chartData: BarTooltipRow[] = data.map((d) => ({
    ...d,
    Anthropic: d.anthropic,
    OpenAI: d.openai,
    Google: d.google,
    "AWS Bedrock": d.bedrock,
  }));

  return (
    <section className="rounded-xl border border-zinc-800/60 bg-zinc-950/30 p-4">
      <SectionLabel>Token cost by provider</SectionLabel>
      <p className="mt-1 text-sm text-zinc-400">
        Daily volume (stacked). Bedrock spikes mark Tembo Proxy failover.
      </p>
      <div className="mt-4 h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#71717a", fontSize: 10, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: "#3f3f46" }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: "#3f3f46" }}
            />
            <Tooltip content={<TokenTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => (
                <span className="text-zinc-400">{value}</span>
              )}
            />
            <Bar
              dataKey="Anthropic"
              stackId="a"
              fill="#3b82f6"
              radius={[0, 0, 0, 0]}
            />
            <Bar dataKey="OpenAI" stackId="a" fill="#10b981" />
            <Bar dataKey="Google" stackId="a" fill="#eab308" />
            <Bar
              dataKey="AWS Bedrock"
              stackId="a"
              fill="#f97316"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
