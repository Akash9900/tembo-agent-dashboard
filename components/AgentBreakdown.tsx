"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { AgentSlice, AgentTableRow } from "@/lib/types";
import { SectionLabel } from "./ui/SectionLabel";

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: AgentSlice & { name: string; value: number } }[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 shadow-xl">
      <div className="font-medium text-zinc-100">{p.name}</div>
      <div className="text-emerald-400">{p.value}%</div>
    </div>
  );
}

export function AgentBreakdown({
  slices,
  table,
}: {
  slices: AgentSlice[];
  table: AgentTableRow[];
}) {
  const data = slices.map((s) => ({ ...s, name: s.name, value: s.value }));

  return (
    <section className="flex flex-col rounded-xl border border-zinc-800/60 bg-zinc-950/30">
      <div className="border-b border-zinc-800/60 px-4 py-3">
        <SectionLabel>Agent breakdown</SectionLabel>
        <p className="mt-1 text-sm text-zinc-400">Usage share and outcomes</p>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={82}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<DonutTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[280px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800/80 text-zinc-500">
                <th className="pb-2 pr-2 font-medium">Agent</th>
                <th className="pb-2 pr-2 font-mono font-medium">Runs</th>
                <th className="pb-2 pr-2 font-mono font-medium">Merge</th>
                <th className="pb-2 font-mono font-medium">Avg tok</th>
              </tr>
            </thead>
            <tbody className="font-mono text-zinc-300">
              {table.map((row) => (
                <tr
                  key={row.agent}
                  className="border-b border-zinc-800/40 last:border-0"
                >
                  <td className="py-2 pr-2 text-zinc-200">{row.agent}</td>
                  <td className="py-2 pr-2">{row.runs.toLocaleString()}</td>
                  <td className="py-2 pr-2 text-emerald-400/90">{row.mergeRate}</td>
                  <td className="py-2">{row.avgTokens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
