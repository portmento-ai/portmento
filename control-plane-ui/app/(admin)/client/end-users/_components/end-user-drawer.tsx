"use client";

import type { end_users, end_user_identities } from "@prisma/client";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime, formatRelativeDate } from "@/lib/utils";

type EndUserWithIdentities = end_users & {
  end_user_identities: end_user_identities[];
};

interface EndUserDrawerProps {
  endUser: EndUserWithIdentities | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EndUserDrawer({ endUser, open, onOpenChange }: EndUserDrawerProps) {
  if (!endUser) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {endUser.email ?? endUser.full_name ?? `End User #${endUser.id}`}
            <Badge variant={endUser.is_active ? "success" : "error"}>
              {endUser.is_active ? "Active" : "Inactive"}
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">{endUser.email ?? "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Full Name</p>
              <p className="font-medium">{endUser.full_name ?? "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Created</p>
              <p>{formatDateTime(endUser.created_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Nano ID</p>
              <code className="code-token-xs">
                {endUser.nano_id}
              </code>
            </div>
          </div>

          <Separator />

          {/* Identities */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">
              Identities ({endUser.end_user_identities.length})
            </h3>
            {endUser.end_user_identities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No identities</p>
            ) : (
              <div className="space-y-4">
                {endUser.end_user_identities.map((identity) => (
                  <div key={identity.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <code className="text-sm font-mono text-muted-foreground">
                        {identity.issuer_url}
                      </code>
                      <Badge variant={identity.is_active ? "success" : "error"}>
                        {identity.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Subject</p>
                        <code className="text-xs font-mono break-all">{identity.subject}</code>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Email</p>
                        <p>{identity.email ?? "—"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Display Name</p>
                        <p>{identity.display_name ?? "—"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Seen</p>
                        <p>
                          {identity.last_seen_at
                            ? formatRelativeDate(identity.last_seen_at)
                            : "—"}
                        </p>
                      </div>
                    </div>
                    {identity.raw_claims && (
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Raw Claims</p>
                        <JsonViewer data={identity.raw_claims} maxHeight="150px" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
