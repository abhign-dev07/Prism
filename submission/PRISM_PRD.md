# PRISM — Product Requirements Document (PRD)

**Meaning:** Multiple perspectives, clarity, deeper insight.  
**Brand statement:** See beyond the clicks.  
**Product identity:** An intelligence system that understands the complete picture of campaign performance.

**Document version:** 1.1  
**Status:** Product scope baseline  
**Project:** Orchestrate HackerRank Hackathon — “Are the Campaigns Working?”

---

## 1. Product overview

### 1.1 Product summary

PRISM is an AI-powered marketing intelligence and budget optimization system. It analyzes client briefs, advertising campaign performance, creative assets, market-level results, and experiment evidence to recommend where advertising budgets should be invested.

PRISM looks beyond surface-level engagement metrics such as clicks and impressions. It focuses on the complete picture of campaign performance, including each client's primary business objective, secondary metric constraints, actual business outcomes, evidence quality, and uncertainty.

### 1.2 Problem statement

Marketing teams often have fragmented campaign data across briefs, performance reports, creative assets, market breakdowns, and experiment results. High click-through rates or large conversion counts do not necessarily mean that a campaign is delivering the business outcome a client actually values.

Decision-makers need a system that can:
- Understand each client's specific objective and constraints.
- Retrieve relevant evidence from multiple data sources.
- Compare ads, markets, audiences, placements, and creatives fairly.
- Distinguish engagement from meaningful business outcomes.
- Recommend defensible budget allocations.
- Identify when the available evidence is insufficient.
- Explain why money should be allocated, withheld, or left unallocated.

### 1.3 Product vision

Make campaign investment decisions clearer by combining multiple perspectives into one evidence-led intelligence system.

### 1.4 Primary goal

Build an agent that analyzes the supplied campaign data for every required marketing request and generates accurate, explainable, constraint-compliant budget recommendations in the exact output format required by the hackathon.

The dashboard is an optional operator interface. The agent, evidence retrieval, optimization, evaluation, and output-generation pipeline are the core deliverables.

---

## 2. Target users

Primary users:
- Performance marketing managers
- Digital advertising strategists
- Paid media analysts
- Marketing campaign managers
- Agency account managers responsible for client budgets

Their needs:
- Understand which ads and markets are producing the desired business outcomes.
- Identify inefficient or underperforming spend.
- Compare campaign and creative performance using relevant evidence.
- See how recommendations affect primary and secondary metrics.
- Understand confidence, limitations, and missing evidence.
- Export an actionable budget plan.

---

## 3. Product principles

1. **See beyond the clicks:** optimize for the client's real business objective, not isolated engagement metrics.
2. **Evidence before recommendations:** every material recommendation should be traceable to relevant source evidence.
3. **Respect client constraints:** primary objectives and secondary metric guardrails must be enforced.
4. **Be honest about uncertainty:** insufficient or inconclusive evidence must not be presented as certainty.
5. **Do not force spend:** unsupported or unsuitable budget may remain unallocated.
6. **Use deterministic calculations:** financial arithmetic and hard constraints must be validated in code, not entrusted solely to an LLM.
7. **Explain decisions:** users should understand what is recommended and why.
8. **Keep the submission pipeline independent:** the required output must be generated without depending on the frontend.

---

## 4. Product scope and pages

The following pages describe the proposed PRISM operator interface. The interface must not delay delivery of the hackathon's core agent and evaluation workflow.

### 4.1 Overview dashboard — `/`

Show a concise view of:
- Total available budget
- Total spend
- Unallocated budget
- Supported business outcomes
- Cost per business outcome, where the source data supports the calculation
- Best- and worst-performing campaigns
- Budget utilization
- Constraint warnings
- Recent recommendations and processing activity

All metrics must be derived from real source data or clearly labelled calculations. Do not display fabricated campaign figures.

### 4.2 Campaigns — `/campaigns`

Provide:
- Campaign listing
- Client and objective information
- Budget and spend
- Performance metrics
- Search and filtering
- Campaign status
- Links to campaign details
- Relevant comparisons and recommendations

### 4.3 Campaign intelligence — `/campaigns/:id`

Show:
- Client brief and primary objective
- Secondary metric constraints
- Available budget and applicable restrictions
- Eligible markets, audiences, placements, and ads
- Performance over the relevant reporting period
- Business outcome and fulfillment information, when available
- Relevant comparisons and evidence references
- Recommendation history

### 4.4 Creative intelligence — `/creatives`

Show supplied image, video, and copy assets alongside:
- Creative identifiers
- Related campaigns and ads
- Available performance data
- Variations and experiment relationships
- AI-assisted visual or content observations, when useful
- Evidence limitations

Only use supplied assets or other authorized data. Do not invent creative assets or claim that visual features caused performance outcomes without evidence.

### 4.5 AI Advisor — `/advisor`

