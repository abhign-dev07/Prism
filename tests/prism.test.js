import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import request from 'supertest';
import { calculateMetrics, compareByDimension, interpretExperiments } from '../src/engines/analysisEngine.js';
import { optimizeBudget } from '../src/engines/optimizationEngine.js';
import { evaluateResult } from '../src/engines/evaluationEngine.js';
import { runBatchPipeline } from '../src/services/batchService.js';
import { clearDatasetCache } from '../src/services/dataRepository.js';
import { createApp } from '../src/app.js';

describe('PRISM Core Engines', () => {
  it('calculates metrics deterministically and handles zero denominators', () => {
    const metrics = calculateMetrics([
      { spend: 100, impressions: 1000, clicks: 50, conversions: 5, revenue: 300 },
      { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 },
    ]);
    expect(metrics.totals.spend).toBe(100);
    expect(metrics.ratios.ctr).toBeCloseTo(0.05);
    expect(metrics.ratios.cpc).toBeCloseTo(2);
    expect(metrics.ratios.cpa).toBeCloseTo(20);
    expect(metrics.ratios.roas).toBeCloseTo(3);
    expect(metrics.dataQuality.insufficientEvidence).toBe(false);

    const empty = calculateMetrics([]);
    expect(empty.ratios.ctr).toBeNull();
    expect(empty.dataQuality.insufficientEvidence).toBe(true);
  });

  it('enforces budget limits, secondary constraints, and unallocated budget', () => {
    const adComparisons = [
      {
        key: 'ad_1',
        metrics: calculateMetrics([{ spend: 100, impressions: 1000, clicks: 50, conversions: 10, revenue: 500 }]),
        evidenceRefs: ['perf.csv:2'],
      },
      {
        key: 'ad_2',
        metrics: calculateMetrics([{ spend: 100, impressions: 1000, clicks: 10, conversions: 1, revenue: 50 }]),
        evidenceRefs: ['perf.csv:3'],
      },
    ];

    const result = optimizeBudget({
      totalBudget: 1000,
      adComparisons,
      adsMetadata: [{ ad_id: 'ad_1', max_spend: 400, eligible: true }],
      brief: { primary_objective: 'roas' },
      constraints: { min_roas: 2.0 },
    });

    expect(result.allocations).toHaveLength(1);
    expect(result.allocations[0].adId).toBe('ad_1');
    expect(result.allocations[0].allocatedBudget).toBe(400);
    expect(result.unallocatedBudget).toBe(600);
    expect(result.rejected.some((r) => r.adId === 'ad_2')).toBe(true);
  });

  it('evaluates results independently', () => {
    const evaluation = evaluateResult({
      agentResult: { requestId: 'req_1', evidenceRefs: ['perf.csv:2'], insufficientEvidence: false },
      optimizationResult: {
        availableBudget: 1000,
        totalAllocated: 400,
        unallocatedBudget: 600,
        objective: 'roas',
        allocations: [{ adId: 'ad_1', allocatedBudget: 400, evidenceRefs: ['perf.csv:2'] }],
      },
    });
    expect(evaluation.overallPassed).toBe(true);
    expect(evaluation.score).toBe(1);
  });

  it('interprets experiments deterministically', () => {
    const res = interpretExperiments([{ experiment_id: 'exp_1', p_value: 0.01, lift: 0.15, sample_size: 500 }]);
    expect(res[0].significant).toBe(true);
    expect(res[0].conclusion).toBe('positive_significant');
  });
});

describe('PRISM Batch Pipeline & Express API', () => {
  let tmpDir;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-test-'));
    const dataDir = path.join(tmpDir, 'data');
    fs.mkdirSync(dataDir);

    fs.writeFileSync(
      path.join(dataDir, 'requests.csv'),
      'request_id,client_id,budget\nreq_1,client_a,500\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(dataDir, 'client_briefs.csv'),
      'client_id,primary_objective,budget\nclient_a,roas,500\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(dataDir, 'campaign_performance.csv'),
      'client_id,campaign_id,ad_id,market,spend,impressions,clicks,conversions,revenue\nclient_a,camp_1,ad_1,US,100,2000,100,10,400\n',
      'utf8'
    );
  });

  afterAll(() => {
    clearDatasetCache();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('runs batch pipeline and generates CSV and log.txt', async () => {
    const summary = await runBatchPipeline({
      dataDir: path.join(tmpDir, 'data'),
      outputDir: path.join(tmpDir, 'output'),
      logsDir: path.join(tmpDir, 'logs'),
    });

    expect(summary.processedCount).toBe(1);
    expect(fs.existsSync(summary.csvPath)).toBe(true);
    expect(fs.existsSync(summary.logPath)).toBe(true);
  });

  it('serves Express API health and dashboard endpoints', async () => {
    const app = createApp();
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const dashboard = await request(app).get('/api/dashboard');
    expect(dashboard.status).toBe(200);
    expect(dashboard.body).toHaveProperty('overall');
  });
});

