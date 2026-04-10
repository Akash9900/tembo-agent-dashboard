"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { getDashboardData } from "@/lib/mock-data";
import type { TimeRange } from "@/lib/types";
import { ActivityFeed } from "./ActivityFeed";
import { AutomationTable } from "./AutomationTable";
import { MetricsRow } from "./MetricsRow";
import { TimeRangeSelector } from "./TimeRangeSelector";

function ChartSlot({ className }: { className: string }) {
  return (
    <div
      className={`rounded-xl border border-zinc-800/50 bg-zinc-950/20 ${className}`}
      aria-hidden
    />
  );
}

const AgentBreakdown = dynamic(
  () => import("./AgentBreakdown").then((m) => ({ default: m.AgentBreakdown })),
  { ssr: false, loading: () => <ChartSlot className="min-h-[420px]" /> },
);

const PROutcomeChart = dynamic(
  () => import("./PROutcomeChart").then((m) => ({ default: m.PROutcomeChart })),
  { ssr: false, loading: () => <ChartSlot className="h-[380px]" /> },
);

const TokenCostChart = dynamic(
  () => import("./TokenCostChart").then((m) => ({ default: m.TokenCostChart })),
  { ssr: false, loading: () => <ChartSlot className="h-[380px]" /> },
);

const RUNS_LABELS: Record<TimeRange, string> = {
  "24h": "Runs (24h)",
  "7d": "Runs (7d)",
  "30d": "Runs (30d)",
  "90d": "Runs (90d)",
};

export function Dashboard() {
  const [range, setRange] = useState<TimeRange>("30d");
  const data = useMemo(() => getDashboardData(range), [range]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-200">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-zinc-800/60 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
              Agent Observability
            </h1>
            <p className="mt-1 font-mono text-sm text-zinc-500">
              team/{data.teamName}
            </p>
          </div>
          <TimeRangeSelector value={range} onChange={setRange} />
        </header>

        <div className="mt-8">
          <MetricsRow metrics={data.metrics} />
        </div>

        <div className="mt-10 grid min-w-0 gap-6 lg:grid-cols-5 lg:items-start">
          <div className="min-w-0 lg:col-span-3">
            <ActivityFeed items={data.activity} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <AgentBreakdown slices={data.agentSlices} table={data.agentTable} />
          </div>
        </div>

        <div className="mt-10 space-y-10">
          <PROutcomeChart data={data.prOutcomes} />
          <AutomationTable rows={data.automations} runsLabel={RUNS_LABELS[range]} />
          <TokenCostChart data={data.tokenCosts} />
        </div>

        <footer className="mt-16 border-t border-zinc-800/60 pt-8 text-center text-sm text-zinc-500">
          <p>
            Built as a feature concept for{" "}
            <a
              href="https://tembo.io"
              className="text-emerald-500/90 hover:text-emerald-400"
              target="_blank"
              rel="noopener noreferrer"
            >
              Tembo
            </a>{" "}
            by{" "}
            <a
              href="https://github.com/Akash9900/tembo-agent-dashboard"
              className="text-zinc-400 underline-offset-4 hover:text-zinc-300 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Akash
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
