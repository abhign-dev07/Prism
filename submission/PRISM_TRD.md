# PRISM — Technical Requirements Document (TRD)

**Meaning:** Multiple perspectives, clarity, deeper insight.  
**Brand statement:** See beyond the clicks.  
**Product identity:** An intelligence system that understands the complete picture of campaign performance.

**Document version:** 1.1  
**Status:** Technical baseline; repository-specific details must be verified  
**Project:** Orchestrate HackerRank Hackathon — “Are the Campaigns Working?”

---

## 1. Purpose

This TRD defines the proposed technical implementation of PRISM using React.js, Node.js, and Tailwind CSS.

PRISM is an AI-powered marketing intelligence and budget optimization system. It analyzes client briefs, campaign performance, creative assets, market results, and experiment evidence to recommend defensible budget allocations while respecting each client's objectives and constraints.

The hackathon agent, evaluation workflow, and exact output generation are the critical deliverables. The frontend is an operator interface and must not be a dependency for batch processing.

---

## 2. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Build tool | Vite | Development server and production build |
| Styling | Tailwind CSS | Responsive UI styling |
| Icons | Lucide React | Interface icons |
| Routing | React Router | Frontend navigation |
| Charts | Recharts | Campaign analytics |
| Backend | Node.js | Server-side runtime |
| Backend framework | Express.js | REST API |
| Language | JavaScript ES modules | Frontend and backend |
| AI integration | Configurable LLM API | Agent reasoning and explanations |
| File uploads | Multer, if needed | Controlled file uploads |
| CSV processing | Papa Parse | Reading and generating CSV |
| Validation | Zod | API and output validation |
| Testing | Vitest + Supertest | Unit and API testing |
| Version control | Git + GitHub | Source management |

### 2.1 Database decision

**Do not introduce a new database.**

The application will read the supplied challenge data directly:
- CSV files
- JSON files, if supplied
- SQLite database, if supplied
- Client briefs and documents
- Local images and videos

A supplied SQLite database may be queried as part of the source dataset. This is not permission to create a new application database.

Use in-memory state or local files for temporary runtime state, generated outputs, and logs where appropriate.

---

## 3. System architecture

```text
                    PRISM SYSTEM
                          |
             +------------+------------+
             |                         |
       React Frontend             Batch Runner
             |                         |
             +------------+------------+
                          |
                    REST API Layer
                          |
                Node.js + Express
                          |
       +------------------+------------------+
       |                  |                  |
  Data Services      Agent Services     Output Services
       |                  |                  |
 CSV / JSON /         Tool registry      CSV serializer
 supplied SQLite     LLM orchestration   Logs and traces
 briefs and media     Evidence packs      Schema validation
       |                  |
       +------------------+
                          |
              Optimization Engine
                          |
               Evaluation Engine
                          |
                 Final Results
```

The backend must be capable of processing all required requests and generating the submission CSV without the React frontend running.

---

## 4. Frontend requirements

### 4.1 React application

Build a single-page application using React and React Router.

Required routes:

| Page | Route | Purpose |
|---|---|---|
| Overview | `/` | Main dashboard |
| Campaigns | `/campaigns` | Campaign listing and filters |
| Campaign details | `/campaigns/:id` | Individual campaign analysis |
| Creative intelligence | `/creatives` | Image, video, and copy analysis |
| AI Advisor | `/advisor` | Conversational marketing assistant |
| Budget optimization | `/optimization` | Budget recommendations |
| Experiments | `/experiments` | A/B tests and comparisons |
| Evaluation center | `/evaluation` | Agent quality and validation |
| Requests | `/requests` | Hackathon request processing |
| Settings | `/settings` | Runtime and model configuration |

### 4.2 Shared UI components

Build reusable components:
- Sidebar navigation
- Header and page title
- Search and filter controls
- Metric cards
- Campaign performance tables
- Charts and graphs
- Status badges
- Loading indicators
- Empty states
- Error messages
- Confirmation dialogs
- Toast notifications
- Pagination
- File upload component, if required
- CSV export component
- AI recommendation panels
- Evidence and source-reference panels

### 4.3 Overview dashboard

Display:
- Total available budget
- Total advertising spend
- Unallocated budget
- Supported business outcomes
- Cost per business outcome, where the data supports the calculation
- Best- and underperforming campaigns
- Budget utilization
- Constraint warnings
- Latest AI recommendations

All figures must come from actual data or clearly identified calculations. Do not use fake metrics as live results.

### 4.4 AI Advisor

