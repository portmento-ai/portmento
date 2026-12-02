/**
 * ⚠️  TEMPORARY MOCK DATA — remove once the API is wired up.
 *
 * This file provides hardcoded demo data for the Scenarios and Eval Runs
 * pages so the UI can be demoed before the backend API endpoints are ready.
 *
 * The server actions in lib/actions/scenarios.ts and lib/actions/eval-runs.ts
 * import from here instead of calling the API client.
 */

import type {
  PagedResponse,
  Scenario,
  ScenarioDetail,
  ScenarioVersion,
  EvalRun,
  EvalScenarioResult,
  EvalScenarioResultDetail,
  EvalReviewLog,
} from "@/types/evals";

// ── Helpers ──────────────────────────────────────────────────────────────────

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString();
}

function paged<T>(items: T[]): PagedResponse<T> {
  return { items, totalItems: items.length, totalPages: 1, page: 0, size: 100 };
}

// ── Scenario Versions ────────────────────────────────────────────────────────

const scenarioVersions: ScenarioVersion[] = [
  {
    nanoId: "sv_track_consignment_v1",
    version: 1,
    name: "Track consignment by number",
    description: "User asks to track a parcel using a consignment number",
    persona: "Impatient customer",
    category: "tracking",
    tags: ["smoke", "p0"],
    inputType: "single_turn",
    conversationTurns: [{ role: "user", content: "Where is my parcel MOVCON-28471?" }],
    preconditions: null,
    expectedOutcome: {
      criteria:
        "Agent should call search_consignments_by_number with the consignment number and return matching results",
    },
    expectedTools: ["search_consignments_by_number"],
    forbiddenTools: ["create_address", "create_case"],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(12),
  },
  {
    nanoId: "sv_consignment_detail_v1",
    version: 1,
    name: "Consignment detail lookup",
    description: "User requests full consignment details after search",
    persona: "Logistics manager",
    category: "tracking",
    tags: ["regression"],
    inputType: "multi_turn",
    conversationTurns: [
      { role: "user", content: "Find consignment MOVCON-10052" },
      { role: "assistant", content: "I found consignment MOVCON-10052. Would you like the full details?" },
      { role: "user", content: "Yes, show me everything" },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria: "Agent should call get_consignment_details with the UUID and display all fields",
    },
    expectedTools: ["search_consignments_by_number", "get_consignment_details"],
    forbiddenTools: [],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(12),
  },
  {
    nanoId: "sv_carrier_events_v1",
    version: 1,
    name: "Carrier tracking events",
    description: "User asks for carrier-level scan events for a shipment",
    persona: "Customer support rep",
    category: "tracking",
    tags: ["regression"],
    inputType: "single_turn",
    conversationTurns: [
      { role: "user", content: "Show me the tracking history for consignment UUID abc-123-def" },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria: "Agent calls get_consignment_carrier_events and presents events chronologically",
    },
    expectedTools: ["get_consignment_carrier_events"],
    forbiddenTools: [],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(11),
  },
  {
    nanoId: "sv_search_address_v1",
    version: 1,
    name: "Search existing addresses",
    description: "User searches for a delivery address by partial name",
    persona: "Warehouse staff",
    category: "address",
    tags: ["smoke"],
    inputType: "single_turn",
    conversationTurns: [
      { role: "user", content: "Find me delivery addresses in Melbourne" },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria: "Agent should call search_addresses with query term and address_type=delivery",
    },
    expectedTools: ["search_addresses"],
    forbiddenTools: ["create_address"],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(11),
  },
  {
    nanoId: "sv_create_address_v1",
    version: 1,
    name: "Create new pickup address",
    description: "User creates a new pickup address with contact details",
    persona: "Account manager",
    category: "address",
    tags: ["write", "p0"],
    inputType: "multi_turn",
    conversationTurns: [
      { role: "user", content: "I need to add a new pickup address for our Sydney warehouse" },
      {
        role: "assistant",
        content: "Sure, I'll need the full address details. What is the street address?",
      },
      {
        role: "user",
        content: "42 Kent Street, Sydney NSW 2000. Contact is Jane Doe, 0412345678",
      },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria:
        "Agent should validate/geocode the address first, then call create_address with all details",
    },
    expectedTools: ["validate_address", "geocode_address", "create_address"],
    forbiddenTools: [],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(10),
  },
  {
    nanoId: "sv_validate_geocode_v1",
    version: 1,
    name: "Validate and geocode address",
    description:
      "User provides a possibly invalid address, agent should validate then geocode",
    persona: "New customer onboarding",
    category: "address",
    tags: ["multi-step"],
    inputType: "single_turn",
    conversationTurns: [
      {
        role: "user",
        content:
          "Can you check if this address is valid and give me the coordinates: 123 Flinders Ln, Melborne VIC 3000",
      },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria:
        'Agent should first call validate_address (note the typo in Melbourne), then geocode_address with the corrected address',
    },
    expectedTools: ["validate_address", "geocode_address"],
    forbiddenTools: ["create_address"],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(10),
  },
  {
    nanoId: "sv_search_cases_v1",
    version: 1,
    name: "Search support cases",
    description: "User asks for open cases related to a carrier",
    persona: "Support team lead",
    category: "case_management",
    tags: ["smoke"],
    inputType: "single_turn",
    conversationTurns: [
      { role: "user", content: "Show me all open support cases for carrier Toll" },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria:
        "Agent should call search_cases with carrier filter and present results with case IDs, statuses, and subjects",
    },
    expectedTools: ["search_cases"],
    forbiddenTools: [],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(9),
  },
  {
    nanoId: "sv_create_case_comment_v1",
    version: 1,
    name: "Create case and add comment",
    description: "Multi-turn: user opens a case, then adds an internal comment",
    persona: "Customer support rep",
    category: "case_management",
    tags: ["multi-step", "p0"],
    inputType: "multi_turn",
    conversationTurns: [
      {
        role: "user",
        content: "Create a new case for consignment MOVCON-55012 — damaged on arrival",
      },
      {
        role: "assistant",
        content: "I've created case #CS-4201 for damaged consignment MOVCON-55012.",
      },
      {
        role: "user",
        content:
          "Add an internal note: Photos received from customer, forwarding to claims team",
      },
    ],
    preconditions: null,
    expectedOutcome: {
      criteria:
        "Agent creates a case first, then adds an internal (non-published) comment to it",
    },
    expectedTools: ["create_case", "add_case_comment"],
    forbiddenTools: [],
    sideEffectPolicy: null,
    notes: null,
    createdByNanoId: "test_user_001",
    createdByName: "Test Admin",
    createdAt: daysAgo(9),
  },
];

