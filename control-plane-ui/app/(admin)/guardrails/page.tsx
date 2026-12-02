"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Bell,
  Save,
  X,
} from "lucide-react";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const RECOMMENDED_TOPICS = [
  "violence",
  "self-harm",
  "illegal-activity",
  "hate-speech",
  "sexual-content",
  "weapons",
  "drug-use",
];

// ── Tag input ────────────────────────────────────────────────────────────────

function TagInput({
  tags,
  onChange,
  disabled,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}) {
  const [input, setInput] = useState("");

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && input.trim()) {
      e.preventDefault();
      if (!tags.includes(input.trim())) {
        onChange([...tags, input.trim()]);
      }
      setInput("");
    }
    if (e.key === "Backspace" && !input && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5">
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1 text-xs">
          {tag}
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              className="ml-0.5 hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </Badge>
      ))}
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={tags.length === 0 ? "Type and press Enter…" : "Add…"}
        className="h-7 w-24 min-w-[6rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
      />
    </div>
  );
}

// ── Toggle row ───────────────────────────────────────────────────────────────

function ToggleRow({
  label,
  description,
  checked,
  onCheckedChange,
  children,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 space-y-1">
        <span className="text-sm font-medium">{label}</span>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        {checked && children && (
          <div className="flex items-center gap-2 pt-2">{children}</div>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} className="mt-0.5" />
    </div>
  );
}

// ── Number row (no toggle) ───────────────────────────────────────────────────

function NumberRow({
  label,
  description,
  value,
  onChange,
  suffix,
  inputWidth = "w-24",
}: {
  label: string;
  description: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  inputWidth?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <span className="text-sm font-medium">{label}</span>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-8 text-sm ${inputWidth}`}
        />
        {suffix && <span className="text-xs text-muted-foreground whitespace-nowrap">{suffix}</span>}
      </div>
    </div>
  );
}

// ── Severity select ──────────────────────────────────────────────────────────

const SEVERITY_VARIANT: Record<string, "secondary" | "warning" | "error"> = {
  low: "secondary",
  medium: "warning",
  high: "error",
};

function SeveritySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-7 w-28 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(["low", "medium", "high"] as const).map((s) => (
          <SelectItem key={s} value={s} className="text-xs">
            <Badge variant={SEVERITY_VARIANT[s]} className="text-[10px] px-1.5 py-0">
              {s}
            </Badge>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ── Active count badge ───────────────────────────────────────────────────────

function ActiveCount({ count, total }: { count: number; total: number }) {
  return (
    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
      {count}/{total} active
    </span>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function GuardrailsPage() {
  // Input controls
  const [promptInjection, setPromptInjection] = useState(true);
  const [promptInjectionSeverity, setPromptInjectionSeverity] = useState("medium");
  const [piiInput, setPiiInput] = useState(true);
  const [maxInputEnabled, setMaxInputEnabled] = useState(true);
  const [maxInputLength, setMaxInputLength] = useState("4096");
  const [topicEnabled, setTopicEnabled] = useState(true);
  const [topicMode, setTopicMode] = useState<"recommended" | "custom">("recommended");
  const [blockedTopics, setBlockedTopics] = useState([...RECOMMENDED_TOPICS]);

  // Output controls
  const [groundedness, setGroundedness] = useState(true);
  const [groundednessAction, setGroundednessAction] = useState("warn");
  const [piiOutput, setPiiOutput] = useState(true);
  const [maxOutputEnabled, setMaxOutputEnabled] = useState(false);
  const [maxOutputLength, setMaxOutputLength] = useState("8192");

  // Agentic loop controls
  const [maxSteps, setMaxSteps] = useState("25");
  const [maxToolCalls, setMaxToolCalls] = useState("50");
  const [limitBreach, setLimitBreach] = useState("pause");

  // Audit & alerting
  const [logBlocked, setLogBlocked] = useState(true);
  const [alertInjection, setAlertInjection] = useState(true);
  const [alertThreshold, setAlertThreshold] = useState("10");

  const inputActiveCount = [promptInjection, piiInput, maxInputEnabled, topicEnabled].filter(Boolean).length;
  const outputActiveCount = [groundedness, piiOutput, maxOutputEnabled].filter(Boolean).length;
  const auditActiveCount = [logBlocked, alertInjection].filter(Boolean).length;

  function handleSave() {
    toast.success("Guardrail settings saved");
  }

  return (
    <PageContainer>
      <PageHeader
        title="Guardrails"
        description="Configure safety controls for agent inputs, outputs, and behaviour"
        actions={
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save changes
          </Button>
        }
      />

      <Tabs defaultValue="input" className="space-y-6">
        <TabsList>
          <TabsTrigger value="input" className="gap-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            Input Controls
          </TabsTrigger>
          <TabsTrigger value="output" className="gap-2">
            <ShieldAlert className="h-3.5 w-3.5" />
            Output Controls
          </TabsTrigger>
          <TabsTrigger value="loop" className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            Agentic Loop
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2">
            <Bell className="h-3.5 w-3.5" />
            Audit &amp; Alerting
          </TabsTrigger>
        </TabsList>

        {/* ── Input Controls ───────────────────────────────────────── */}
        <TabsContent value="input">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Input Controls</CardTitle>
                    <CardDescription className="mt-1">
                      Guardrails applied to user messages before they reach the agent
                    </CardDescription>
                  </div>
                  <ActiveCount count={inputActiveCount} total={4} />
                </div>
              </CardHeader>
              <CardContent className="divide-y">
                <ToggleRow
                  label="Prompt injection detection"
                  description="Detect and flag attempts to override system instructions or manipulate agent behaviour"
                  checked={promptInjection}
                  onCheckedChange={setPromptInjection}
                >
                  <span className="text-xs text-muted-foreground">Severity:</span>
                  <SeveritySelect value={promptInjectionSeverity} onChange={setPromptInjectionSeverity} />
                </ToggleRow>

                <ToggleRow
                  label="PII detection & redaction"
                  description="Automatically detect and redact personally identifiable information such as emails, phone numbers, and SSNs"
                  checked={piiInput}
                  onCheckedChange={setPiiInput}
                />

                <ToggleRow
                  label="Max input length"
                  description="Reject user inputs that exceed a character limit to prevent abuse"
                  checked={maxInputEnabled}
                  onCheckedChange={setMaxInputEnabled}
                >
                  <Input
                    type="number"
                    value={maxInputLength}
                    onChange={(e) => setMaxInputLength(e.target.value)}
                    className="h-7 w-24 text-xs"
                  />
                  <span className="text-xs text-muted-foreground">characters</span>
                </ToggleRow>

                <ToggleRow
                  label="Topic restrictions"
                  description="Block inputs that mention restricted topics from reaching the agent"
                  checked={topicEnabled}
                  onCheckedChange={setTopicEnabled}
                >
                  <div className="w-full space-y-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTopicMode("recommended");
                          setBlockedTopics(RECOMMENDED_TOPICS);
                        }}
                        className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          topicMode === "recommended"
                            ? "border-primary bg-primary/5 text-primary"
                            : "text-muted-foreground hover:bg-muted/50"
                        }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        Use recommended
                      </button>
                      <button
                        type="button"
                        onClick={() => setTopicMode("custom")}
                        className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          topicMode === "custom"
                            ? "border-primary bg-primary/5 text-primary"
                            : "text-muted-foreground hover:bg-muted/50"
                        }`}
                      >
                        Advanced
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {blockedTopics.map((tag) => (
                        <Badge key={tag} variant="secondary" className="gap-1 text-xs">
                          {tag}
                          {topicMode === "custom" && (
                            <button
                              type="button"
                              onClick={() => setBlockedTopics(blockedTopics.filter((t) => t !== tag))}
                              className="ml-0.5 hover:text-foreground"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </Badge>
                      ))}
                    </div>

                    {topicMode === "recommended" && (
                      <p className="text-[11px] text-muted-foreground">
                        Covers common safety categories. Switch to <strong>Advanced</strong> to customise.
                      </p>
                    )}

                    {topicMode === "custom" && (
                      <div className="rounded-md border px-2 py-1.5">
                        <Input
                          placeholder="Add topic and press Enter…"
                          className="h-7 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && e.currentTarget.value.trim()) {
                              e.preventDefault();
                              const val = e.currentTarget.value.trim();
                              if (!blockedTopics.includes(val)) {
                                setBlockedTopics([...blockedTopics, val]);
                              }
                              e.currentTarget.value = "";
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                </ToggleRow>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Description</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed">
                  <p>
                    Input controls run <strong className="text-foreground">before</strong> the
                    user message is forwarded to the LLM. They act as a pre-processing pipeline.
                  </p>
                  <p>
                    When a check fails, the message is blocked and the user receives a generic
                    refusal. The original message is logged for audit.
                  </p>
                  <p>
                    Prompt injection detection uses a classifier model to score the likelihood
                    of adversarial input. The severity threshold controls the sensitivity.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-dashed">
                <CardContent className="pt-6">
                  <div className="text-center text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Last 24h</p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="rounded-md border p-3">
                        <p className="text-lg font-semibold text-foreground">2,847</p>
                        <p>messages scanned</p>
                      </div>
                      <div className="rounded-md border p-3">
                        <p className="text-lg font-semibold text-red-600">12</p>
                        <p>blocked</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ── Output Controls ──────────────────────────────────────── */}
        <TabsContent value="output">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Output Controls</CardTitle>
                    <CardDescription className="mt-1">
                      Guardrails applied to agent responses before they are sent to the user
                    </CardDescription>
                  </div>
                  <ActiveCount count={outputActiveCount} total={3} />
                </div>
              </CardHeader>
              <CardContent className="divide-y">
                <ToggleRow
                  label="Groundedness checking"
                  description="Verify that agent responses are grounded in provided context and do not hallucinate facts"
                  checked={groundedness}
                  onCheckedChange={setGroundedness}
                >
                  <span className="text-xs text-muted-foreground">On failure:</span>
                  <Select value={groundednessAction} onValueChange={setGroundednessAction}>
                    <SelectTrigger className="h-7 w-24 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="warn" className="text-xs">
                        <Badge variant="warning" className="text-[10px] px-1.5 py-0">warn</Badge>
                      </SelectItem>
                      <SelectItem value="block" className="text-xs">
                        <Badge variant="error" className="text-[10px] px-1.5 py-0">block</Badge>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </ToggleRow>

                <ToggleRow
                  label="PII scrubbing"
                  description="Remove personally identifiable information from agent outputs before delivery"
                  checked={piiOutput}
                  onCheckedChange={setPiiOutput}
                />

                <ToggleRow
                  label="Max output length"
                  description="Truncate agent responses that exceed a character limit"
                  checked={maxOutputEnabled}
                  onCheckedChange={setMaxOutputEnabled}
                >
                  <Input
                    type="number"
                    value={maxOutputLength}
                    onChange={(e) => setMaxOutputLength(e.target.value)}
                    className="h-7 w-24 text-xs"
                  />
                  <span className="text-xs text-muted-foreground">characters</span>
                </ToggleRow>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Description</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed">
                <p>
                  Output controls run <strong className="text-foreground">after</strong> the LLM
                  generates a response but before it is delivered to the user.
                </p>
                <p>
                  <strong className="text-foreground">Warn</strong> appends a disclaimer to the
                  response. <strong className="text-foreground">Block</strong> replaces it with a
                  fallback message entirely.
                </p>
                <p>
                  PII scrubbing uses pattern matching and NER to redact entities like names,
                  addresses, and financial identifiers.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Agentic Loop ─────────────────────────────────────────── */}
        <TabsContent value="loop">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader>
                <CardTitle>Agentic Loop Controls</CardTitle>
                <CardDescription>
                  Limits on agent autonomy to prevent runaway sessions and excessive resource usage
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y">
                <NumberRow
                  label="Max steps per session"
                  description="Maximum number of reasoning steps the agent can take in a single session"
                  value={maxSteps}
                  onChange={setMaxSteps}
                  suffix="steps"
                />

                <NumberRow
                  label="Max tool calls per session"
                  description="Maximum number of tool invocations allowed before the session is paused"
                  value={maxToolCalls}
                  onChange={setMaxToolCalls}
                  suffix="calls"
                />

                <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-medium">On limit breach</span>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Action to take when the agent exceeds step or tool call limits
                    </p>
                  </div>
                  <Select value={limitBreach} onValueChange={setLimitBreach}>
                    <SelectTrigger className="h-8 w-52 text-sm shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pause">Pause &amp; notify user</SelectItem>
                      <SelectItem value="terminate">Terminate session</SelectItem>
                      <SelectItem value="escalate">Escalate to human</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Description</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed">
                <p>
                  Loop controls prevent the agent from entering unbounded reasoning cycles
                  or making excessive API calls on a single user request.
                </p>
                <p>
                  <strong className="text-foreground">Pause</strong> stops execution and waits
                  for the user to approve continuation.{" "}
                  <strong className="text-foreground">Terminate</strong> ends the session
                  immediately.{" "}
                  <strong className="text-foreground">Escalate</strong> routes to a human operator.
                </p>
                <p>
                  Counts reset at the start of each new user message within a session.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Audit & Alerting ─────────────────────────────────────── */}
        <TabsContent value="audit">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Audit &amp; Alerting</CardTitle>
                    <CardDescription className="mt-1">
                      Logging and notification settings for guardrail events
                    </CardDescription>
                  </div>
                  <ActiveCount count={auditActiveCount} total={2} />
                </div>
              </CardHeader>
              <CardContent className="divide-y">
                <ToggleRow
                  label="Log all blocked requests"
                  description="Write a structured log entry for every request blocked by any guardrail, including the original input and the rule that triggered"
                  checked={logBlocked}
                  onCheckedChange={setLogBlocked}
                />

                <ToggleRow
                  label="Alert on repeated injection attempts"
                  description="Trigger an alert when prompt injection attempts from a single user exceed the threshold within the time window"
                  checked={alertInjection}
                  onCheckedChange={setAlertInjection}
                >
                  <Input
                    type="number"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                    className="h-7 w-16 text-xs"
                  />
                  <span className="text-xs text-muted-foreground">attempts per hour</span>
                </ToggleRow>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Description</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-3 leading-relaxed">
                  <p>
                    Audit logs are written as structured JSON to the configured log sink.
                    Each entry includes the session ID, user ID, timestamp, and the
                    guardrail that triggered.
                  </p>
                  <p>
                    Alerts are delivered via the configured notification channel (webhook,
                    email, or Slack). Duplicate alerts are suppressed for 15 minutes.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-dashed">
                <CardContent className="pt-6">
                  <div className="text-center text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Recent alerts</p>
                    <div className="space-y-2 pt-2 text-left">
                      <div className="flex items-center gap-2 rounded-md border p-2.5">
                        <Badge variant="error" className="text-[10px] px-1.5 py-0 shrink-0">injection</Badge>
                        <span className="truncate">user_8f3k — 14 attempts in 1h</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-md border p-2.5">
                        <Badge variant="warning" className="text-[10px] px-1.5 py-0 shrink-0">topic</Badge>
                        <span className="truncate">user_2x9m — blocked &ldquo;violence&rdquo;</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-md border p-2.5">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">pii</Badge>
                        <span className="truncate">user_7j1p — SSN detected &amp; redacted</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
