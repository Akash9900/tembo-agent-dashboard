"use client";

import { useCallback, useMemo, useState } from "react";
import type { AutomationRow } from "@/lib/types";
import { SectionLabel } from "./ui/SectionLabel";

type SortKey =
  | "automation"
  | "trigger"
  | "runs30d"
  | "successRate"
  | "avgDuration"
  | "prsMerged"
  | "tokensPerRun";

const SORT_LABELS: Record<SortKey, string> = {
  automation: "automation name",
  trigger: "trigger",
  runs30d: "run count",
  successRate: "success rate",
  avgDuration: "duration",
  prsMerged: "PRs merged",
  tokensPerRun: "tokens per run",
};

function successColor(rate: number): string {
  if (rate > 90) return "text-emerald-400";
  if (rate >= 70) return "text-amber-400";
  return "text-red-400";
}

function parseTokens(s: string): number {
  const n = parseFloat(s.replace(/k/i, ""));
  return s.toLowerCase().includes("k") ? n * 1000 : n;
}

function parseDuration(s: string): number {
  const m = s.match(/(\d+)m\s*(\d+)?/);
  if (!m) return 0;
  const min = parseInt(m[1], 10);
  const sec = m[2] ? parseInt(m[2], 10) : 0;
  return min * 60 + sec;
}

export function AutomationTable({
  rows,
  runsLabel,
}: {
  rows: AutomationRow[];
  runsLabel: string;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("runs30d");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "automation":
          cmp = a.automation.localeCompare(b.automation);
          break;
        case "trigger":
          cmp = a.trigger.localeCompare(b.trigger);
          break;
        case "runs30d":
          cmp = a.runs30d - b.runs30d;
          break;
        case "successRate":
          cmp = a.successRate - b.successRate;
          break;
        case "avgDuration":
          cmp = parseDuration(a.avgDuration) - parseDuration(b.avgDuration);
          break;
        case "prsMerged": {
          const av = a.prsMerged === "n/a" ? -1 : parseInt(a.prsMerged, 10);
          const bv = b.prsMerged === "n/a" ? -1 : parseInt(b.prsMerged, 10);
          cmp = av - bv;
          break;
        }
        case "tokensPerRun":
          cmp = parseTokens(a.tokensPerRun) - parseTokens(b.tokensPerRun);
          break;
        default:
          cmp = 0;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const onHeader = useCallback(
    (key: SortKey) => {
      setSortKey((k) => {
        if (k === key) {
          setSortDir((d) => (d === "asc" ? "desc" : "asc"));
          return k;
        }
        setSortDir(key === "automation" || key === "trigger" ? "asc" : "desc");
        return key;
      });
    },
    [],
  );

  return (
    <section className="rounded-xl border border-zinc-800/60 bg-zinc-950/30 p-4">
      <SectionLabel>Automation performance</SectionLabel>
      <p className="mt-1 text-sm text-zinc-400">
        Sorted by {SORT_LABELS[sortKey]} ({sortDir}). Click a column header to sort.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500">
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-medium hover:text-zinc-300"
                  onClick={() => onHeader("automation")}
                >
                  Automation
                </button>
              </th>
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-medium hover:text-zinc-300"
                  onClick={() => onHeader("trigger")}
                >
                  Trigger
                </button>
              </th>
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-mono font-medium hover:text-zinc-300"
                  onClick={() => onHeader("runs30d")}
                >
                  {runsLabel}
                </button>
              </th>
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-mono font-medium hover:text-zinc-300"
                  onClick={() => onHeader("successRate")}
                >
                  Success
                </button>
              </th>
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-mono font-medium hover:text-zinc-300"
                  onClick={() => onHeader("avgDuration")}
                >
                  Avg duration
                </button>
              </th>
              <th className="pb-2 pr-3">
                <button
                  type="button"
                  className="font-mono font-medium hover:text-zinc-300"
                  onClick={() => onHeader("prsMerged")}
                >
                  PRs merged
                </button>
              </th>
              <th className="pb-2">
                <button
                  type="button"
                  className="font-mono font-medium hover:text-zinc-300"
                  onClick={() => onHeader("tokensPerRun")}
                >
                  Tokens/run
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-zinc-300">
            {sorted.map((row) => (
              <tr
                key={row.automation}
                className="border-b border-zinc-800/40 last:border-0"
              >
                <td className="py-2.5 pr-3 text-zinc-200">{row.automation}</td>
                <td className="py-2.5 pr-3 text-zinc-500">{row.trigger}</td>
                <td className="py-2.5 pr-3">{row.runs30d.toLocaleString()}</td>
                <td className={`py-2.5 pr-3 ${successColor(row.successRate)}`}>
                  {row.successRate}%
                </td>
                <td className="py-2.5 pr-3 text-zinc-400">{row.avgDuration}</td>
                <td className="py-2.5 pr-3 text-zinc-400">{row.prsMerged}</td>
                <td className="py-2.5">{row.tokensPerRun}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