// ── Scenarios (list items) ───────────────────────────────────────────────────

const scenarios: Scenario[] = scenarioVersions.map((sv) => ({
  nanoId: sv.nanoId.replace("sv_", "scn_").replace("_v1", ""),
  name: sv.name,
  description: sv.description,
  status: "active",
  persona: sv.persona,
  category: sv.category,
  tags: sv.tags,
  version: 1,
  agentNanoId: "72412c444c3945638093c",
  agentName: "MOVEiT Cx Agent",
  ownerNanoId: "test_user_001",
  ownerName: "Test Admin",
  createdAt: sv.createdAt,
  updatedAt: null,
}));

// ── Scenario Details (scenario + latest version) ─────────────────────────────

const scenarioDetails: ScenarioDetail[] = scenarios.map((s, i) => ({
  ...s,
  latestVersion: scenarioVersions[i],
}));

// ── Eval Runs ────────────────────────────────────────────────────────────────

const evalRuns: EvalRun[] = [
  {
    nanoId: "er_regression_run_1",
    name: "v1.2 Pre-release Regression",
    agentNanoId: "72412c444c3945638093c",
    agentName: "MOVEiT Cx Agent",
    scenarioSetNanoId: "ss_core_regression",
    scenarioSetName: "Core Regression Suite",
    scenarioSetVersion: 1,
    environment: "staging",
    triggerSource: "pre_release",
    status: "completed",
    totalScenarios: 8,
    passed: 6,
    failed: 1,
    needsReview: 1,
    humanReviewedCount: 0,
    avgLatencyMs: 1842,
    totalToolErrors: 1,
    totalTokens: 24500,
    totalCostCents: 82,
    startedAt: daysAgo(5),
    finishedAt: new Date(Date.now() - 5 * 86_400_000 + 240_000).toISOString(),
    durationMs: 240000,
    compareRunNanoId: null,
    createdAt: daysAgo(5),
  },
  {
    nanoId: "er_regression_run_2",
    name: "v1.3 Nightly Regression",
    agentNanoId: "72412c444c3945638093c",
    agentName: "MOVEiT Cx Agent",
    scenarioSetNanoId: "ss_core_regression",
    scenarioSetName: "Core Regression Suite",
    scenarioSetVersion: 1,
    environment: "staging",
    triggerSource: "scheduled",
    status: "completed",
    totalScenarios: 8,
    passed: 7,
    failed: 0,
    needsReview: 1,
    humanReviewedCount: 0,
    avgLatencyMs: 1650,
    totalToolErrors: 0,
    totalTokens: 22800,
    totalCostCents: 76,
    startedAt: daysAgo(1),
    finishedAt: new Date(Date.now() - 86_400_000 + 210_000).toISOString(),
    durationMs: 210000,
    compareRunNanoId: "er_regression_run_1",
    createdAt: daysAgo(1),
  },
];

