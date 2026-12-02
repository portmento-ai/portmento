"use client";

import { useState } from "react";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface TestTokenPanelProps {
  issuerUrl: string;
  audience: string | null;
  authorizedAlgs: string[];
}

interface TokenValidation {
  field: string;
  value: string;
  status: "ok" | "warn" | "error";
  message: string;
}

function base64urlDecode(str: string): string {
  // Add padding
  const padded = str + "=".repeat((4 - (str.length % 4)) % 4);
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  try {
    return atob(base64);
  } catch {
    return "";
  }
}

function parseJWT(token: string): { header: Record<string, unknown>; payload: Record<string, unknown> } | null {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return null;

  try {
    const headerStr = base64urlDecode(parts[0]);
    const payloadStr = base64urlDecode(parts[1]);
    if (!headerStr || !payloadStr) return null;

    const header = JSON.parse(headerStr);
    const payload = JSON.parse(payloadStr);
    return { header, payload };
  } catch {
    return null;
  }
}

export function TestTokenPanel({ issuerUrl, audience, authorizedAlgs }: TestTokenPanelProps) {
  const [token, setToken] = useState("");

  const parsed = token.trim() ? parseJWT(token) : null;

  const validations: TokenValidation[] = [];

  if (parsed) {
    // Check algorithm
    const alg = parsed.header.alg as string | undefined;
    if (alg) {
      if (authorizedAlgs.includes(alg)) {
        validations.push({ field: "Algorithm", value: alg, status: "ok", message: "Algorithm is authorized" });
      } else {
        validations.push({ field: "Algorithm", value: alg, status: "error", message: `Algorithm not in authorized list: ${authorizedAlgs.join(", ")}` });
      }
    } else {
      validations.push({ field: "Algorithm", value: "missing", status: "error", message: "No algorithm in header" });
    }

    // Check issuer
    const iss = parsed.payload.iss as string | undefined;
    if (iss) {
      if (iss === issuerUrl) {
        validations.push({ field: "Issuer (iss)", value: iss, status: "ok", message: "Issuer matches" });
      } else {
        validations.push({ field: "Issuer (iss)", value: iss, status: "warn", message: `Expected: ${issuerUrl}` });
      }
    } else {
      validations.push({ field: "Issuer (iss)", value: "missing", status: "warn", message: "No issuer claim" });
    }

    // Check audience
    if (audience) {
      const aud = parsed.payload.aud;
      const audArr = Array.isArray(aud) ? aud : aud ? [aud] : [];
      if (audArr.includes(audience)) {
        validations.push({ field: "Audience (aud)", value: audArr.join(", "), status: "ok", message: "Audience matches" });
      } else {
        validations.push({ field: "Audience (aud)", value: audArr.join(", ") || "missing", status: "warn", message: `Expected to include: ${audience}` });
      }
    }

    // Check expiry
    const exp = parsed.payload.exp as number | undefined;
    if (exp) {
      const expDate = new Date(exp * 1000);
      const isExpired = expDate < new Date();
      validations.push({
        field: "Expiry (exp)",
        value: expDate.toISOString(),
        status: isExpired ? "error" : "ok",
        message: isExpired ? "Token is expired" : "Token is not expired",
      });
    }
  }

  const statusIcon = (status: TokenValidation["status"]) => {
    if (status === "ok") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "warn") return <AlertCircle className="h-4 w-4 text-amber-500" />;
    return <XCircle className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Paste JWT Token</Label>
        <Textarea
          placeholder="eyJhbGciOiJSUzI1NiJ9..."
          className="font-mono text-xs"
          rows={5}
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
      </div>

      {token && !parsed && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <XCircle className="h-4 w-4" />
          Invalid JWT format
        </div>
      )}

      {parsed && (
        <div className="space-y-4">
          <Separator />

          {/* Header */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Header</p>
            <div className="space-y-1">
              {Object.entries(parsed.header).map(([k, v]) => (
                <div key={k} className="flex gap-2 text-sm">
                  <code className="text-muted-foreground w-16 shrink-0">{k}</code>
                  <code className="font-mono">{String(v)}</code>
                </div>
              ))}
            </div>
          </div>

          {/* Key payload fields */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payload</p>
            <div className="space-y-1">
              {["iss", "aud", "sub", "email", "name", "exp", "iat"].map((key) => {
                const val = parsed.payload[key];
                if (val === undefined) return null;
                return (
                  <div key={key} className="flex gap-2 text-sm">
                    <code className="text-muted-foreground w-16 shrink-0">{key}</code>
                    <code className="font-mono break-all">{JSON.stringify(val)}</code>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Validations */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Validation</p>
            <div className="space-y-2">
              {validations.map((v) => (
                <div key={v.field} className="flex items-start gap-2 text-sm">
                  {statusIcon(v.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{v.field}</span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {v.value}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{v.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
