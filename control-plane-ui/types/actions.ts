export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type ActionResultWithValidation<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