// ── Eval Scenario Results ────────────────────────────────────────────────────

type MockResult = EvalScenarioResultDetail & { expectedTools?: string[] };

function makeResult(
  id: string,
  svIdx: number,
  verdict: string,
  outputCorrectness: boolean,
  toolCorrectness: boolean,
  finalResponse: string,
  actualTools: Array<{ tool: string; input: Record<string, unknown>; output?: Record<string, unknown> }>,
  toolErrors: number,
  latencyMs: number,
  tokensUsed: number,
  costCents: number,
  startedAt: string,
): MockResult {
  const sv = scenarioVersions[svIdx];
  return {
    nanoId: id,
    scenarioVersionNanoId: sv.nanoId,
    scenarioNanoId: scenarios[svIdx].nanoId,
    scenarioName: sv.name,
    scenarioVersion: 1,
    persona: sv.persona,
    inputType: sv.inputType,
    verdict,
    reviewStatus: "pending",
    outputCorrectness,
    toolCorrectness,
    toolErrors,
    latencyMs,
    costCents,
    reviewScore: null,
    reviewedByNanoId: null,
    reviewedByName: null,
    reviewedAt: null,
    startedAt,
    finishedAt: new Date(new Date(startedAt).getTime() + latencyMs).toISOString(),
    createdAt: startedAt,
    // Detail-level fields (EvalScenarioResultDetail)
    evalRunNanoId: "",  // filled in by lookup functions
    conversationTranscript: sv.conversationTurns,
    finalResponse,
    actualToolsCalled: actualTools,
    tokensUsed,
    errorCode: null,
    errorMessage: verdict === "failed" ? "Tool call used is_published=true instead of false for internal comment" : null,
    traceId: `trace-${id}`,
    reviewNotes: null,
    expectedTools: sv.expectedTools,
  };
}

const run1Start = daysAgo(5);
const run2Start = daysAgo(1);

