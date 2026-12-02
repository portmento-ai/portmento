"use server";

/**
 * ⚠️  TEMPORARY: Using mock data until the API is wired up.
 *     Replace mock imports with apiClient calls when ready.
 *     See lib/mock-data/evals.ts for the hardcoded demo data.
 */

import { revalidatePath } from "next/cache";
// import { apiClient } from "@/lib/api-client";               // TEMPORARY: commented out
// import { getCurrentTenantNanoId } from "@/lib/auth";         // TEMPORARY: commented out
import type { ActionResult } from "@/types/actions";
import type {
  Scenario,
  ScenarioDetail,
  ScenarioVersion,
  EvalScenarioResult,
  PagedResponse,
} from "@/types/evals";
import {
  mockGetScenarios,
  mockGetScenario,
  mockGetScenarioVersions,
  mockGetScenarioRunHistory,
} from "@/lib/mock-data/evals";                                 // TEMPORARY

export async function getScenarios(params?: {
  status?: string;
  agentNanoId?: string;
  search?: string;
  page?: number;
  size?: number;
}): Promise<PagedResponse<Scenario>> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenarios(params);
}

export async function getScenario(nanoId: string): Promise<ScenarioDetail | null> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenario(nanoId);
}

export async function getScenarioVersions(nanoId: string): Promise<ScenarioVersion[]> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenarioVersions(nanoId);
}

export async function getScenarioRunHistory(
  nanoId: string,
  params?: { page?: number; size?: number },
): Promise<PagedResponse<EvalScenarioResult>> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenarioRunHistory(nanoId);
}

export async function createScenario(input: {
  agentNanoId: string;
  name: string;
  description?: string;
  persona?: string;
  category?: string;
  tags?: string[];
  inputType: string;
  conversationTurns: unknown;
  preconditions?: unknown;
  expectedOutcome?: unknown;
  expectedTools?: string[];
  forbiddenTools?: string[];
  sideEffectPolicy?: string;
  notes?: string;
}): Promise<ActionResult<ScenarioDetail>> {
  // TEMPORARY: create is not supported with mock data
  return { success: false, error: "Create not available — API not connected yet" };
}

export async function updateScenario(
  nanoId: string,
  input: {
    name: string;
    description?: string;
    persona?: string;
    category?: string;
    tags?: string[];
    inputType: string;
    conversationTurns: unknown;
    preconditions?: unknown;
    expectedOutcome?: unknown;
    expectedTools?: string[];
    forbiddenTools?: string[];
    sideEffectPolicy?: string;
    notes?: string;
  },
): Promise<ActionResult<ScenarioDetail>> {
  // TEMPORARY: update is not supported with mock data
  return { success: false, error: "Update not available — API not connected yet" };
}

export async function archiveScenario(nanoId: string): Promise<ActionResult<void>> {
  // TEMPORARY: archive is not supported with mock data
  return { success: false, error: "Archive not available — API not connected yet" };
}

export async function duplicateScenario(nanoId: string): Promise<ActionResult<ScenarioDetail>> {
  // TEMPORARY: duplicate is not supported with mock data
  return { success: false, error: "Duplicate not available — API not connected yet" };
}