Provide a conversational interface for questions about campaign performance and budget decisions.

The Advisor should:
- Retrieve relevant client and campaign evidence.
- Explain comparisons and recommendations.
- Reference supporting records or assets.
- Distinguish facts, calculations, and hypotheses.
- State when evidence is insufficient.
- Present structured budget recommendations.
- Avoid unsupported causal claims.

### 4.6 Budget optimization — `/optimization`

Show:
- Current versus recommended allocation
- Allocation by ad and eligible scope
- Per-ad or other applicable spending limits
- Primary objective implications
- Secondary metric guardrails
- Remaining unallocated budget
- Reasons for each allocation and non-allocation

The optimization engine must enforce constraints independently of the language model.

### 4.7 Experiments and comparisons — `/experiments`

Show:
- Available A/B tests and experiment results
- Compared variants and scopes
- Relevant metrics and reporting periods
- Evidence quality and data limitations
- Statistical confidence only when it can be supported by the data
- Suggested future experiments when evidence is insufficient

Do not describe inconclusive results as statistically significant.

### 4.8 Evaluation center — `/evaluation`

Show the quality of agent execution, including:
- Request processing status
- Evidence retrieval coverage
- Source-reference validity
- Metric calculation checks
- Comparison validity
- Budget and eligibility violations
- Secondary metric constraint checks
- Recommendation quality assessments
- Evaluation run history

### 4.9 Requests and outputs — `/requests`

Provide:
- Marketing request listing
- Individual and batch processing
- Processing status and errors
- Output validation
- CSV generation and download
- Execution log and trace access, as permitted

### 4.10 Settings — `/settings`

Provide runtime configuration for:
- AI provider and model selection
- Secure environment-based API configuration
- Data source locations
- Agent execution settings
- Logging and diagnostics

Do not expose secrets in the browser.

---

## 5. Functional requirements

### 5.1 Data ingestion and retrieval

The system must read and relate the challenge-provided:
- CSV files
- JSON files, if supplied
- SQLite database, if supplied
- Client briefs and documents
- Image and video assets
- Experiment and reporting data

Requirements:
- Inspect actual schemas and relationships before implementation.
- Preserve original identifiers and source references.
- Respect reporting dates and compatible time windows.
- Do not assume fields, definitions, or relationships that are not present.
- Keep original challenge data unchanged.

### 5.2 Client objective and constraint understanding

For each request, the agent must identify:
- Client identity
- Primary objective
- Secondary metrics and guardrails
- Budget available
- Eligible advertising options and scopes
- Applicable per-ad or other allocation restrictions

The implementation must derive these from the supplied data and brief rather than hardcoding client-specific answers.

### 5.3 Performance analysis

The system must:
- Calculate metrics from source fields and documented definitions.
- Compare only compatible scopes, cohorts, and reporting windows.
- Distinguish engagement metrics from business outcomes.
- Identify relevant positive and negative performance signals.
- Explain missing data and denominator limitations.
- Avoid unsupported causal conclusions.

### 5.4 Creative analysis

The system should retrieve the relevant local creative assets and connect them to their campaign and performance records. Vision or multimodal analysis may describe observable creative characteristics, but must not claim causation without suitable experiment evidence.

### 5.5 Evidence-backed recommendations

Each recommendation should include, where supported:
- Recommended ad, market, or eligible scope
- Proposed allocation
- Supporting evidence
- Relevant metrics and comparison basis
- Relationship to the client's primary objective
- Secondary metric impact or guardrail status
- Confidence or uncertainty
- Reasons for leaving any budget unallocated

### 5.6 Budget optimization

The system must:
- Respect the total available budget.
- Respect ad-level and other applicable limits.
- Respect eligibility rules.
- Protect secondary metric constraints.
- Avoid unsupported allocation.
- Leave unsuitable or unsupported budget unallocated.
- Validate the final allocation deterministically.

### 5.7 Experiments

The system must retrieve and interpret available A/B test evidence. When evidence is insufficient, it may propose a future experiment with a clear hypothesis and measurable outcome. It must not invent completed experiments or statistical significance.

### 5.8 Evaluation

The project must include an independent evaluation workflow that checks:
- Evidence retrieval and relevance
- Validity of source references
- Metric calculation accuracy
- Comparison fairness
- Objective alignment
- Secondary metric constraints
- Budget limits and arithmetic
- Unsupported claims
- Output completeness and schema correctness

### 5.9 Submission output

The system must process all required marketing requests and generate the exact CSV schema specified in the official `problem_statement.md`.

Requirements:
- Do not approximate or redesign the official schema.
- Do not omit required requests.
- Do not fabricate missing values.
- Log failures clearly.
- Preserve required raw agent traces and logs.
- Validate the generated CSV before packaging.

---

## 6. Non-functional requirements

