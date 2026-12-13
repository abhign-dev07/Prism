import {
  getClientBriefs,
  getCampaignPerformance,
  getAdsAndMarkets,
  getCreatives,
  getExperiments,
} from '../services/dataRepository.js';
import {
  calculateMetrics,
  compareByDimension,
  interpretExperiments,
} from '../engines/analysisEngine.js';

export const AGENT_TOOLS = {
  get_client_brief: {
    description: 'Retrieve client brief, primary objective, and secondary constraints.',
    execute: (args) => getClientBriefs(args),
  },
  get_campaign_performance: {
    description: 'Retrieve campaign performance rows for a client, campaign, ad, or market.',
    execute: (args) => getCampaignPerformance(args),
  },
  get_ads_and_markets: {
    description: 'Retrieve advertisement and market eligibility metadata.',
    execute: (args) => getAdsAndMarkets(args),
  },
  get_creatives: {
    description: 'Retrieve creative metadata and matching image/video assets.',
    execute: (args) => getCreatives(args),
  },
  get_experiments: {
    description: 'Retrieve A/B test and experiment records.',
    execute: (args) => getExperiments(args),
  },
  analyze_performance: {
    description: 'Run deterministic metric calculations and dimension comparisons.',
    execute: ({ rows, dimensionKeys }) => ({
      overall: calculateMetrics(rows),
      byDimension: compareByDimension(rows, dimensionKeys),
    }),
  },
  interpret_experiments: {
    description: 'Interpret A/B test results deterministically.',
    execute: ({ experiments }) => interpretExperiments(experiments),
  },
};

export function executeTool(name, args = {}) {
  const tool = AGENT_TOOLS[name];
  if (!tool) {
    throw new Error(`Unknown agent tool: ${name}`);
  }
  return tool.execute(args);
}

