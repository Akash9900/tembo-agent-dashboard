import type {
  ActivityItem,
  AgentSlice,
  AgentTableRow,
  AutomationRow,
  DashboardData,
  MetricSummary,
  PROutcomeDay,
  TimeRange,
  TokenCostDay,
} from "./types";

/** Deterministic PRNG — same sequence every load (seed fixed). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x74656d62); // "tembo"

function rangeDays(range: TimeRange): number {
  switch (range) {
    case "24h":
      return 1;
    case "7d":
      return 7;
    case "30d":
      return 30;
    case "90d":
      return 90;
    default:
      return 30;
  }
}

function rangeMinutes(range: TimeRange): number {
  switch (range) {
    case "24h":
      return 24 * 60;
    case "7d":
      return 7 * 24 * 60;
    case "30d":
      return 30 * 24 * 60;
    case "90d":
      return 90 * 24 * 60;
    default:
      return 30 * 24 * 60;
  }
}

/** Anchor end date for charts (deterministic across SSR). */
const ANCHOR_END = new Date("2026-04-10T23:59:59.000Z");

function addDays(d: Date, delta: number): Date {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + delta);
  return x;
}

function formatDayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function isWeekendUTC(d: Date): boolean {
  const w = d.getUTCDay();
  return w === 0 || w === 6;
}

/** Build 90 days of PR outcome metrics with improving merge rate and weekend dips. */
function buildPROutcomes90(): PROutcomeDay[] {
  const out: PROutcomeDay[] = [];
  for (let i = 0; i < 90; i++) {
    const day = addDays(ANCHOR_END, -(89 - i));
    const weekend = isWeekendUTC(day);
    const t = i / 89;
    const mergeRate = 0.6 + 0.18 * t + (rand() - 0.5) * 0.04;
    const cap = weekend ? 5 + Math.floor(rand() * 3) : 15 + Math.floor(rand() * 6);
    const opened = cap;
    const merged = Math.max(0, Math.round(opened * mergeRate));
    const rejected = Math.min(
      opened - merged,
      Math.max(0, Math.round(opened * (1 - mergeRate) * 0.35 + rand() * 2)),
    );
    out.push({
      date: formatDayLabel(day),
      dayIndex: i,
      merged,
      opened,
      rejected,
      mergeRate: opened ? merged / opened : 0,
    });
  }
  return out;
}

const PR_OUTCOMES_90 = buildPROutcomes90();

/** Failover on days 23, 47, 71 (0-based from start of 90d window). */
const FAILOVER_DAY_INDICES = new Set([23, 47, 71]);

function buildTokenCosts90(): TokenCostDay[] {
  const out: TokenCostDay[] = [];
  for (let i = 0; i < 90; i++) {
    const day = addDays(ANCHOR_END, -(89 - i));
    const weekend = isWeekendUTC(day);
    const scale = weekend ? 0.45 + rand() * 0.15 : 1;
    const base = (280_000 + rand() * 120_000) * scale;
    const anthropic = Math.round(base * (0.52 + rand() * 0.08));
    const openai = Math.round(base * (0.28 + rand() * 0.06));
    const google = Math.round(base * (0.06 + rand() * 0.04));
    const failover = FAILOVER_DAY_INDICES.has(i);
    const bedrock = failover
      ? Math.round(base * (0.12 + rand() * 0.05))
      : Math.round(base * (0.01 + rand() * 0.02));
    out.push({
      date: formatDayLabel(day),
      anthropic,
      openai,
      google,
      bedrock,
      failoverNote: failover,
    });
  }
  return out;
}

const TOKEN_COSTS_90 = buildTokenCosts90();

const AGENT_SLICES: AgentSlice[] = [
  { name: "Claude Code", value: 52, color: "#10b981" },
  { name: "Cursor", value: 28, color: "#38bdf8" },
  { name: "Codex", value: 15, color: "#a78bfa" },
  { name: "Gemini", value: 5, color: "#fbbf24" },
];

