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
  EvalRun,
  EvalScenarioResult,
  EvalScenarioResultDetail,
  EvalReviewLog,
  PagedResponse,
} from "@/types/evals";
import {
  mockGetEvalRuns,
  mockGetEvalRun,
  mockGetScenarioResults,
  mockGetScenarioResult,
  mockGetReviewLog,
} from "@/lib/mock-data/evals";                                 // TEMPORARY

export async function getEvalRuns(params?: {
  agentNanoId?: string;
  environment?: string;
  triggerSource?: string;
  status?: string;
  page?: number;
  size?: number;
}): Promise<PagedResponse<EvalRun>> {
  // TEMPORARY: return mock data instead of API call
  return mockGetEvalRuns(params);
}

export async function getEvalRun(nanoId: string): Promise<EvalRun | null> {
  // TEMPORARY: return mock data instead of API call
  return mockGetEvalRun(nanoId);
}

export async function createEvalRun(input: {
  name?: string;
  agentNanoId: string;
  scenarioSetNanoId?: string;
  environment: string;
  triggerSource: string;
  compareRunNanoId?: string;
}): Promise<ActionResult<EvalRun>> {
  // TEMPORARY: create is not supported with mock data
  return { success: false, error: "Create not available — API not connected yet" };
}

export async function cancelEvalRun(nanoId: string): Promise<ActionResult<EvalRun>> {
  // TEMPORARY: cancel is not supported with mock data
  return { success: false, error: "Cancel not available — API not connected yet" };
}

export async function getScenarioResults(
  evalRunNanoId: string,
  params?: {
    verdict?: string;
    reviewStatus?: string;
    page?: number;
    size?: number;
  },
): Promise<PagedResponse<EvalScenarioResult>> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenarioResults(evalRunNanoId, params);
}

export async function getScenarioResult(nanoId: string): Promise<EvalScenarioResultDetail | null> {
  // TEMPORARY: return mock data instead of API call
  return mockGetScenarioResult(nanoId);
}

export async function submitReview(
  nanoId: string,
  input: {
    action: string;
    score?: number;
    notes?: string;
    reviewerUserNanoId: string;
  },
): Promise<ActionResult<EvalScenarioResultDetail>> {
  // TEMPORARY: review is not supported with mock data
  return { success: false, error: "Review not available — API not connected yet" };
}

export async function getReviewLog(nanoId: string): Promise<EvalReviewLog[]> {
  // TEMPORARY: return mock data instead of API call
  return mockGetReviewLog(nanoId);
}
