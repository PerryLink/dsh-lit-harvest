/**
 * Bounded HTTP client: per-host throttling under concurrency. No network.
 * @module dsh-lit-harvest/test/http.spec
 */

import { describe, expect, it } from 'vitest'
import { createHttpClient } from '../src/http.ts'

describe('http throttle', () => {
  it('serializes concurrent requests to the same host', async () => {
    const starts: number[] = []
    const client = createHttpClient({
      timeoutMs: 1_000,
      minIntervalMs: 40,
      retries: 0,
      userAgent: 'test-agent',
      fetchImpl: async () => {
        starts.push(Date.now())
        return new Response('{}', { status: 200 })
      },
    })
    await Promise.all([
      client.get('https://api.openalex.org/works?search=a'),
      client.get('https://api.openalex.org/works?search=b'),
    ])
    expect(starts).toHaveLength(2)
    expect(starts[1]! - starts[0]!).toBeGreaterThanOrEqual(30)
  })
})
