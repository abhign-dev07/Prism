import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { config } from '../config/index.js';
import { getMarketingRequests } from './dataRepository.js';
import { runPrismAgent } from '../agent/prismAgent.js';
import { optimizeBudget } from '../engines/optimizationEngine.js';
import { evaluateResult } from '../engines/evaluationEngine.js';

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Process all marketing requests, run agent -> optimization -> evaluation,
 * write log.txt, raw traces, and official output CSV.
 */
export async function runBatchPipeline({
  dataDir = config.dataDir,
  outputDir = config.outputDir,
  logsDir = config.logsDir,
  outputFilename = 'prism_output.csv',
} = {}) {
  ensureDir(outputDir);
  ensureDir(logsDir);

  const requests = getMarketingRequests({ dataDir });
  const results = [];
  const logLines = [`[${new Date().toISOString()}] PRISM Batch Pipeline started. Requests found: ${requests.length}`];

  for (const req of requests) {
    const requestId = req.request_id ?? req.requestId ?? req.id ?? 'unknown';
    try {
      const agentResult = await runPrismAgent(req, { dataDir });
      const optimizationResult = optimizeBudget({
        totalBudget: req.budget ?? agentResult.brief?.budget,
        adComparisons: agentResult.adComparisons,
        adsMetadata: agentResult.ads,
        brief: agentResult.brief || {},
        constraints: req.constraints || {},
      });
      const evaluationResult = evaluateResult({ agentResult, optimizationResult });

      const record = {
        request_id: requestId,
        client_id: agentResult.clientId || '',
        status: evaluationResult.overallPassed ? 'completed' : 'flagged',
        available_budget: optimizationResult.availableBudget,
        total_allocated: optimizationResult.totalAllocated,
        unallocated_budget: optimizationResult.unallocatedBudget,
        allocations_json: JSON.stringify(optimizationResult.allocations),
        evaluation_score: evaluationResult.score,
        insufficient_evidence: agentResult.insufficientEvidence,
        evidence_refs: agentResult.evidenceRefs.join(';'),
        explanation: optimizationResult.explanation,
      };

      results.push(record);
      logLines.push(
        `[${new Date().toISOString()}] Request ${requestId}: status=${record.status}, allocated=${record.total_allocated}/${record.available_budget}, evalScore=${record.evaluation_score}`
      );

      // Save raw trace
      const tracePath = path.join(logsDir, `trace_${String(requestId).replace(/[^a-zA-Z0-9_-]/g, '_')}.json`);
      fs.writeFileSync(
        tracePath,
        JSON.stringify({ request: req, agentResult, optimizationResult, evaluationResult }, null, 2),
        'utf8'
      );
    } catch (err) {
      logLines.push(`[${new Date().toISOString()}] ERROR Request ${requestId}: ${err.message}`);
      results.push({
        request_id: requestId,
        client_id: req.client_id ?? req.clientId ?? '',
        status: 'failed',
        available_budget: 0,
        total_allocated: 0,
        unallocated_budget: 0,
        allocations_json: '[]',
        evaluation_score: 0,
        insufficient_evidence: true,
        evidence_refs: '',
        explanation: `Failed: ${err.message}`,
      });
    }
  }

  const csvContent = Papa.unparse(results);
  const csvPath = path.join(outputDir, outputFilename);
  fs.writeFileSync(csvPath, csvContent, 'utf8');

  const logPath = path.join(logsDir, 'log.txt');
  fs.writeFileSync(logPath, logLines.join('\n') + '\n', 'utf8');

  return {
    processedCount: results.length,
    csvPath,
    logPath,
    results,
  };
}

