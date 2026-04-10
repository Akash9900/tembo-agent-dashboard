"use client";

import { useCallback, useState } from "react";
import type { ActivityItem } from "@/lib/types";
import { SectionLabel } from "./ui/SectionLabel";
import { StatusDot } from "./ui/StatusDot";

function formatTimeAgo(offsetMinutes: number): string {
  if (offsetMinutes < 60) {
    return `${offsetMinutes}m ago`;
  }
  if (offsetMinutes < 1440) {
    const h = Math.floor(offsetMinutes / 60);
    return `${h}h ago`;
  }
  const d = Math.floor(offsetMinutes / 1440);
  return `${d}d ago`;
}

function RowDetail({ item }: { item: ActivityItem }) {
  return (
    <div className="border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-3 font-mono text-xs text-zinc-400">
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <span className="text-zinc-600">Model</span>
          <p className="mt-0.5 text-zinc-300">{item.detail.model}</p>
        </div>
        <div>
          <span className="text-zinc-600">Tokens</span>
          <p className="mt-0.5 text-zinc-300">
            {item.detail.inputTokens.toLocaleString()} in ·{" "}
            {item.detail.outputTokens.toLocaleString()} out
          </p>
        </div>
        <div className="sm:col-span-2">
          <span className="text-zinc-600">PR</span>
          <p className="mt-0.5 truncate text-emerald-400/90">{item.detail.prUrl}</p>
        </div>
      </div>
    </div>
  );
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
  }, []);

  return (
    <section className="flex min-h-[420px] flex-col rounded-xl border border-zinc-800/60 bg-zinc-950/30">
      <div className="border-b border-zinc-800/60 px-4 py-3">
        <SectionLabel>Activity feed</SectionLabel>
        <p className="mt-1 text-sm text-zinc-400">
          Recent agent runs across automations
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <p className="p-4 text-sm text-zinc-500">No activity in this range.</p>
        ) : (
          <ul className="divide-y divide-zinc-800/50">
            {items.map((item) => {
              const expanded = openId === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    className="flex w-full flex-col gap-2 px-4 py-3 text-left transition-colors hover:bg-zinc-900/40"
                    aria-expanded={expanded}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusDot status={item.status} />
                      <span className="font-mono text-sm text-emerald-400/95">
                        {item.automation}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="font-mono text-sm text-zinc-400">
                        {item.repository}
                      </span>
                      <span className="ml-auto font-mono text-xs text-zinc-500">
                        {formatTimeAgo(item.offsetMinutes)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-4 text-xs text-zinc-500">
                      <span>{item.agent}</span>
                      <span className="text-zinc-600">|</span>
                      <span className="text-zinc-300">{item.result}</span>
                      <span className="text-zinc-600">|</span>
                      <span className="font-mono text-zinc-500">
                        {item.tokensDisplay}
                      </span>
                    </div>
                  </button>
                  {expanded ? <RowDetail item={item} /> : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
