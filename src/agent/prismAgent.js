import { executeTool } from './tools.js';
import { callLLM } from './llmProvider.js';

/**
 * PRISM AI Agent: investigates a marketing request using backend tools,
 * builds an evidence pack, runs deterministic analysis, and produces
 * structured recommendations + execution trace.
 */
export async function runPrismAgent(request, options = {}) {
  const trace = {
    requestId: request.request_id ?? request.requestId ?? request.id ?? 'unknown',
    startedAt: new Date().toISOString(),
    steps: [],
    evidenceRefs: [],
    errors: [],
  };

  const clientId = request.client_id ?? request.clientId ?? request.client ?? null;
  const campaignId = request.campaign_id ?? request.campaignId ?? null;

  const recordStep = (tool, args, resultSummary) => {
    trace.steps.push({
      timestamp: new Date().toISOString(),
      tool,
      args,
      resultSummary,
    });
  };

  // 1. Retrieve client brief
  const briefs = executeTool('get_client_brief', { clientId, ...options });
  recordStep('get_client_brief', { clientId }, { count: briefs.length });
  briefs.forEach((b) => trace.evidenceRefs.push(`${b._sourceFile}:${b._sourceRow}`));

  // 2. Retrieve campaign performance
  const performance = executeTool('get_campaign_performance', { clientId, campaignId, ...options });
  recordStep('get_campaign_performance', { clientId, campaignId }, { count: performance.length });
  performance.slice(0, 25).forEach((p) => trace.evidenceRefs.push(`${p._sourceFile}:${p._sourceRow}`));

  // 3. Retrieve ads and markets
  const { ads, markets } = executeTool('get_ads_and_markets', { clientId, campaignId, ...options });
  recordStep('get_ads_and_markets', { clientId, campaignId }, { ads: ads.length, markets: markets.length });

  // 4. Retrieve creatives
  const creatives = executeTool('get_creatives', { campaignId, ...options });
  recordStep('get_creatives', { campaignId }, { creatives: creatives.creatives.length, media: creatives.mediaAssets.length });

  // 5. Retrieve and interpret experiments
  const experiments = executeTool('get_experiments', { clientId, campaignId, ...options });
  const experimentInsights = executeTool('interpret_experiments', { experiments });
  recordStep('get_experiments', { clientId, campaignId }, { count: experiments.length });

  // 6. Deterministic analysis
  const adAnalysis = executeTool('analyze_performance', {
    rows: performance,
    dimensionKeys: ['ad_id', 'adId', 'ad'],
  });
  const marketAnalysis = executeTool('analyze_performance', {
    rows: performance,
    dimensionKeys: ['market', 'market_id', 'region', 'country'],
  });
  recordStep('analyze_performance', { rows: performance.length }, {
    adsAnalyzed: adAnalysis.byDimension.length,
    marketsAnalyzed: marketAnalysis.byDimension.length,
  });

  // 7. LLM synthesis (uses configured provider or mock)
  let llmResponse = null;
  try {
    llmResponse = await callLLM({
      messages: [
        {
          role: 'system',
          content:
            'You are PRISM, a marketing intelligence agent. Summarize findings strictly from the provided deterministic evidence. State uncertainty if evidence is insufficient.',
        },
        {
          role: 'user',
          content: JSON.stringify({
            request,
            brief: briefs[0] || null,
            overallMetrics: adAnalysis.overall,
            adComparisons: adAnalysis.byDimension,
            marketComparisons: marketAnalysis.byDimension,
            experiments: experimentInsights,
          }),
        },
      ],
    });
    recordStep('llm_synthesis', { provider: llmResponse.provider, model: llmResponse.model }, { ok: true });
  } catch (err) {
    trace.errors.push(`LLM synthesis failed: ${err.message}`);
    recordStep('llm_synthesis', {}, { ok: false, error: err.message });
  }

  trace.completedAt = new Date().toISOString();

  return {
    requestId: trace.requestId,
    clientId,
    brief: briefs[0] || null,
    ads,
    markets,
    creatives: creatives.creatives,
    mediaAssets: creatives.mediaAssets,
    overallMetrics: adAnalysis.overall,
    adComparisons: adAnalysis.byDimension,
    marketComparisons: marketAnalysis.byDimension,
    experiments: experimentInsights,
    llmSummary: llmResponse?.content || null,
    insufficientEvidence: adAnalysis.overall.dataQuality.insufficientEvidence,
    evidenceRefs: Array.from(new Set(trace.evidenceRefs)),
    trace,
  };
}