Provide:
- Chat interface and message input
- AI response display
- Recommendation summaries
- Evidence references
- Relevant campaign and creative details
- Budget allocation breakdown
- Uncertainty and insufficient-data warnings
- Loading, processing, and error states

### 4.5 Budget optimization interface

Display:
- Current and recommended allocations
- Remaining unallocated budget
- Allocation by advertisement and eligible scope
- Per-ad spending limits
- Primary objective implications
- Secondary metric constraints
- Explanation for each allocation

---

## 5. Backend requirements

### 5.1 Node.js and Express

The backend is responsible for:
1. Reading supplied source files.
2. Retrieving client briefs and campaign data.
3. Processing campaign performance.
4. Retrieving creative assets.
5. Coordinating AI agent calls.
6. Calculating metrics.
7. Generating budget recommendations.
8. Validating recommendations.
9. Processing all marketing requests.
10. Generating the required output CSV.
11. Saving execution logs and raw agent traces.

### 5.2 Proposed REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/campaigns` | Campaign listing |
| GET | `/api/campaigns/:id` | Campaign details |
| GET | `/api/creatives` | Creative assets |
| POST | `/api/advisor/chat` | AI Advisor request |
| POST | `/api/optimization/run` | Run budget optimization |
| GET | `/api/optimization/results` | Retrieve results |
| GET | `/api/experiments` | Experiment information |
| GET | `/api/evaluation` | Evaluation results |
| GET | `/api/requests` | List marketing requests |
| POST | `/api/requests/run` | Process requests |
| GET | `/api/requests/status` | Processing status |
| GET | `/api/output/download` | Download generated CSV |

These are proposed internal application endpoints. They do not replace or redefine any interface required by the official hackathon instructions.

---

## 6. Data handling without a new database

### 6.1 Supported sources

- CSV datasets
- JSON configuration and structured data
- Supplied SQLite database, if included
- Client briefs and other supplied documents
- Local images
- Local video files
- Experiment and reporting data

### 6.2 Data handling rules

- Inspect actual schemas and relationships before implementation.
- Preserve original source identifiers.
- Keep original challenge data unchanged.
- Respect reporting dates and metric definitions.
- Use dedicated backend data-access modules.
- Use in-memory caching where appropriate.
- Save generated outputs and logs in designated folders.
- Do not assume fields or relationships that are not present.
- Do not hardcode client-specific answers or expected test labels.

### 6.3 Data access layer

Create focused services for the actual sources discovered in the repository. Example responsibilities:
- Load marketing requests.
- Retrieve a client brief.
- Retrieve campaign performance records.
- Retrieve eligible ads and scopes.
- Retrieve spending restrictions.
- Retrieve creative metadata and local assets.
- Retrieve experiment and A/B test results.

Exact function signatures must be derived from the real source schemas.

---

## 7. AI agent requirements

The AI agent is the core of the hackathon implementation.

### 7.1 Agent workflow

1. Receive a marketing request.
2. Identify the client and requested decision.
3. Retrieve the client brief and relevant constraints.
4. Retrieve campaign performance and relevant reporting data.
5. Retrieve creative and experiment evidence when relevant.
6. Compare compatible ads, markets, audiences, placements, and time periods.
7. Generate evidence-backed candidate recommendations.
8. Pass candidate recommendations to deterministic optimization code.
9. Validate the result independently.
10. Serialize the result into the exact required output format.
11. Save execution logs and raw traces as required.

### 7.2 AI responsibilities

The LLM may:
- Interpret marketing requests.
- Understand client objectives and briefs.
- Select relevant evidence-retrieval tools.
- Summarize performance evidence.
- Explain comparisons.
- Analyze relevant creative content.
- Draft recommendations and rationale.
- Identify uncertainty and evidence gaps.
- Suggest future experiments.

### 7.3 Deterministic code responsibilities

JavaScript services must handle:
- Financial calculations.
- Budget allocation arithmetic.
- Spending limits.
- Eligibility checks.
- Primary and secondary metric validation.
- Output schema validation.
- CSV generation.

**Critical rule:** The LLM must not be trusted to perform final budget arithmetic or override hard constraints.

### 7.4 Model provider configuration

- Keep the model provider configurable.
- Store API credentials only in backend environment variables.
- Do not expose API keys to React.
- Support a local or lower-cost model option where practical.
- Do not assume hosted model inference is free.
- Log model and tool activity without logging secrets.

---

## 8. Metric and comparison engine

