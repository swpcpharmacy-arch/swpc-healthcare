import { HomeVisitDrpInput, InhomesssAssessmentInput } from './types';

export interface OfflineVisitDraft {
  draftId: string;
  savedAt: string;
  assessment: InhomesssAssessmentInput;
  drps: HomeVisitDrpInput[];
}

const STORAGE_KEY = 'swpc_inhomesss_offline_drafts_v1';

/**
 * Loads all pending offline field-visit drafts from localStorage.
 */
export function getOfflineDrafts(): OfflineVisitDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves or updates a field-visit draft locally when offline or before submission.
 */
export function saveOfflineDraft(draft: OfflineVisitDraft): void {
  if (typeof window === 'undefined') return;
  try {
    const drafts = getOfflineDrafts();
    const index = drafts.findIndex((d) => d.draftId === draft.draftId);
    if (index >= 0) {
      drafts[index] = draft;
    } else {
      drafts.unshift(draft);
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Immediately purges a single offline draft after successful server sync (PDPA guardrail).
 */
export function purgeOfflineDraft(draftId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const drafts = getOfflineDrafts().filter((d) => d.draftId !== draftId);
    if (drafts.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    }
  } catch {
    // Ignore
  }
}

/**
 * Immediately purges all offline drafts.
 */
export function purgeAllOfflineDrafts(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
