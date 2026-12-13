/**
 * Deterministic Budget Optimization Engine.
 * Enforces available budget, ad/market eligibility, per-ad limits,
 * primary objective scoring, and secondary metric guardrails.
 */

function toNum(v, fallback = null) {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function isEligible(adMeta, brief) {
  if (!adMeta) return true;
  if (adMeta.eligible === false || String(adMeta.eligible).toLowerCase() === 'false') return false;
  if (adMeta.status && String(adMeta.status).toLowerCase() === 'paused') return false;

  const allowedMarkets = brief?.eligible_markets || brief?.allowed_markets;
  if (Array.isArray(allowedMarkets) && adMeta.market && !allowedMarkets.includes(adMeta.market)) {
    return false;
  }
  return true;
}

function passesSecondaryConstraints(metrics, constraints = {}) {
  const { ratios } = metrics;
  const maxCpa = toNum(constraints.max_cpa ?? constraints.maxCpa);
  const minRoas = toNum(constraints.min_roas ?? constraints.minRoas);
  const minCtr = toNum(constraints.min_ctr ?? constraints.minCtr);

  if (maxCpa !== null && (ratios.cpa === null || ratios.cpa > maxCpa)) {
    return { ok: false, reason: `CPA (${ratios.cpa}) exceeds max_cpa (${maxCpa})` };
  }
  if (minRoas !== null && (ratios.roas === null || ratios.roas < minRoas)) {
    return { ok: false, reason: `ROAS (${ratios.roas}) below min_roas (${minRoas})` };
  }
  if (minCtr !== null && (ratios.ctr === null || ratios.ctr < minCtr)) {
    return { ok: false, reason: `CTR (${ratios.ctr}) below min_ctr (${minCtr})` };
  }
  return { ok: true, reason: null };
}

function scoreCandidate(metrics, objective = 'roas') {
  const obj = String(objective).toLowerCase();
  const { ratios, totals } = metrics;

  if (obj.includes('roas')) return ratios.roas ?? -1;
  if (obj.includes('cpa')) return ratios.cpa !== null && ratios.cpa > 0 ? 1 / ratios.cpa : -1;
  if (obj.includes('outcome') || obj.includes('cost_per_outcome')) {
    return ratios.costPerOutcome !== null && ratios.costPerOutcome > 0 ? 1 / ratios.costPerOutcome : (totals.outcomes ?? -1);
  }
  if (obj.includes('revenue')) return totals.revenue ?? -1;
  return ratios.roas ?? ratios.cvr ?? -1;
}

/**
 * Allocate budget deterministically across eligible, evidence-backed ads.
 */
export function optimizeBudget({
  totalBudget,
  adComparisons = [],
  adsMetadata = [],
  brief = {},
  constraints = {},
}) {
  const availableBudget = toNum(totalBudget ?? brief?.budget ?? brief?.available_budget, 0);
  const objective = brief?.primary_objective ?? brief?.objective ?? 'roas';

  const adMetaMap = new Map();
  for (const ad of adsMetadata) {
    const id = ad.ad_id ?? ad.adId ?? ad.id;
    if (id) adMetaMap.set(String(id), ad);
  }

  const candidates = [];
  const rejected = [];

  for (const comp of adComparisons) {
    const adId = comp.key;
    const meta = adMetaMap.get(String(adId));

    if (comp.metrics.dataQuality.insufficientEvidence) {
      rejected.push({ adId, reason: 'Insufficient evidence / missing outcome data' });
      continue;
    }

    if (!isEligible(meta, brief)) {
      rejected.push({ adId, reason: 'Ineligible ad or market' });
      continue;
    }

    const constraintCheck = passesSecondaryConstraints(comp.metrics, constraints);
    if (!constraintCheck.ok) {
      rejected.push({ adId, reason: constraintCheck.reason });
      continue;
    }

    const score = scoreCandidate(comp.metrics, objective);
    if (score <= 0) {
      rejected.push({ adId, reason: `Non-positive objective score (${score}) for ${objective}` });
      continue;
    }

    const maxSpend = toNum(meta?.max_spend ?? meta?.maxSpend, availableBudget);
    const minSpend = toNum(meta?.min_spend ?? meta?.minSpend, 0);

    candidates.push({
      adId,
      score,
      minSpend,
      maxSpend,
      evidenceRefs: comp.evidenceRefs || [],
    });
  }

  // Sort highest score first
  candidates.sort((a, b) => b.score - a.score);

  let remaining = Math.max(0, availableBudget);
  const allocations = [];
  const totalScore = candidates.reduce((acc, c) => acc + c.score, 0);

  for (const c of candidates) {
    if (remaining <= 0) break;
    const proportional = totalScore > 0 ? (c.score / totalScore) * availableBudget : 0;
    let allocated = Math.min(proportional, c.maxSpend, remaining);
    if (allocated < c.minSpend) {
      if (remaining >= c.minSpend) {
        allocated = Math.min(c.minSpend, c.maxSpend, remaining);
      } else {
        rejected.push({ adId: c.adId, reason: `Remaining budget (${remaining}) below min_spend (${c.minSpend})` });
        continue;
      }
    }

    allocated = Number(allocated.toFixed(2));
    if (allocated > 0) {
      remaining = Number((remaining - allocated).toFixed(2));
      allocations.push({
        adId: c.adId,
        allocatedBudget: allocated,
        score: Number(c.score.toFixed(4)),
        evidenceRefs: c.evidenceRefs,
        reason: `Allocated based on ${objective} performance and constraint compliance.`,
      });
    }
  }

  const totalAllocated = Number(
    allocations.reduce((sum, a) => sum + a.allocatedBudget, 0).toFixed(2)
  );
  const unallocatedBudget = Number(Math.max(0, availableBudget - totalAllocated).toFixed(2));

  return {
    availableBudget,
    totalAllocated,
    unallocatedBudget,
    objective,
    allocations,
    rejected,
    explanation:
      unallocatedBudget > 0
        ? `Left ${unallocatedBudget} unallocated due to eligibility, constraint, or per-ad cap limits.`
        : 'Full available budget allocated to eligible, evidence-backed ads.',
  };
}