const AGENT_TABLE_BASE: AgentTableRow[] = [
  { agent: "Claude Code", runs: 961, mergeRate: "78%", avgTokens: "52k" },
  { agent: "Cursor", runs: 517, mergeRate: "71%", avgTokens: "38k" },
  { agent: "Codex", runs: 277, mergeRate: "68%", avgTokens: "61k" },
  { agent: "Gemini", runs: 92, mergeRate: "64%", avgTokens: "44k" },
];

const AUTOMATION_BASE: AutomationRow[] = [
  {
    automation: "pr-review",
    trigger: "PR opened",
    runs30d: 487,
    successRate: 96,
    avgDuration: "2m 48s",
    prsMerged: "n/a",
    tokensPerRun: "32k",
  },
  {
    automation: "sentry-bug-fix",
    trigger: "Sentry webhook",
    runs30d: 312,
    successRate: 89,
    avgDuration: "4m 12s",
    prsMerged: "241",
    tokensPerRun: "54k",
  },
  {
    automation: "docs-sync",
    trigger: "PR merged",
    runs30d: 203,
    successRate: 92,
    avgDuration: "3m 05s",
    prsMerged: "187",
    tokensPerRun: "41k",
  },
  {
    automation: "bug-triage",
    trigger: "Linear ticket created",
    runs30d: 156,
    successRate: 71,
    avgDuration: "5m 21s",
    prsMerged: "94",
    tokensPerRun: "67k",
  },
  {
    automation: "code-scanning",
    trigger: "Daily 2am UTC",
    runs30d: 30,
    successRate: 97,
    avgDuration: "6m 15s",
    prsMerged: "12",
    tokensPerRun: "73k",
  },
  {
    automation: "tech-debt-scan",
    trigger: "Daily 6am UTC",
    runs30d: 30,
    successRate: 83,
    avgDuration: "8m 33s",
    prsMerged: "18",
    tokensPerRun: "89k",
  },
  {
    automation: "changelog-gen",
    trigger: "Release tag pushed",
    runs30d: 47,
    successRate: 100,
    avgDuration: "1m 44s",
    prsMerged: "47",
    tokensPerRun: "18k",
  },
];

