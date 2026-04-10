"use client";

import { memo } from "react";
import type { MetricSummary } from "@/lib/types";
import { TrendBadge } from "./ui/TrendBadge";

function MetricsRowInner({ metrics }: { metrics: MetricSummary[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((m, i) => (
        <div
          key={m.label}
          className="metric-card rounded-xl border border-zinc-800/60 bg-zinc-950/40 px-5 py-4 backdrop-blur-sm"
          style={{ animationDelay: `${i * 75}ms` }}
        >
          <p className="text-xs font-medium text-zinc-500">{m.label}</p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-100">
              {m.value}
            </p>
            <TrendBadge trend={m.trend} />
          </div>
        </div>
      ))}
    </div>
  );
}

export const MetricsRow = memo(MetricsRowInner);
