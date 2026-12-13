import { z } from 'zod';
import {
  getClientBriefs,
  getCampaignPerformance,
  getAdsAndMarkets,
  getCreatives,
  getExperiments,
} from '../services/dataRepository.js';
import { inspectCreativeAsset } from '../services/creativeService.js';
import {
  calculateMetrics,
  compareByDimension,
  interpretExperiments,
} from '../engines/analysisEngine.js';
import { optimizeBudget } from '../engines/optimizationEngine.js';

export const AGENT_TOOLS = {
  get_client_brief: {
    description: 'Retrieve client brief, primary objective, and secondary constraints.',
    schema: z.object({ clientId: z.string().nullable().optional(), dataDir: z.string().optional() }),
    execute: (args) => getClientBriefs(args),
  },
  get_campaign_performance: {
    description: 'Retrieve campaign performance rows for a client, campaign, ad, or market.',
    schema: z.object({
      clientId: z.string().nullable().optional(),
      campaignId: z.string().nullable().optional(),
      adId: z.string().nullable().optional(),
      market: z.string().nullable().optional(),
      dataDir: z.string().optional(),
    }),
    execute: (args) => getCampaignPerformance(args),
  },
  get_ads_and_markets: {
    description: 'Retrieve advertisement and market eligibility metadata.',
    schema: z.object({
      clientId: z.string().nullable().optional(),
      campaignId: z.string().nullable().optional(),
      dataDir: z.string().optional(),
    }),
    execute: (args) => getAdsAndMarkets(args),
  },
  get_creatives: {
    description: 'Retrieve creative metadata and matching image/video assets.',
    schema: z.object({
      creativeId: z.string().nullable().optional(),
      adId: z.string().nullable().optional(),
      campaignId: z.string().nullable().optional(),
      dataDir: z.string().optional(),
    }),
    execute: (args) => getCreatives(args),
  },
  inspect_creative_asset: {
    description: 'Inspect a creative media asset using vision provider if configured, else metadata-only.',
    schema: z.object({
      asset: z.object({
        fileName: z.string().optional(),
        filePath: z.string(),
        type: z.string().optional(),
      }),
    }),
    execute: ({ asset }) => inspectCreativeAsset(asset),
  },
  get_experiments: {
    description: 'Retrieve A/B test and experiment records.',
    schema: z.object({
      clientId: z.string().nullable().optional(),
      campaignId: z.string().nullable().optional(),
      experimentId: z.string().nullable().optional(),
      dataDir: z.string().optional(),
    }),
    execute: (args) => getExperiments(args),
  },
  analyze_performance: {
    description: 'Run deterministic metric calculations and dimension comparisons.',
    schema: z.object({
      rows: z.array(z.record(z.any())),
      dimensionKeys: z.array(z.string()).optional(),
    }),
    execute: ({ rows, dimensionKeys }) => ({
      overall: calculateMetrics(rows),
      byDimension: compareByDimension(rows, dimensionKeys),
    }),
  },
  interpret_experiments: {
    description: 'Interpret A/B test results deterministically.',
    schema: z.object({ experiments: z.array(z.record(z.any())) }),
    execute: ({ experiments }) => interpretExperiments(experiments),
  },
  optimize_budget: {
    description: 'Run deterministic budget optimization under client constraints.',
    schema: z.object({
      totalBudget: z.number().nonnegative().optional(),
      adComparisons: z.array(z.any()),
      adsMetadata: z.array(z.any()).optional(),
      brief: z.record(z.any()).optional(),
      constraints: z.record(z.any()).optional(),
    }),
    execute: (args) => optimizeBudget(args),
  },
};

export function executeTool(name, args = {}) {
  const tool = AGENT_TOOLS[name];
  if (!tool) {
    throw new Error(`Unknown agent tool: ${name}`);
  }
  const validated = tool.schema ? tool.schema.parse(args) : args;
  return tool.execute(validated);
}