Metric definitions must be derived from the supplied data and official challenge documentation.

Requirements:
- Use consistent numerators and denominators.
- Compare compatible time periods and cohorts.
- Avoid mixing metrics with different definitions.
- Distinguish clicks and conversions from fulfilled business outcomes.
- Identify missing or unreliable denominators.
- Recalculate important metrics independently for evaluation.
- Avoid causal claims based only on observational comparisons.
- Do not infer statistical significance unless the available evidence supports it.

Do not assume a formula merely because a metric name is familiar. Confirm the challenge's definitions and source fields first.

---

## 9. Budget optimization engine

The optimization engine must:
1. Identify the available client budget.
2. Determine eligible ads and markets.
3. Retrieve applicable per-ad and other allocation limits.
4. Evaluate primary objective performance.
5. Check secondary metric constraints.
6. Calculate eligible allocations.
7. Reject allocations that violate constraints.
8. Leave unsupported or unsuitable budget unallocated.
9. Produce an explanation for allocations and non-allocations.
10. Independently validate the final totals and limits.

The exact optimization algorithm should be selected after inspecting the real data structure and constraints. The model may identify candidate opportunities, but deterministic code must enforce the final rules.

---

## 10. Evaluation engine

Build an independent evaluation module.

| Evaluation | Requirement |
|---|---|
| Evidence retrieval | Confirm recommendations use relevant source records |
| Source references | Validate that cited records and assets exist |
| Metric accuracy | Recalculate important metrics independently |
| Comparison quality | Reject incompatible comparisons |
| Objective alignment | Check recommendations against the client's primary objective |
| Secondary metrics | Verify protective constraints |
| Budget validity | Confirm no overspending or limit violations |
| Eligibility | Confirm every allocation is allowed |
| Unallocated budget | Confirm unsupported spend is not forced into an allocation |
| Recommendation quality | Assess whether conclusions follow from evidence |
| Output schema | Match the official output structure exactly |
| Request coverage | Process every required request or log its failure |

Use deterministic checks for hard requirements. Model-based qualitative evaluation may supplement them but must not replace arithmetic and constraint validation.

---

## 11. CSV generation and submission output

The system must generate the exact CSV schema specified in the official `problem_statement.md`.

Requirements:
- Inspect and follow the official schema exactly.
- Preserve required column names and data types.
- Include every required request.
- Do not invent missing values.
- Escape CSV values correctly.
- Validate the generated file before submission.
- Log processing failures.
- Preserve raw agent traces and logs as required by the challenge.
- Keep the submission batch pipeline independent of the UI.

Do not assume the output columns from this TRD. The official problem statement is authoritative.

---

## 12. Proposed project structure

This is a starting proposal only. Cursor must inspect the existing repository and preserve the challenge's starter conventions.

```text
prism/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── dashboard/
│       │   ├── campaigns/
│       │   ├── advisor/
│       │   └── optimization/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       ├── context/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── agent/
│   │   ├── tools/
│   │   ├── optimization/
│   │   ├── evaluation/
│   │   ├── data/
│   │   ├── validators/
│   │   └── utils/
│   └── server.js
├── code/
│   └── [hackathon submission code]
├── logs/
├── outputs/
├── tests/
├── .env.example
├── .gitignore
└── README.md
```

Do not create a nested `code/` directory if the starter repository already uses `code/` as its submission root. The actual repository layout and packaging instructions take precedence.

---

## 13. UI and brand requirements

### Brand identity

**Name:** PRISM  
**Meaning:** Multiple perspectives, clarity, deeper insight.  
**Brand statement:** See beyond the clicks.  
**Product identity:** An intelligence system that understands the complete picture of campaign performance.

### Visual direction

- Premium, modern, analytical enterprise SaaS.
- Deep navy or charcoal foundations.
- Restrained blue or violet accents.
- Green for positive status.
- Amber for warnings.
- Red for errors and constraint violations.
- Clear typography and strong information hierarchy.
- Readable tables and useful charts.
- Responsive desktop, tablet, and mobile layouts.
- Accessible contrast.
- Consistent spacing and reusable Tailwind patterns.
- Loading, error, and empty states for data-driven pages.

Avoid fake charts, unsupported metrics, excessive decoration, and unnecessary animation.

---

## 14. Security and configuration

- Store API keys in backend environment variables.
- Never expose API keys in frontend code.
- Include `.env.example` with variable names and placeholder values only.
- Validate API request bodies.
- Restrict file uploads to expected types and sizes, if uploads are enabled.
- Sanitize file paths and prevent arbitrary file access.
- Avoid logging secrets.
- Use request timeouts and bounded AI retry policies.
- Handle malformed source files gracefully.

