import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { config } from '../config/index.js';
import {
  loadDataset,
  getMarketingRequests,
  getClientBriefs,
  getCampaignPerformance,
  getAdsAndMarkets,
  getCreatives,
  getExperiments,
} from '../services/dataRepository.js';
import { calculateMetrics, compareByDimension, interpretExperiments } from '../engines/analysisEngine.js';
import { optimizeBudget } from '../engines/optimizationEngine.js';
import { evaluateResult } from '../engines/evaluationEngine.js';
import { runPrismAgent } from '../agent/prismAgent.js';
import { runBatchPipeline } from '../services/batchService.js';

export const apiRouter = express.Router();

// Health check
apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PRISM Backend',
    llmProvider: config.llm.provider,
    timestamp: new Date().toISOString(),
  });
});

// Dashboard metrics
apiRouter.get('/dashboard', (_req, res) => {
  const ds = loadDataset();
  const overall = calculateMetrics(ds.performance);
  const byCampaign = compareByDimension(ds.performance, ['campaign_id', 'campaignId', 'campaign']);
  res.json({
    overall,
    campaignCount: byCampaign.length,
    requestCount: ds.requests.length,
    experimentCount: ds.experiments.length,
    creativeCount: ds.creatives.length,
    mediaAssetCount: ds.mediaAssets.length,
    parseErrors: ds.parseErrors,
  });
});

// Campaigns listing & details
apiRouter.get('/campaigns', (req, res) => {
  const { clientId } = req.query;
  const rows = getCampaignPerformance({ clientId });
  const campaigns = compareByDimension(rows, ['campaign_id', 'campaignId', 'campaign']);
  res.json({ campaigns });
});

apiRouter.get('/campaigns/:id', (req, res) => {
  const campaignId = req.params.id;
  const rows = getCampaignPerformance({ campaignId });
  const { ads, markets } = getAdsAndMarkets({ campaignId });
  const creatives = getCreatives({ campaignId });
  const experiments = interpretExperiments(getExperiments({ campaignId }));
  res.json({
    campaignId,
    metrics: calculateMetrics(rows),
    adComparisons: compareByDimension(rows, ['ad_id', 'adId', 'ad']),
    marketComparisons: compareByDimension(rows, ['market', 'market_id', 'region', 'country']),
    ads,
    markets,
    creatives,
    experiments,
  });
});

// Creatives
apiRouter.get('/creatives', (req, res) => {
  const { campaignId, adId } = req.query;
  res.json(getCreatives({ campaignId, adId }));
});

// Experiments
apiRouter.get('/experiments', (req, res) => {
  const { clientId, campaignId } = req.query;
  const experiments = getExperiments({ clientId, campaignId });
  res.json({ experiments: interpretExperiments(experiments) });
});

// AI Advisor
const advisorSchema = z.object({
  request_id: z.string().optional(),
  client_id: z.string().optional(),
  campaign_id: z.string().optional(),
  question: z.string().optional(),
  budget: z.number().nonnegative().optional(),
});

apiRouter.post('/advisor', async (req, res, next) => {
  try {
    const parsed = advisorSchema.parse(req.body);
    const agentResult = await runPrismAgent(parsed);
    res.json(agentResult);
  } catch (err) {
    next(err);
  }
});

// Budget optimization
apiRouter.post('/optimize', (req, res, next) => {
  try {
    const { totalBudget, adComparisons, adsMetadata, brief, constraints } = req.body;
    const result = optimizeBudget({ totalBudget, adComparisons, adsMetadata, brief, constraints });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Independent evaluation
apiRouter.post('/evaluate', (req, res, next) => {
  try {
    const { agentResult, optimizationResult } = req.body;
    res.json(evaluateResult({ agentResult, optimizationResult }));
  } catch (err) {
    next(err);
  }
});

// Requests & batch processing
apiRouter.get('/requests', (_req, res) => {
  res.json({ requests: getMarketingRequests(), briefs: getClientBriefs() });
});

apiRouter.post('/batch/run', async (_req, res, next) => {
  try {
    const summary = await runBatchPipeline();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

// Output CSV download
apiRouter.get('/output/csv', (_req, res) => {
  const csvPath = path.join(config.outputDir, 'prism_output.csv');
  if (!fs.existsSync(csvPath)) {
    return res.status(404).json({ error: 'Output CSV not generated yet. Run batch pipeline first.' });
  }
  return res.download(csvPath, 'prism_output.csv');
});