### 6.1 Accuracy and reliability
- Financial calculations and hard constraints must be deterministic.
- Invalid or incomplete source data must be handled explicitly.
- Failed requests must be logged rather than silently dropped.

### 6.2 Explainability
- Recommendations must be traceable to source evidence.
- Facts, calculations, assumptions, and hypotheses must be distinguishable.
- Uncertainty must be visible.

### 6.3 Performance
- Use efficient file access and caching where appropriate.
- Avoid unnecessary repeated model calls.
- Process requests in a controlled, observable manner.
- Do not sacrifice correctness for speed.

### 6.4 Security
- Keep API keys on the backend.
- Do not commit secrets.
- Validate uploaded files and paths.
- Avoid logging secrets.

### 6.5 Usability
- Responsive layouts for desktop, tablet, and mobile.
- Clear navigation and information hierarchy.
- Accessible contrast and readable data tables.
- Useful loading, error, and empty states.

### 6.6 Cost efficiency
- Prefer free development tooling and configurable model providers.
- Support local or low-cost models where practical.
- Cache reusable analysis where safe.
- Do not assume inference APIs are free.

---

## 7. Design direction

**Brand:** PRISM  
**Meaning:** Multiple perspectives, clarity, deeper insight.  
**Brand statement:** See beyond the clicks.  
**Product identity:** An intelligence system that understands the complete picture of campaign performance.

Visual direction:
- Premium, modern, analytical enterprise SaaS.
- Clear information hierarchy.
- Deep navy or charcoal foundations.
- Restrained blue or violet accents.
- Green for positive status, amber for warnings, and red for errors.
- Readable typography and data-dense but uncluttered tables.
- Thoughtful charts and restrained motion.

Avoid:
- Generic dashboard templates.
- Excessive gradients and decorative cards.
- Fake metrics or placeholder data presented as real.
- Unsupported recommendation claims.
- Unreadable tables and unnecessary animation.

---

## 8. Technical direction

The selected application stack is:
- React.js with Vite
- Node.js with Express.js
- Tailwind CSS
- JavaScript ES modules
- React Router
- Recharts
- Lucide React
- Papa Parse for CSV handling
- Zod for validation
- Vitest and Supertest for testing

No new database will be introduced. Supplied source files, including a supplied SQLite database if present, may be read directly. Runtime state may use memory or local files where appropriate.

The exact architecture and file structure must be reconciled with the starter repository before implementation.

---

## 9. Success criteria

PRISM is successful when:

### Product experience
- A first-time user can understand the product's purpose quickly.
- Navigation and core workflows are clear.
- The Advisor provides useful, evidence-backed explanations.
- Budget recommendations are inspectable and understandable.
- The interface works across common screen sizes.

### Hackathon agent
- All required requests are processed or explicitly logged as failures.
- The agent retrieves the correct client brief and relevant performance evidence.
- Creative assets and experiments are retrieved when relevant.
- Metric calculations match independent deterministic checks.
- Recommendations align with each client's objective.
- Secondary metric constraints are respected.
- Allocations never exceed available or applicable limits.
- Unsupported spend remains unallocated.
- Inconclusive tests are not misrepresented.
- Evidence references are traceable and valid.

### Submission
- The output CSV exactly matches the official schema.
- Every required request is represented appropriately.
- The code package follows the official packaging rules.
- Required logs and raw agent traces are included.
- The project can be explained clearly during the technical interview.

---

## 10. Priorities

| Priority | Scope |
|---|---|
| P0 | Data access, agent, evidence retrieval, deterministic calculations, optimization, evaluation, exact CSV output |
| P1 | Dashboard, campaign analysis, AI Advisor, creative intelligence |
| P2 | Advanced visualizations, richer reports, recommendation history, experiment prioritization, optional multi-agent review |

---

## 11. Assumptions and decisions to verify

| Item | Current decision |
|---|---|
| Product name | PRISM |
| Brand statement | See beyond the clicks. |
| Frontend | React.js |
| Backend | Node.js + Express |
| Styling | Tailwind CSS |
| New database | No |
| Supplied SQLite | Read only if included and needed |
| Runtime | Local-first development |
| Authentication | Not required unless the challenge or deployment requires it |
| Payments | Out of scope |
| AI provider | Configurable; decide after environment and cost review |
| Output schema | Must be taken exactly from official problem statement |
| Submission structure | Must follow actual starter repository and hackathon instructions |

---

## 12. Non-negotiable delivery principles

1. Hackathon correctness takes priority over UI polish.
2. Inspect the repository and data before making implementation assumptions.
3. Do not hardcode test labels, expected outputs, or client-specific answers.
4. Keep the batch agent independent of the frontend.
5. Use deterministic code for financial calculations and constraints.
6. Require evidence before making recommendations.
7. Preserve traceability and reproducibility.
8. Never fabricate evidence, outcomes, or certainty.
9. Leave unsupported budget unallocated.
10. Test every critical workflow before submission.