const ACTIVITY_FULL: ActivityItem[] = [
  {
    id: "a1",
    offsetMinutes: 3,
    status: "success",
    automation: "sentry-bug-fix",
    repository: "acme/api-server",
    agent: "Claude Code",
    result: "PR #342 opened",
    tokensDisplay: "48.2k tokens",
    tokensTotal: 48200,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 31200,
      outputTokens: 17000,
      prUrl: "https://github.com/acme/api-server/pull/342",
    },
  },
  {
    id: "a2",
    offsetMinutes: 11,
    status: "pending",
    automation: "pr-review",
    repository: "acme/web-app",
    agent: "Cursor",
    result: "Awaiting maintainer review",
    tokensDisplay: "29.1k tokens",
    tokensTotal: 29100,
    detail: {
      model: "gpt-4.1",
      inputTokens: 21000,
      outputTokens: 8100,
      prUrl: "https://github.com/acme/web-app/pull/891",
    },
  },
  {
    id: "a3",
    offsetMinutes: 17,
    status: "success",
    automation: "docs-sync",
    repository: "acme/auth-service",
    agent: "Claude Code",
    result: "PR #128 merged",
    tokensDisplay: "36.4k tokens",
    tokensTotal: 36400,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 24000,
      outputTokens: 12400,
      prUrl: "https://github.com/acme/auth-service/pull/128",
    },
  },
  {
    id: "a4",
    offsetMinutes: 24,
    status: "failed",
    automation: "tech-debt-scan",
    repository: "acme/billing",
    agent: "Codex",
    result: "Failed: timeout",
    tokensDisplay: "91.2k tokens",
    tokensTotal: 91200,
    detail: {
      model: "o4-mini",
      inputTokens: 78000,
      outputTokens: 13200,
      prUrl: "https://github.com/acme/billing/pulls",
    },
  },
  {
    id: "a5",
    offsetMinutes: 38,
    status: "success",
    automation: "bug-triage",
    repository: "acme/mobile",
    agent: "Gemini",
    result: "PR #56 opened",
    tokensDisplay: "41.0k tokens",
    tokensTotal: 41000,
    detail: {
      model: "gemini-2.5-pro",
      inputTokens: 28000,
      outputTokens: 13000,
      prUrl: "https://github.com/acme/mobile/pull/56",
    },
  },
  {
    id: "a6",
    offsetMinutes: 52,
    status: "success",
    automation: "code-scanning",
    repository: "acme/api-server",
    agent: "Cursor",
    result: "PR #289 merged",
    tokensDisplay: "68.5k tokens",
    tokensTotal: 68500,
    detail: {
      model: "gpt-4.1",
      inputTokens: 50200,
      outputTokens: 18300,
      prUrl: "https://github.com/acme/api-server/pull/289",
    },
  },
  {
    id: "a7",
    offsetMinutes: 67,
    status: "success",
    automation: "changelog-gen",
    repository: "acme/web-app",
    agent: "Claude Code",
    result: "PR #902 merged",
    tokensDisplay: "17.2k tokens",
    tokensTotal: 17200,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 9000,
      outputTokens: 8200,
      prUrl: "https://github.com/acme/web-app/pull/902",
    },
  },
  {
    id: "a8",
    offsetMinutes: 95,
    status: "pending",
    automation: "pr-review",
    repository: "acme/data-pipeline",
    agent: "Codex",
    result: "Comment thread pending",
    tokensDisplay: "33.8k tokens",
    tokensTotal: 33800,
    detail: {
      model: "o4-mini",
      inputTokens: 25000,
      outputTokens: 8800,
      prUrl: "https://github.com/acme/data-pipeline/pull/441",
    },
  },
  {
    id: "a9",
    offsetMinutes: 120,
    status: "success",
    automation: "sentry-bug-fix",
    repository: "acme/auth-service",
    agent: "Claude Code",
    result: "PR #129 merged",
    tokensDisplay: "55.9k tokens",
    tokensTotal: 55900,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 36000,
      outputTokens: 19900,
      prUrl: "https://github.com/acme/auth-service/pull/129",
    },
  },
  {
    id: "a10",
    offsetMinutes: 155,
    status: "success",
    automation: "docs-sync",
    repository: "acme/api-server",
    agent: "Cursor",
    result: "PR #340 opened",
    tokensDisplay: "39.2k tokens",
    tokensTotal: 39200,
    detail: {
      model: "gpt-4.1",
      inputTokens: 26500,
      outputTokens: 12700,
      prUrl: "https://github.com/acme/api-server/pull/340",
    },
  },
  {
    id: "a11",
    offsetMinutes: 210,
    status: "failed",
    automation: "bug-triage",
    repository: "acme/infra",
    agent: "Gemini",
    result: "Failed: policy guardrail",
    tokensDisplay: "44.1k tokens",
    tokensTotal: 44100,
    detail: {
      model: "gemini-2.5-pro",
      inputTokens: 30000,
      outputTokens: 14100,
      prUrl: "https://github.com/acme/infra/issues/772",
    },
  },
  {
    id: "a12",
    offsetMinutes: 280,
    status: "success",
    automation: "tech-debt-scan",
    repository: "acme/web-app",
    agent: "Claude Code",
    result: "PR #898 opened",
    tokensDisplay: "88.4k tokens",
    tokensTotal: 88400,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 61000,
      outputTokens: 27400,
      prUrl: "https://github.com/acme/web-app/pull/898",
    },
  },
  {
    id: "a13",
    offsetMinutes: 340,
    status: "success",
    automation: "pr-review",
    repository: "acme/billing",
    agent: "Cursor",
    result: "PR #210 merged",
    tokensDisplay: "31.4k tokens",
    tokensTotal: 31400,
    detail: {
      model: "gpt-4.1",
      inputTokens: 22000,
      outputTokens: 9400,
      prUrl: "https://github.com/acme/billing/pull/210",
    },
  },
  {
    id: "a14",
    offsetMinutes: 510,
    status: "success",
    automation: "code-scanning",
    repository: "acme/data-pipeline",
    agent: "Codex",
    result: "PR #438 merged",
    tokensDisplay: "72.1k tokens",
    tokensTotal: 72100,
    detail: {
      model: "o4-mini",
      inputTokens: 54000,
      outputTokens: 18100,
      prUrl: "https://github.com/acme/data-pipeline/pull/438",
    },
  },
  {
    id: "a15",
    offsetMinutes: 720,
    status: "pending",
    automation: "sentry-bug-fix",
    repository: "acme/web-app",
    agent: "Claude Code",
    result: "PR #905 opened",
    tokensDisplay: "49.8k tokens",
    tokensTotal: 49800,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 33000,
      outputTokens: 16800,
      prUrl: "https://github.com/acme/web-app/pull/905",
    },
  },
  {
    id: "a16",
    offsetMinutes: 960,
    status: "success",
    automation: "docs-sync",
    repository: "acme/billing",
    agent: "Claude Code",
    result: "PR #211 merged",
    tokensDisplay: "40.5k tokens",
    tokensTotal: 40500,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 27000,
      outputTokens: 13500,
      prUrl: "https://github.com/acme/billing/pull/211",
    },
  },
  {
    id: "a17",
    offsetMinutes: 1440,
    status: "success",
    automation: "changelog-gen",
    repository: "acme/api-server",
    agent: "Cursor",
    result: "PR #345 merged",
    tokensDisplay: "16.1k tokens",
    tokensTotal: 16100,
    detail: {
      model: "gpt-4.1",
      inputTokens: 8800,
      outputTokens: 7300,
      prUrl: "https://github.com/acme/api-server/pull/345",
    },
  },
  {
    id: "a18",
    offsetMinutes: 2160,
    status: "success",
    automation: "pr-review",
    repository: "acme/auth-service",
    agent: "Codex",
    result: "PR #130 merged",
    tokensDisplay: "34.0k tokens",
    tokensTotal: 34000,
    detail: {
      model: "o4-mini",
      inputTokens: 24000,
      outputTokens: 10000,
      prUrl: "https://github.com/acme/auth-service/pull/130",
    },
  },
  {
    id: "a19",
    offsetMinutes: 2880,
    status: "failed",
    automation: "sentry-bug-fix",
    repository: "acme/data-pipeline",
    agent: "Claude Code",
    result: "Failed: merge conflict",
    tokensDisplay: "51.2k tokens",
    tokensTotal: 51200,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 34000,
      outputTokens: 17200,
      prUrl: "https://github.com/acme/data-pipeline/pull/446",
    },
  },
  {
    id: "a20",
    offsetMinutes: 4320,
    status: "success",
    automation: "tech-debt-scan",
    repository: "acme/infra",
    agent: "Cursor",
    result: "PR #118 opened",
    tokensDisplay: "86.0k tokens",
    tokensTotal: 86000,
    detail: {
      model: "gpt-4.1",
      inputTokens: 59000,
      outputTokens: 27100,
      prUrl: "https://github.com/acme/infra/pull/118",
    },
  },
  {
    id: "a21",
    offsetMinutes: 5760,
    status: "success",
    automation: "bug-triage",
    repository: "acme/api-server",
    agent: "Claude Code",
    result: "PR #346 opened",
    tokensDisplay: "63.7k tokens",
    tokensTotal: 63700,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 42000,
      outputTokens: 21700,
      prUrl: "https://github.com/acme/api-server/pull/346",
    },
  },
  {
    id: "a22",
    offsetMinutes: 7200,
    status: "success",
    automation: "code-scanning",
    repository: "acme/web-app",
    agent: "Gemini",
    result: "PR #910 merged",
    tokensDisplay: "69.9k tokens",
    tokensTotal: 69900,
    detail: {
      model: "gemini-2.5-pro",
      inputTokens: 48000,
      outputTokens: 21900,
      prUrl: "https://github.com/acme/web-app/pull/910",
    },
  },
  {
    id: "a23",
    offsetMinutes: 10080,
    status: "pending",
    automation: "docs-sync",
    repository: "acme/mobile",
    agent: "Cursor",
    result: "Draft PR #61",
    tokensDisplay: "37.5k tokens",
    tokensTotal: 37500,
    detail: {
      model: "gpt-4.1",
      inputTokens: 25000,
      outputTokens: 12500,
      prUrl: "https://github.com/acme/mobile/pull/61",
    },
  },
  {
    id: "a24",
    offsetMinutes: 14400,
    status: "success",
    automation: "pr-review",
    repository: "acme/infra",
    agent: "Claude Code",
    result: "PR #119 merged",
    tokensDisplay: "30.2k tokens",
    tokensTotal: 30200,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 20500,
      outputTokens: 9700,
      prUrl: "https://github.com/acme/infra/pull/119",
    },
  },
  {
    id: "a25",
    offsetMinutes: 20160,
    status: "success",
    automation: "sentry-bug-fix",
    repository: "acme/billing",
    agent: "Codex",
    result: "PR #215 merged",
    tokensDisplay: "57.3k tokens",
    tokensTotal: 57300,
    detail: {
      model: "o4-mini",
      inputTokens: 39000,
      outputTokens: 18300,
      prUrl: "https://github.com/acme/billing/pull/215",
    },
  },
  {
    id: "a26",
    offsetMinutes: 28800,
    status: "success",
    automation: "changelog-gen",
    repository: "acme/data-pipeline",
    agent: "Claude Code",
    result: "PR #450 merged",
    tokensDisplay: "18.4k tokens",
    tokensTotal: 18400,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 10000,
      outputTokens: 8400,
      prUrl: "https://github.com/acme/data-pipeline/pull/450",
    },
  },
  {
    id: "a27",
    offsetMinutes: 43200,
    status: "success",
    automation: "tech-debt-scan",
    repository: "acme/auth-service",
    agent: "Cursor",
    result: "PR #131 opened",
    tokensDisplay: "90.1k tokens",
    tokensTotal: 90100,
    detail: {
      model: "gpt-4.1",
      inputTokens: 62000,
      outputTokens: 28100,
      prUrl: "https://github.com/acme/auth-service/pull/131",
    },
  },
  {
    id: "a28",
    offsetMinutes: 64800,
    status: "success",
    automation: "bug-triage",
    repository: "acme/web-app",
    agent: "Gemini",
    result: "PR #912 merged",
    tokensDisplay: "45.6k tokens",
    tokensTotal: 45600,
    detail: {
      model: "gemini-2.5-pro",
      inputTokens: 30000,
      outputTokens: 15600,
      prUrl: "https://github.com/acme/web-app/pull/912",
    },
  },
  {
    id: "a29",
    offsetMinutes: 86400,
    status: "success",
    automation: "code-scanning",
    repository: "acme/billing",
    agent: "Claude Code",
    result: "PR #218 merged",
    tokensDisplay: "71.0k tokens",
    tokensTotal: 71000,
    detail: {
      model: "claude-sonnet-4-20250514",
      inputTokens: 52000,
      outputTokens: 19000,
      prUrl: "https://github.com/acme/billing/pull/218",
    },
  },
  {
    id: "a30",
    offsetMinutes: 115200,
    status: "pending",
    automation: "pr-review",
    repository: "acme/api-server",
    agent: "Codex",
    result: "Checks running",
    tokensDisplay: "28.7k tokens",
    tokensTotal: 28700,
    detail: {
      model: "o4-mini",
      inputTokens: 19000,
      outputTokens: 9700,
      prUrl: "https://github.com/acme/api-server/pull/348",
    },
  },
];

