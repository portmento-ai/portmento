export interface PagedResponse<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface EvalRun {
  nanoId: string;
  name: string | null;
  agentNanoId: string;
  agentName: string;
  scenarioSetNanoId: string | null;
  scenarioSetName: string | null;
  scenarioSetVersion: number | null;
  environment: string;
  triggerSource: string;
  status: string;
  totalScenarios: number;
  passed: number;
  failed: number;
  needsReview: number;
  humanReviewedCount: number;
  avgLatencyMs: number | null;
  totalToolErrors: number;
  totalTokens: number | null;
  totalCostCents: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  durationMs: number | null;
  compareRunNanoId: string | null;
  createdAt: string;
}

export interface EvalScenarioResult {
  nanoId: string;
  scenarioVersionNanoId: string;
  scenarioNanoId: string;
  scenarioName: string;
  scenarioVersion: number;
  persona: string | null;
  inputType: string;
  verdict: string;
  reviewStatus: string;
  outputCorrectness: boolean | null;
  toolCorrectness: boolean | null;
  toolErrors: number;
  latencyMs: number | null;
  costCents: number | null;
  reviewScore: number | null;
  reviewedByNanoId: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
}

export interface EvalScenarioResultDetail extends EvalScenarioResult {
  evalRunNanoId: string;
  conversationTranscript: unknown;
  finalResponse: string | null;
  actualToolsCalled: unknown;
  tokensUsed: number | null;
  errorCode: string | null;
  errorMessage: string | null;
  traceId: string | null;
  reviewNotes: string | null;
}

export interface EvalReviewLog {
  id: number;
  action: string;
  oldReviewStatus: string | null;
  newReviewStatus: string | null;
  oldScore: number | null;
  newScore: number | null;
  notes: string | null;
  reviewedByNanoId: string;
  reviewedByName: string;
  createdAt: string;
}

export interface Scenario {
  nanoId: string;
  name: string;
  description: string | null;
  status: string;
  persona: string | null;
  category: string | null;
  tags: string[];
  version: number;
  agentNanoId: string | null;
  agentName: string | null;
  ownerNanoId: string | null;
  ownerName: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface ScenarioVersion {
  nanoId: string;
  version: number;
  name: string;
  description: string | null;
  persona: string | null;
  category: string | null;
  tags: string[];
  inputType: string;
  conversationTurns: unknown;
  preconditions: unknown;
  expectedOutcome: unknown;
  expectedTools: string[];
  forbiddenTools: string[];
  sideEffectPolicy: string | null;
  notes: string | null;
  createdByNanoId: string | null;
  createdByName: string | null;
  createdAt: string;
}

export interface ScenarioDetail extends Scenario {
  latestVersion: ScenarioVersion;
}

export interface ScenarioSet {
  nanoId: string;
  name: string;
  description: string | null;
  version: number;
  ownerNanoId: string | null;
  ownerName: string | null;
  createdAt: string;
  updatedAt: string | null;
  members: ScenarioSetMember[];
}

export interface ScenarioSetMember {
  scenarioVersionNanoId: string;
  scenarioNanoId: string;
  scenarioName: string;
  scenarioVersion: number;
  inputType: string;
  sortOrder: number;
}
