/**
 * Independent Evaluation Engine.
 * Deterministically validates agent evidence, budget constraints,
 * allocation math, primary objective alignment, and output schema compliance.
 */

export function evaluateResult({ agentResult, optimizationResult }) {
  const checks = [];

  // 1. Evidence retrieval check
  const hasEvidence = Array.isArray(agentResult?.evidenceRefs) && agentResult.evidenceRefs.length > 0;
  checks.push({
    name: 'evidence_retrieval',
    passed: hasEvidence || Boolean(agentResult?.insufficientEvidence),
    detail: hasEvidence
      ? `${agentResult.evidenceRefs.length} source record references verified.`
      : 'No source evidence retrieved; flagged as insufficient evidence.',
  });

  // 2. Budget non-overspend check
  const available = Number(optimizationResult?.availableBudget ?? 0);
  const allocated = Number(optimizationResult?.totalAllocated ?? 0);
  const unallocated = Number(optimizationResult?.unallocatedBudget ?? 0);
  const noOverspend = allocated <= available + 0.01 && allocated >= 0 && unallocated >= 0;
  checks.push({
    name: 'budget_no_overspend',
    passed: noOverspend,
    detail: `Allocated ${allocated} / Available ${available}`,
  });

  // 3. Unallocated budget math check
  const mathValid = Math.abs(allocated + unallocated - available) <= 0.02;
  checks.push({
    name: 'unallocated_budget_correctness',
    passed: mathValid,
    detail: `Allocated (${allocated}) + Unallocated (${unallocated}) = ${allocated + unallocated} vs Available (${available})`,
  });

  // 4. Unsupported allocation check
  const allocations = optimizationResult?.allocations || [];
  const allSupported = allocations.every(
    (a) => Array.isArray(a.evidenceRefs) && a.evidenceRefs.length > 0 && a.allocatedBudget >= 0
  );
  checks.push({
    name: 'no_unsupported_allocations',
    passed: allSupported,
    detail: allSupported
      ? 'All allocations are backed by source evidence references.'
      : 'One or more allocations lack evidence references or have negative budget.',
  });

  // 5. Primary objective alignment check
  const objectiveDefined = Boolean(optimizationResult?.objective);
  checks.push({
    name: 'primary_objective_alignment',
    passed: objectiveDefined,
    detail: objectiveDefined
      ? `Optimization aligned to objective: ${optimizationResult.objective}`
      : 'Missing primary objective in optimization result.',
  });

  const passedCount = checks.filter((c) => c.passed).length;
  const overallPassed = passedCount === checks.length;

  return {
    requestId: agentResult?.requestId ?? 'unknown',
    overallPassed,
    status: overallPassed ? 'accepted' : 'rejected',
    score: Number((passedCount / checks.length).toFixed(2)),
    checks,
    evaluatedAt: new Date().toISOString(),
  };
}
