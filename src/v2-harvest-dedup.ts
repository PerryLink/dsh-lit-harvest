export interface HarvestRecord {
  id: string;
  doi?: string;
  arxivId?: string;
  title: string;
}

/**
 * Deduplicates harvested literature across DOI / arXiv / normalized title for REP v1 ingestion.
 */
export function deduplicateHarvestBatch(records: readonly HarvestRecord[]): {
  unique: HarvestRecord[];
  duplicateIds: string[];
} {
  const seen = new Set<string>();
  const unique: HarvestRecord[] = [];
  const duplicateIds: string[] = [];

  for (const r of records) {
    const keys = [
      r.doi ? `doi:${r.doi.toLowerCase().trim()}` : '',
      r.arxivId ? `arxiv:${r.arxivId.toLowerCase().trim()}` : '',
      `title:${r.title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '')}`,
    ].filter(Boolean);

    if (keys.some((k) => seen.has(k))) {
      duplicateIds.push(r.id);
      continue;
    }
    for (const k of keys) seen.add(k);
    unique.push(r);
  }
  return { unique, duplicateIds };
}

export const DEFAULT_OPENALEX_DAILY_BUDGET_USD = 0.1;

export interface OpenAlexQuotaState {
  apiKey?: string;
  statusCode?: number;
  retryAfterSeconds?: number;
  rateLimitResetEpochSec?: number;
  nowEpochSec?: number;
  dailySpentUsd?: number;
  dailyBudgetUsd?: number;
}

export interface OpenAlexQuotaDecision {
  allowed: boolean;
  waitMs: number;
  requiresApiKey: boolean;
  reason?: string;
}

/**
 * Evaluates OpenAlex 2026 API Key & 429 rate-limit / daily budget guard before issuing a request.
 */
export function evaluateOpenAlexBudgetGuard(state: OpenAlexQuotaState): OpenAlexQuotaDecision {
  if (!state.apiKey || state.apiKey.trim().length === 0) {
    return {
      allowed: false,
      waitMs: 0,
      requiresApiKey: true,
      reason: 'Missing OPENALEX_API_KEY: configure an explicit API key to avoid anonymous 429 rate limits.',
    };
  }

  const budget = state.dailyBudgetUsd ?? DEFAULT_OPENALEX_DAILY_BUDGET_USD;
  const spent = state.dailySpentUsd ?? 0;
  if (Number.isFinite(spent) && Number.isFinite(budget) && spent >= budget) {
    return {
      allowed: false,
      waitMs: 0,
      requiresApiKey: false,
      reason: `OpenAlex daily budget reached (${spent.toFixed(4)} >= ${budget.toFixed(4)} USD).`,
    };
  }

  if (state.statusCode === 429) {
    const nowSec = state.nowEpochSec ?? Math.floor(Date.now() / 1000);
    let waitSec = 5;
    if (typeof state.retryAfterSeconds === 'number' && Number.isFinite(state.retryAfterSeconds) && state.retryAfterSeconds > 0) {
      waitSec = state.retryAfterSeconds;
    } else if (
      typeof state.rateLimitResetEpochSec === 'number'
      && Number.isFinite(state.rateLimitResetEpochSec)
      && state.rateLimitResetEpochSec > nowSec
    ) {
      waitSec = state.rateLimitResetEpochSec - nowSec;
    }
    const waitMs = Math.min(300_000, Math.max(1000, Math.ceil(waitSec * 1000)));
    return {
      allowed: false,
      waitMs,
      requiresApiKey: false,
      reason: `OpenAlex HTTP 429 rate-limited; back off for ${waitMs}ms before retrying.`,
    };
  }

  return { allowed: true, waitMs: 0, requiresApiKey: false };
}
