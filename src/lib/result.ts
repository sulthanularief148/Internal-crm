/** What every change on screen answers with. */
export type Result =
  | { ok: true; message?: string; id?: string; data?: string; at: number }
  | { ok: false; message: string; fields?: Record<string, string>; at: number };
