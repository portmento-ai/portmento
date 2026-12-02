import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Check, X, Clock, Pause } from "lucide-react";

type StatusType =
  | "active"
  | "inactive"
  | "succeeded"
  | "failed"
  | "blocked"
  | "started"
  | "draft"
  | "deleted";

interface StatusBadgeProps {
  status: StatusType | boolean;
  showIcon?: boolean;
  className?: string;
}

const statusConfig: Record<
  StatusType,
  { label: string; variant: "success" | "error" | "warning" | "secondary"; icon: typeof Check }
> = {
  active: { label: "Active", variant: "success", icon: Check },
  inactive: { label: "Inactive", variant: "error", icon: X },
  succeeded: { label: "Succeeded", variant: "success", icon: Check },
  failed: { label: "Failed", variant: "error", icon: X },
  blocked: { label: "Blocked", variant: "warning", icon: Pause },
  started: { label: "Started", variant: "secondary", icon: Clock },
  draft: { label: "Draft", variant: "secondary", icon: Clock },
  deleted: { label: "Deleted", variant: "error", icon: X },
};

export function StatusBadge({
  status,
  showIcon = false,
  className,
}: StatusBadgeProps) {
  // Handle boolean status (isActive)
  const statusKey: StatusType =
    typeof status === "boolean" ? (status ? "active" : "inactive") : status;

  const config = statusConfig[statusKey];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={cn("gap-1", className)}>
      {showIcon && <Icon className="h-3 w-3" />}
      {config.label}
    </Badge>
  );
}

// Role badge for users
type RoleType = "owner" | "admin" | "member";

interface RoleBadgeProps {
  role: RoleType;
  className?: string;
}

const roleConfig: Record<RoleType, { label: string; variant: "purple" | "info" | "secondary" }> = {
  owner: { label: "Owner", variant: "purple" },
  admin: { label: "Admin", variant: "info" },
  member: { label: "Member", variant: "secondary" },
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const config = roleConfig[role] || roleConfig.member;
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

// Connection type badge
type ConnectionType = "http" | "mcp" | "sql";

interface ConnectionTypeBadgeProps {
  type: ConnectionType;
  className?: string;
}

const connectionTypeConfig: Record<
  ConnectionType,
  { label: string; variant: "info" | "purple" | "orange" }
> = {
  http: { label: "HTTP", variant: "info" },
  mcp: { label: "MCP", variant: "purple" },
  sql: { label: "SQL", variant: "orange" },
};

export function ConnectionTypeBadge({ type, className }: ConnectionTypeBadgeProps) {
  const config = connectionTypeConfig[type] || connectionTypeConfig.http;
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

// Effect badge for tools
type EffectType = "read" | "write" | null;

interface EffectBadgeProps {
  effect: EffectType;
  className?: string;
}

export function EffectBadge({ effect, className }: EffectBadgeProps) {
  if (!effect) return null;

  return (
    <Badge
      variant={effect === "read" ? "secondary" : "warning"}
      className={className}
    >
      {effect}
    </Badge>
  );
}
