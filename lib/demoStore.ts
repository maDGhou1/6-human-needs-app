/**
 * In-memory store for local preview — no database required.
 * Data resets when the dev server restarts.
 */

export interface SubmissionRecord {
  id: string;
  created_at: string;
  name: string | null;
  answers: Record<string, number> | null;
  scores: Record<string, number> | null;
  completed: boolean;
  shuffle_order: number[] | null;
  lang: 'en' | 'bg' | null;
}

// Use globalThis so the Map survives across Next.js hot-module reloads and
// is shared between server components and API route handlers in dev mode.
declare global {
  // eslint-disable-next-line no-var
  var __demoStore: Map<string, SubmissionRecord> | undefined;
}

const store: Map<string, SubmissionRecord> =
  globalThis.__demoStore ?? (globalThis.__demoStore = new Map());

export const demoStore = {
  insert(record: Omit<SubmissionRecord, 'created_at'>) {
    store.set(record.id, { ...record, created_at: new Date().toISOString() });
  },

  getById(id: string): SubmissionRecord | null {
    return store.get(id) ?? null;
  },

  update(id: string, data: Partial<SubmissionRecord>) {
    const existing = store.get(id);
    if (!existing) return false;
    store.set(id, { ...existing, ...data });
    return true;
  },

  getAll(): SubmissionRecord[] {
    return Array.from(store.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  },
};
