import { describe, it, expect } from 'vitest';
import { executeTool } from '../src/agent/tools.js';
import { inspectCreativeAsset } from '../src/services/creativeService.js';
import { evaluateResult } from '../src/engines/evaluationEngine.js';

describe('PRISM Stage 4 Intelligence Upgrades (Synthetic Fixtures)', () => {
  it('validates tool arguments with Zod and rejects invalid inputs', () => {
    expect(() => executeTool('unknown_tool', {})).toThrow('Unknown agent tool');
    expect(() => executeTool('optimize_budget', { totalBudget: -100, adComparisons: [] })).toThrow();
  });

  it('honestly reports metadata-only when vision provider is unavailable', async () => {
    const res = await inspectCreativeAsset({
      fileName: 'banner.png',
      filePath: '/nonexistent/banner.png',
      type: 'image',
    });
    expect(res.inspected).toBe(false);
    expect(res.mode).toBe('metadata_only');
    expect(res.reason).toContain('visual inspection not performed');
  });

  it('rejects invalid recommendations in independent evaluator', () => {
    const res = evaluateResult({
      agentResult: { requestId: 'syn_req_1', evidenceRefs: [], insufficientEvidence: false },
      optimizationResult: {
        availableBudget: 500,
        totalAllocated: 700, // overspend!
        unallocatedBudget: 0,
        objective: 'roas',
        allocations: [{ adId: 'ad_x', allocatedBudget: 700, evidenceRefs: [] }],
      },
    });
    expect(res.overallPassed).toBe(false);
    expect(res.status).toBe('rejected');
  });
});