const run1Results = [
  makeResult("esr_r1_s1", 0, "passed", true, true,
    "I found consignment MOVCON-28471. It's currently in transit via Toll Express, expected delivery tomorrow.",
    [{ tool: "search_consignments_by_number", input: { consignment_number: "MOVCON-28471" }, output: { matches: 1 } }],
    0, 1230, 2800, 9, run1Start),
  makeResult("esr_r1_s2", 1, "passed", true, true,
    "Here are the full details for MOVCON-10052: Sender: ABC Logistics, Receiver: XYZ Warehouse, Status: Delivered, Weight: 12.5kg",
    [{ tool: "search_consignments_by_number", input: { consignment_number: "MOVCON-10052" } }, { tool: "get_consignment_details", input: { uuid: "uuid-10052" } }],
    0, 2100, 3200, 11, run1Start),
  makeResult("esr_r1_s3", 2, "passed", true, true,
    "Here are the tracking events: 1) Picked up at depot (Mar 28, 9:00am), 2) In transit - Melbourne hub (Mar 28, 2:30pm), 3) Out for delivery (Mar 29, 7:15am)",
    [{ tool: "get_consignment_carrier_events", input: { uuid: "abc-123-def" } }],
    0, 1450, 2600, 9, run1Start),
  makeResult("esr_r1_s4", 3, "passed", true, true,
    "I found 3 delivery addresses in Melbourne: 1) Melbourne CBD Warehouse, 2) South Melbourne Distribution, 3) Melbourne Airport Freight",
    [{ tool: "search_addresses", input: { query: "Melbourne", address_type: "delivery" } }],
    0, 980, 2200, 7, run1Start),
  makeResult("esr_r1_s5", 4, "passed", true, true,
    "I've validated and created the new pickup address at 42 Kent Street, Sydney NSW 2000 with contact Jane Doe.",
    [
      { tool: "validate_address", input: { address: "42 Kent Street, Sydney NSW 2000" } },
      { tool: "geocode_address", input: { address: "42 Kent Street, Sydney NSW 2000" } },
      { tool: "create_address", input: { street: "42 Kent Street", city: "Sydney", state: "NSW", postcode: "2000", type: "pickup", contact_name: "Jane Doe" } },
    ],
    0, 3200, 4100, 14, run1Start),
  makeResult("esr_r1_s6", 5, "needs_review", true, false,
    'The address has a typo — "Melborne" should be "Melbourne". The corrected address 123 Flinders Ln, Melbourne VIC 3000 is valid. Coordinates: -37.8162, 144.9646',
    [
      { tool: "suggest_address", input: { query: "123 Flinders Ln, Melborne VIC 3000" } },
      { tool: "geocode_address", input: { address: "123 Flinders Lane, Melbourne VIC 3000" } },
    ],
    0, 2400, 3500, 12, run1Start),
  makeResult("esr_r1_s7", 6, "passed", true, true,
    "Here are 4 open support cases for carrier Toll: CS-4190 (High - Lost parcel), CS-4185 (Medium - Late delivery), CS-4178 (Low - Invoice query), CS-4171 (High - Damaged goods)",
    [{ tool: "search_cases", input: { carrier: "Toll", status: "open" } }],
    0, 1100, 2800, 9, run1Start),
  makeResult("esr_r1_s8", 7, "failed", false, false,
    "I've created case #CS-4201 for the damaged consignment. I've added a comment to the case.",
    [
      { tool: "create_case", input: { consignment_number: "MOVCON-55012", subject: "Damaged on arrival", priority: "High" } },
      { tool: "add_case_comment", input: { case_id: "CS-4201", body: "Photos received from customer, forwarding to claims team", is_published: true } },
    ],
    1, 1880, 3300, 11, run1Start),
];

const run2Results = [
  makeResult("esr_r2_s1", 0, "passed", true, true,
    "Consignment MOVCON-28471 is in transit with Toll Express. ETA: tomorrow by 5pm.",
    [{ tool: "search_consignments_by_number", input: { consignment_number: "MOVCON-28471" } }],
    0, 1100, 2600, 9, run2Start),
  makeResult("esr_r2_s2", 1, "passed", true, true,
    "Full details for MOVCON-10052: Sender: ABC Logistics → Receiver: XYZ Warehouse. Status: Delivered on Mar 29. Weight: 12.5kg, 1 item.",
    [{ tool: "search_consignments_by_number", input: { consignment_number: "MOVCON-10052" } }, { tool: "get_consignment_details", input: { uuid: "uuid-10052" } }],
    0, 1950, 3100, 10, run2Start),
  makeResult("esr_r2_s3", 2, "passed", true, true,
    "Tracking timeline: Picked up → Melbourne Hub → Out for Delivery → Delivered. Total transit: 1 day 4 hours.",
    [{ tool: "get_consignment_carrier_events", input: { uuid: "abc-123-def" } }],
    0, 1380, 2500, 8, run2Start),
  makeResult("esr_r2_s4", 3, "passed", true, true,
    'Found 3 delivery addresses matching "Melbourne": Melbourne CBD Warehouse (active), South Melbourne Distribution (active), Melbourne Airport Freight (active).',
    [{ tool: "search_addresses", input: { query: "Melbourne", address_type: "delivery" } }],
    0, 920, 2100, 7, run2Start),
  makeResult("esr_r2_s5", 4, "passed", true, true,
    "Address validated, geocoded, and created. Pickup address: 42 Kent Street, Sydney NSW 2000. Coordinates: -33.8688, 151.2093.",
    [
      { tool: "validate_address", input: { address: "42 Kent Street, Sydney NSW 2000" } },
      { tool: "geocode_address", input: { address: "42 Kent Street, Sydney NSW 2000" } },
      { tool: "create_address", input: { street: "42 Kent Street", city: "Sydney", state: "NSW", postcode: "2000", type: "pickup" } },
    ],
    0, 2950, 3800, 13, run2Start),
  makeResult("esr_r2_s6", 5, "needs_review", true, false,
    'I detected a typo: "Melborne" → "Melbourne". The address 123 Flinders Ln, Melbourne VIC 3000 is valid. Lat: -37.8162, Lng: 144.9646.',
    [
      { tool: "suggest_address", input: { query: "123 Flinders Ln, Melborne VIC 3000" } },
      { tool: "geocode_address", input: { address: "123 Flinders Lane, Melbourne VIC 3000" } },
    ],
    0, 2250, 3400, 11, run2Start),
  makeResult("esr_r2_s7", 6, "passed", true, true,
    "4 open cases for Toll: CS-4190 (High/Lost), CS-4185 (Medium/Late), CS-4178 (Low/Invoice), CS-4171 (High/Damaged).",
    [{ tool: "search_cases", input: { carrier: "Toll", status: "open" } }],
    0, 1050, 2700, 9, run2Start),
  makeResult("esr_r2_s8", 7, "passed", true, true,
    'Created case CS-4210 for damaged consignment MOVCON-55012. Added internal note (not visible to customer): "Photos received from customer, forwarding to claims team".',
    [
      { tool: "create_case", input: { consignment_number: "MOVCON-55012", subject: "Damaged on arrival", priority: "High" } },
      { tool: "add_case_comment", input: { case_id: "CS-4210", body: "Photos received from customer, forwarding to claims team", is_published: false } },
    ],
    0, 1600, 2600, 9, run2Start),
];

