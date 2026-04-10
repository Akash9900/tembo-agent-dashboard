import type { ActivityStatus } from "@/lib/types";

const colors: Record<ActivityStatus, string> = {
  success: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.45)]",
  pending: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.35)]",
  failed: "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]",
};

export function StatusDot({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={`inline-block size-2 shrink-0 rounded-full ${colors[status]}`}
      aria-hidden
    />
  );
}
