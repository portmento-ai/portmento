import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Verdict ──────────────────────────────────────────────────────────────────

type Verdict = "passed" | "failed" | "error" | "needs_review" | "pending";

const verdictConfig: Record<Verdict, { label: string; variant: "success" | "error" | "warning" | "secondary" | "outline" }> = {
  passed: { label: "Passed", variant: "success" },
  failed: { label: "Failed", variant: "error" },
  error: { label: "Error", variant: "error" },
  needs_review: { label: "Needs Review", variant: "warning" },
  pending: { label: "Pending", variant: "secondary" },
};

export function VerdictBadge({ verdict, className }: { verdict: string; className?: string }) {
  const cfg = verdictConfig[verdict as Verdict] ?? { label: verdict, variant: "outline" as const };
  return (
    <Badge variant={cfg.variant} className={cn("capitalize", className)}>
      {cfg.label}
    </Badge>
  );
}

// ── Review Status ─────────────────────────────────────────────────────────────

type ReviewStatus = "pending" | "approved" | "rejected" | "disputed" | "skipped";

const reviewStatusConfig: Record<ReviewStatus, { label: string; variant: "secondary" | "success" | "error" | "warning" | "outline" }> = {
  pending: { label: "Pending", variant: "secondary" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "error" },
  disputed: { label: "Disputed", variant: "warning" },
  skipped: { label: "Skipped", variant: "outline" },
};

export function ReviewStatusBadge({ status, className }: { status: string; className?: string }) {
  const cfg = reviewStatusConfig[status as ReviewStatus] ?? { label: status, variant: "outline" as const };
  return (
    <Badge variant={cfg.variant} className={cn("capitalize", className)}>
      {cfg.label}
    </Badge>
  );
}

// ── Eval Run Status ───────────────────────────────────────────────────────────

type EvalRunStatus = "pending" | "running" | "completed" | "failed" | "cancelled";

const evalRunStatusConfig: Record<EvalRunStatus, { label: string; variant: "secondary" | "info" | "success" | "error" | "outline" }> = {
  pending: { label: "Pending", variant: "secondary" },
  running: { label: "Running", variant: "info" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "error" },
  cancelled: { label: "Cancelled", variant: "outline" },
};

export function EvalRunStatusBadge({ status, className }: { status: string; className?: string }) {
  const cfg = evalRunStatusConfig[status as EvalRunStatus] ?? { label: status, variant: "outline" as const };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}

// ── Trigger Source ────────────────────────────────────────────────────────────

type TriggerSource = "manual" | "ci" | "scheduled" | "pre_release";

const triggerSourceConfig: Record<TriggerSource, { label: string; variant: "secondary" | "info" | "purple" | "orange" }> = {
  manual: { label: "Manual", variant: "secondary" },
  ci: { label: "CI", variant: "info" },
  scheduled: { label: "Scheduled", variant: "purple" },
  pre_release: { label: "Pre-release", variant: "orange" },
};

export function TriggerSourceBadge({ source, className }: { source: string; className?: string }) {
  const cfg = triggerSourceConfig[source as TriggerSource] ?? { label: source, variant: "secondary" as const };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}

// ── Scenario Status ───────────────────────────────────────────────────────────

type ScenarioStatus = "draft" | "active" | "archived";

const scenarioStatusConfig: Record<ScenarioStatus, { label: string; variant: "secondary" | "success" | "outline" }> = {
  draft: { label: "Draft", variant: "secondary" },
  active: { label: "Active", variant: "success" },
  archived: { label: "Archived", variant: "outline" },
};

export function ScenarioStatusBadge({ status, className }: { status: string; className?: string }) {
  const cfg = scenarioStatusConfig[status as ScenarioStatus] ?? { label: status, variant: "outline" as const };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
