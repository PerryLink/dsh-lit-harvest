import { describe, expect, it } from 'vitest';
import {
  deduplicateHarvestBatch,
  evaluateOpenAlexBudgetGuard,
} from '../src/v2-harvest-dedup.js';

describe('dsh-lit-harvest v2 cross-source deduplication & OpenAlex guard', () => {
  it('deduplicates by DOI, arXiv ID, and normalized title', () => {
    const res = deduplicateHarvestBatch([
      { id: '1', doi: '10.1000/x', title: 'Paper A' },
      { id: '2', doi: '10.1000/X', title: 'Paper A duplicate' },
      { id: '3', title: 'paper a!' },
    ]);
    expect(res.unique.map((r) => r.id)).toEqual(['1']);
    expect(res.duplicateIds).toEqual(['2', '3']);
  });

  it('blocks anonymous calls, enforces daily budget, and computes 429 backoff', () => {
    expect(evaluateOpenAlexBudgetGuard({}).requiresApiKey).toBe(true);
    expect(
      evaluateOpenAlexBudgetGuard({ apiKey: 'test-key', dailySpentUsd: 0.1, dailyBudgetUsd: 0.1 }).allowed,
    ).toBe(false);
    const rateLimited = evaluateOpenAlexBudgetGuard({
      apiKey: 'test-key',
      statusCode: 429,
      rateLimitResetEpochSec: 1_700_000_020,
      nowEpochSec: 1_700_000_000,
    });
    expect(rateLimited.allowed).toBe(false);
    expect(rateLimited.waitMs).toBe(20_000);
    expect(evaluateOpenAlexBudgetGuard({ apiKey: 'test-key', statusCode: 200 }).allowed).toBe(true);
  });
});