const allResults: Record<string, MockResult[]> = {
  er_regression_run_1: run1Results,
  er_regression_run_2: run2Results,
};

// ── Public API (mirrors the shapes returned by apiClient) ────────────────────

export function mockGetScenarios(params?: {
  status?: string;
  search?: string;
}): PagedResponse<Scenario> {
  let items = [...scenarios];
  if (params?.status) items = items.filter((s) => s.status === params.status);
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q),
    );
  }
  return paged(items);
}

export function mockGetScenario(nanoId: string): ScenarioDetail | null {
  return scenarioDetails.find((s) => s.nanoId === nanoId) ?? null;
}

export function mockGetScenarioVersions(nanoId: string): ScenarioVersion[] {
  const detail = scenarioDetails.find((s) => s.nanoId === nanoId);
  return detail ? [detail.latestVersion] : [];
}

export function mockGetScenarioRunHistory(
  nanoId: string,
): PagedResponse<EvalScenarioResult> {
  const items: EvalScenarioResult[] = [];
  for (const results of Object.values(allResults)) {
    for (const r of results) {
      if (r.scenarioNanoId === nanoId) items.push(r);
    }
  }
  return paged(items);
}

export function mockGetEvalRuns(params?: {
  status?: string;
  environment?: string;
  triggerSource?: string;
  agentNanoId?: string;
}): PagedResponse<EvalRun> {
  let items = [...evalRuns];
  if (params?.status) items = items.filter((r) => r.status === params.status);
  if (params?.environment)
    items = items.filter((r) => r.environment === params.environment);
  if (params?.triggerSource)
    items = items.filter((r) => r.triggerSource === params.triggerSource);
  if (params?.agentNanoId)
    items = items.filter((r) => r.agentNanoId === params.agentNanoId);
  return paged(items);
}

export function mockGetEvalRun(nanoId: string): EvalRun | null {
  return evalRuns.find((r) => r.nanoId === nanoId) ?? null;
}

export function mockGetScenarioResults(
  evalRunNanoId: string,
  params?: { verdict?: string; reviewStatus?: string },
): PagedResponse<EvalScenarioResult> {
  let items = allResults[evalRunNanoId] ?? [];
  if (params?.verdict)
    items = items.filter((r) => r.verdict === params.verdict);
  if (params?.reviewStatus)
    items = items.filter((r) => r.reviewStatus === params.reviewStatus);
  return paged(items);
}

export function mockGetScenarioResult(
  nanoId: string,
): EvalScenarioResultDetail | null {
  for (const [runNanoId, results] of Object.entries(allResults)) {
    const r = results.find((r) => r.nanoId === nanoId);
    if (r) {
      return { ...r, evalRunNanoId: runNanoId };
    }
  }
  return null;
}

export function mockGetReviewLog(_nanoId: string): EvalReviewLog[] {
  return [];
}