function formatRuns(n: number): string {
  return n.toLocaleString("en-US");
}

function formatTokensMillions(n: number): string {
  const m = n / 1_000_000;
  return `${m.toFixed(1)}M`;
}

function metricsForRange(range: TimeRange): MetricSummary[] {
  switch (range) {
    case "24h":
      return [
        {
          label: "Agent Runs",
          value: formatRuns(214),
          trend: { direction: "up", label: "18%", positive: true },
        },
        {
          label: "PR Merge Rate",
          value: "72.1%",
          trend: { direction: "up", label: "2.4%", positive: true },
        },
        {
          label: "Tokens Used",
          value: "980k",
          trend: { direction: "down", label: "6%", positive: true },
        },
        {
          label: "Est. Hours Saved",
          value: "22h",
          trend: { direction: "up", label: "12%", positive: true },
        },
      ];
    case "7d":
      return [
        {
          label: "Agent Runs",
          value: formatRuns(612),
          trend: { direction: "up", label: "21%", positive: true },
        },
        {
          label: "PR Merge Rate",
          value: "73.4%",
          trend: { direction: "up", label: "3.2%", positive: true },
        },
        {
          label: "Tokens Used",
          value: "3.1M",
          trend: { direction: "down", label: "7%", positive: true },
        },
        {
          label: "Est. Hours Saved",
          value: "58h",
          trend: { direction: "up", label: "24%", positive: true },
        },
      ];
    case "30d":
      return [
        {
          label: "Agent Runs",
          value: formatRuns(1847),
          trend: { direction: "up", label: "23%", positive: true },
        },
        {
          label: "PR Merge Rate",
          value: "74.2%",
          trend: { direction: "up", label: "4.1%", positive: true },
        },
        {
          label: "Tokens Used",
          value: formatTokensMillions(12.4),
          trend: { direction: "down", label: "8%", positive: true },
        },
        {
          label: "Est. Hours Saved",
          value: "186h",
          trend: { direction: "up", label: "31%", positive: true },
        },
      ];
    case "90d": {
      const runs = Math.round(1847 * 2.85);
      return [
        {
          label: "Agent Runs",
          value: formatRuns(runs),
          trend: { direction: "up", label: "28%", positive: true },
        },
        {
          label: "PR Merge Rate",
          value: "76.8%",
          trend: { direction: "up", label: "5.6%", positive: true },
        },
        {
          label: "Tokens Used",
          value: formatTokensMillions(34.2),
          trend: { direction: "down", label: "11%", positive: true },
        },
        {
          label: "Est. Hours Saved",
          value: "512h",
          trend: { direction: "up", label: "36%", positive: true },
        },
      ];
    }
    default:
      return metricsForRange("30d");
  }
}

