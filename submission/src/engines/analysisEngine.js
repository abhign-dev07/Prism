/**
 * Deterministic Campaign Analysis Engine.
 * All financial and performance metrics are computed in JavaScript with explicit
 * denominator checks and data-quality flags.
 */

function toNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function safeDivide(numerator, denominator) {
  if (numerator === null || denominator === null || denominator <= 0) return null;
  return numerator / denominator;
}

/**
 * Compute standard advertising & business-outcome metrics for a set of performance rows.
 */
export function calculateMetrics(rows = []) {
  let spend = 0;
  let impressions = 0;
  let clicks = 0;
  let conversions = 0;
  let revenue = 0;
  let outcomes = 0;
  let hasSpend = false;
  let hasImpressions = false;
  let hasClicks = false;
  let hasConversions = false;
  let hasRevenue = false;
  let hasOutcomes = false;

  const missingFields = new Set();

  for (const row of rows) {
    const s = toNumber(row.spend ?? row.cost ?? row.amount_spent);
    const imp = toNumber(row.impressions ?? row.impr);
    const clk = toNumber(row.clicks);
    const conv = toNumber(row.conversions ?? row.purchases ?? row.leads);
    const rev = toNumber(row.revenue ?? row.conversion_value ?? row.sales);
    const out = toNumber(row.business_outcomes ?? row.outcomes ?? row.qualified_leads ?? conv);

    if (s !== null) { spend += s; hasSpend = true; } else missingFields.add('spend');
    if (imp !== null) { impressions += imp; hasImpressions = true; } else missingFields.add('impressions');
    if (clk !== null) { clicks += clk; hasClicks = true; } else missingFields.add('clicks');
    if (conv !== null) { conversions += conv; hasConversions = true; }
    if (rev !== null) { revenue += rev; hasRevenue = true; }
    if (out !== null) { outcomes += out; hasOutcomes = true; }
  }

  return {
    recordCount: rows.length,
    totals: {
      spend: hasSpend ? Number(spend.toFixed(4)) : null,
      impressions: hasImpressions ? impressions : null,
      clicks: hasClicks ? clicks : null,
      conversions: hasConversions ? conversions : null,
      revenue: hasRevenue ? Number(revenue.toFixed(4)) : null,
      outcomes: hasOutcomes ? outcomes : null,
    },
    ratios: {
      ctr: safeDivide(hasClicks ? clicks : null, hasImpressions ? impressions : null),
      cpc: safeDivide(hasSpend ? spend : null, hasClicks ? clicks : null),
      cpm: hasImpressions && impressions > 0 && hasSpend ? (spend / impressions) * 1000 : null,
      cvr: safeDivide(hasConversions ? conversions : null, hasClicks ? clicks : null),
      cpa: safeDivide(hasSpend ? spend : null, hasConversions ? conversions : null),
      costPerOutcome: safeDivide(hasSpend ? spend : null, hasOutcomes ? outcomes : null),
      roas: safeDivide(hasRevenue ? revenue : null, hasSpend ? spend : null),
    },
    dataQuality: {
      hasData: rows.length > 0,
      missingFields: Array.from(missingFields),
      insufficientEvidence: rows.length === 0 || (!hasOutcomes && !hasRevenue && !hasConversions),
    },
  };
}

/**
 * Group performance rows by a dimension (e.g., ad_id, market, creative_id)
 * and compute metrics per group for fair comparison.
 */
export function compareByDimension(rows = [], dimensionKeys = ['ad_id', 'adId', 'ad']) {
  const groups = new Map();

  for (const row of rows) {
    const key = dimensionKeys.map((k) => row[k]).find((v) => v !== undefined && v !== null && v !== '') || 'unknown';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }

  const comparisons = [];
  for (const [key, groupRows] of groups.entries()) {
    comparisons.push({
      key,
      metrics: calculateMetrics(groupRows),
      evidenceRefs: groupRows.map((r) => `${r._sourceFile || 'unknown'}:${r._sourceRow || '?'}`).slice(0, 10),
    });
  }

  return comparisons;
}

/**
 * Interpret A/B test / experiment records deterministically.
 */
export function interpretExperiments(experiments = []) {
  return experiments.map((exp) => {
    const pValue = toNumber(exp.p_value ?? exp.pValue);
    const lift = toNumber(exp.lift ?? exp.relative_lift ?? exp.uplift);
    const sampleSize = toNumber(exp.sample_size ?? exp.sampleSize ?? exp.n);
    const significant = pValue !== null ? pValue < 0.05 : Boolean(exp.is_significant ?? exp.significant);

    let conclusion = 'inconclusive';
    if (significant && lift !== null) {
      conclusion = lift > 0 ? 'positive_significant' : lift < 0 ? 'negative_significant' : 'neutral_significant';
    } else if (sampleSize !== null && sampleSize < 100) {
      conclusion = 'insufficient_sample_size';
    }

    return {
      experimentId: exp.experiment_id ?? exp.experimentId ?? exp.id ?? 'unknown',
      status: exp.status ?? 'unknown',
      pValue,
      lift,
      sampleSize,
      significant,
      conclusion,
      sourceRef: `${exp._sourceFile || 'unknown'}:${exp._sourceRow || '?'}`,
    };
  });
}

