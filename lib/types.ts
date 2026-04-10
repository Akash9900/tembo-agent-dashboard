export type TimeRange = "24h" | "7d" | "30d" | "90d";

export type ActivityStatus = "success" | "pending" | "failed";

export interface ActivityItem {
  id: string;
  offsetMinutes: number;
  status: ActivityStatus;
  automation: string;
  repository: string;
  agent: string;
  result: string;
  tokensDisplay: string;
  tokensTotal: number;
  detail: {
    model: string;
    inputTokens: number;
    outputTokens: number;
    prUrl: string;
  };
}

export interface Trend {
  direction: "up" | "down";
  label: string;
  positive: boolean;
}

export interface MetricSummary {
  label: string;
  value: string;
  trend: Trend;
}

export interface AgentSlice {
  name: string;
  value: number;
  color: string;
}

export interface AgentTableRow {
  agent: string;
  runs: number;
  mergeRate: string;
  avgTokens: string;
}

export interface PROutcomeDay {
  date: string;
  dayIndex: number;
  merged: number;
  opened: number;
  rejected: number;
  mergeRate: number;
}

export interface AutomationRow {
  automation: string;
  trigger: string;
  runs30d: number;
  successRate: number;
  avgDuration: string;
  prsMerged: string;
  tokensPerRun: string;
}

export interface TokenCostDay {
  date: string;
  anthropic: number;
  openai: number;
  google: number;
  bedrock: number;
  failoverNote?: boolean;
}

export interface DashboardData {
  teamName: string;
  metrics: MetricSummary[];
  activity: ActivityItem[];
  agentSlices: AgentSlice[];
  agentTable: AgentTableRow[];
  prOutcomes: PROutcomeDay[];
  automations: AutomationRow[];
  tokenCosts: TokenCostDay[];
}
