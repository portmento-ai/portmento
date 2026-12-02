import { cn } from "@/lib/utils";
import type { EvalRun } from "@/types/evals";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  valueClassName?: string;
}

function StatCard({ label, value, sub, valueClassName }: StatCardProps) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={cn("mt-1 text-2xl font-semibold tabular-nums", valueClassName)}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

interface EvalRunSummaryCardsProps {
  run: EvalRun;
}

export function EvalRunSummaryCards({ run }: EvalRunSummaryCardsProps) {
  const passRate =
    run.totalScenarios > 0
      ? Math.round((run.passed / run.totalScenarios) * 100)
      : null;

  const reviewedPct =
    run.totalScenarios > 0
      ? Math.round((run.humanReviewedCount / run.totalScenarios) * 100)
      : null;

  const costDollars =
    run.totalCostCents != null ? `$${(run.totalCostCents / 100).toFixed(2)}` : "—";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard
        label="Pass rate"
        value={passRate != null ? `${passRate}%` : "—"}
        sub={`${run.passed} / ${run.totalScenarios} passed`}
        valueClassName={
          passRate == null ? "" : passRate >= 80 ? "text-green-600" : passRate >= 50 ? "text-amber-600" : "text-red-600"
        }
      />
      <StatCard
        label="Failed"
        value={run.failed}
        valueClassName={run.failed > 0 ? "text-red-600" : ""}
      />
      <StatCard
        label="Needs review"
        value={run.needsReview}
        valueClassName={run.needsReview > 0 ? "text-amber-600" : ""}
      />
      <StatCard
        label="Reviewed"
        value={reviewedPct != null ? `${reviewedPct}%` : "—"}
        sub={`${run.humanReviewedCount} reviewed`}
      />
      <StatCard
        label="Avg latency"
        value={run.avgLatencyMs != null ? `${run.avgLatencyMs}ms` : "—"}
        valueClassName={
          run.avgLatencyMs == null
            ? ""
            : run.avgLatencyMs > 5000
            ? "text-red-500"
            : run.avgLatencyMs > 2000
            ? "text-amber-500"
            : ""
        }
      />
      <StatCard
        label="Cost / tokens"
        value={costDollars}
        sub={run.totalTokens != null ? `${run.totalTokens.toLocaleString()} tok` : undefined}
      />
    </div>
  );
}