function scaleAutomationRow(row: AutomationRow, range: TimeRange): AutomationRow {
  const factor = rangeDays(range) / 30;
  if (row.prsMerged === "n/a") {
    return {
      ...row,
      runs30d: Math.max(1, Math.round(row.runs30d * factor)),
    };
  }
  const mergedNum = parseInt(row.prsMerged, 10);
  return {
    ...row,
    runs30d: Math.max(1, Math.round(row.runs30d * factor)),
    prsMerged: Number.isFinite(mergedNum)
      ? String(Math.max(0, Math.round(mergedNum * factor)))
      : row.prsMerged,
  };
}

function scaleAgentTable(rows: AgentTableRow[], range: TimeRange): AgentTableRow[] {
  const factor = rangeDays(range) / 30;
  return rows.map((r) => ({
    ...r,
    runs: Math.max(1, Math.round(r.runs * factor)),
  }));
}

export function getDashboardData(range: TimeRange): DashboardData {
  const days = rangeDays(range);
  const prSlice = PR_OUTCOMES_90.slice(90 - days);
  const tokenSlice = TOKEN_COSTS_90.slice(90 - days);

  const activity = ACTIVITY_FULL.filter(
    (a) => a.offsetMinutes <= rangeMinutes(range),
  ).sort((a, b) => a.offsetMinutes - b.offsetMinutes);

  const automations = AUTOMATION_BASE.map((r) => scaleAutomationRow(r, range)).sort(
    (a, b) => b.runs30d - a.runs30d,
  );

  return {
    teamName: "acme-eng",
    metrics: metricsForRange(range),
    activity,
    agentSlices: AGENT_SLICES,
    agentTable: scaleAgentTable(AGENT_TABLE_BASE, range),
    prOutcomes: prSlice,
    automations,
    tokenCosts: tokenSlice,
  };
}