---

## 15. Testing requirements

### 15.1 Frontend tests
- Page rendering
- Navigation
- Search and filters
- Advisor interactions
- Loading and error states
- Responsive layout

### 15.2 Backend tests
- Source file reading
- Data retrieval
- Metric calculations
- Agent tool orchestration
- Budget constraints
- CSV generation
- Evaluation checks

### 15.3 End-to-end tests
- Process an individual request.
- Process a batch of requests.
- Validate the generated CSV.
- Verify every required request has a result or logged failure.
- Verify budget and eligibility constraints.
- Verify raw execution traces are saved.
- Verify the batch pipeline runs without the frontend.

---

## 16. Implementation priorities

| Priority | Deliverables |
|---|---|
| P0 | Data processing, AI agent, optimization, evaluation, exact output CSV |
| P1 | React dashboard, campaigns, AI Advisor, creative intelligence |
| P2 | Advanced charts, experiment views, reports, UI polish |

Complete the agent and evaluation workflow before spending significant time polishing the dashboard.

---

## 17. Definition of done

The project is technically complete when:
- React frontend runs successfully.
- Node.js backend runs successfully.
- No new database is required.
- All challenge datasets can be accessed.
- The agent can process the required marketing requests.
- Recommendations are backed by retrieved evidence.
- Budget constraints are enforced through deterministic code.
- Evaluation detects invalid recommendations.
- The output CSV matches the official schema exactly.
- Logs and raw traces are generated as required.
- Tests pass.
- Submission files are packaged according to official instructions.

---

## 18. Cursor AI master implementation instructions

Use this as the main engineering instruction when beginning implementation.

### Role

You are the senior full-stack engineer responsible for implementing PRISM.

### Technology requirements
- Frontend: React.js with Vite.
- Backend: Node.js with Express.js.
- Styling: Tailwind CSS.
- Language: JavaScript ES modules.
- Charts: Recharts.
- Icons: Lucide React.
- Routing: React Router.
- No newly created database.
- Use supplied CSV, JSON, SQLite, documents, and media files as source data.

### Mandatory development rules

1. Inspect the entire existing repository before modifying files.
2. Read the official problem statement and identify the exact output CSV schema.
3. Identify all source files, relationships, metric definitions, and local media assets.
4. Preserve required starter files and hackathon submission conventions.
5. Do not invent dataset fields, client objectives, campaign results, or expected answers.
6. Do not hardcode test cases or scored-request labels.
7. Build a backend batch-processing pipeline that works without the React frontend.
8. Use deterministic JavaScript for financial calculations, constraints, validation, and CSV generation.
9. Use an LLM for interpretation, evidence-based reasoning, and explanations.
10. Preserve source identifiers and traceability in recommendations.
11. Save execution logs and raw agent traces according to official submission instructions.
12. Never expose API keys in frontend code.
13. Prefer free or local development tools and configurable AI providers.
14. Implement features in small, testable stages.
15. Run tests after each meaningful implementation stage.
16. Fix discovered errors before proceeding.
17. Do not claim a feature is complete until it has been tested.

### Execution sequence

**Phase 1:** Repository and dataset inspection.  
**Phase 2:** Backend data-access services and metric calculations.  
**Phase 3:** AI agent, tools, and evidence retrieval.  
**Phase 4:** Budget optimization and independent evaluation.  
**Phase 5:** Exact output CSV generation and batch execution.  
**Phase 6:** React dashboard and supporting pages.  
**Phase 7:** Integration testing, bug fixing, and performance improvements.  
**Phase 8:** Submission packaging and README documentation.

### Final objective

Deliver a working, tested, explainable PRISM application and a valid hackathon submission. Hackathon evaluation correctness takes priority over decorative UI features. Never replace missing evidence with fabricated information. Leave unsupported budget unallocated and explain why.

---

## 19. Assumptions to verify against the repository

| Item | Current decision |
|---|---|
| Product name | PRISM |
| Frontend | React.js |
| Backend | Node.js + Express |
| Styling | Tailwind CSS |
| New database | No |
| Supplied SQLite | Read only if included and needed |
| Runtime | Local-first development |
| AI provider | Configurable; choose after environment review |
| Output schema | Official problem statement is authoritative |
| Submission structure | Existing starter repository and hackathon instructions are authoritative |
