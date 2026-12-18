# EQ AI Code Reviewer

EQ AI Code Reviewer is an independent educational training prototype for AI-assisted GitHub pull-request review. It pairs a responsive single-page frontend with a separately hosted n8n workflow that retrieves pull requests, sends available changes for review, and returns structured engineering findings, quality assessments, and architectural guidance.

> **Training prototype:** This is not an official Equiniti product. AI recommendations are advisory and require human verification. The application does not approve, reject, merge, or modify pull requests and is not production-ready.

## Key features

- Fetch and search open pull requests for a GitHub repository.
- Submit a selected PR to an AI review workflow.
- View review summaries, statistics, severity counts, and expandable findings.
- Display category scores, assessment coverage, and architectural recommendations when supplied by the backend.
- Distinguish unassessed (`null`), zero, and unavailable scores.
- Recover from errors and navigate between configuration, loading, and results without leaving the page.
- Keep demo content separate from live review results.
- Render external text safely.

## Technology stack

- HTML5, CSS3, and vanilla JavaScript.
- n8n for webhook routing and backend orchestration.
- GitHub REST API for pull-request and changed-file data.
- GroqCloud with `openai/gpt-oss-120b` for AI inference.
- JSON requests and responses over REST webhooks.

No frontend package manifest or build step is present. The page loads `styles.css` and `app.js` directly from `index.html`.

## Architecture

```mermaid
flowchart LR
    Browser["Browser SPA<br/>index.html · styles.css · app.js"]
    Webhook["n8n production webhook"]
    Validate["Validate request"]
    Switch["Route by action"]
    GitHub["GitHub REST API"]
    PRs["Build PR response"]
    Context["Prepare PR patch context"]
    Chain["Basic LLM Chain<br/>GroqCloud · openai/gpt-oss-120b"]
    ValidateReview["Validate structured review"]
    Score["Calculate quality score and coverage"]
    Respond["Respond with JSON"]

    Browser -->|"POST: fetch_prs / review_pr"| Webhook
    Webhook --> Validate --> Switch
    Switch -->|"fetch_prs"| GitHub --> PRs --> Respond
    Switch -->|"review_pr"| GitHub --> Context --> Chain --> ValidateReview --> Score --> Respond
    Respond --> Browser
```

Both operations use one webhook and an action field: `fetch_prs` retrieves pull requests; `review_pr` submits the selected PR for review. The browser displays the response but does not calculate the backend overall score.

## Repository structure

```text
.
├── index.html
├── styles.css
├── app.js
├── README.md
├── .gitignore
├── documentation/
│   ├── Complete-UI-Development-Prompt.md
│   ├── Phase-Wise-Implementation.md
│   └── Test-Execution-Report.md
├── workflow/
│   └── Github PR Reviewer Agent.json
└── screenshots/
    ├── 01-Final-N8N-Workflow.png
    ├── 02-Configuration-UI.png
    ├── 03-Live-PR-Retrieval.png
    ├── 04-PR-Selection.png
    ├── 05-PR-1999-Review-Summary.png
    ├── 06-Review-Statistics-and-Category-Scores.png
    ├── 07-Remaining-Category-Scores.png
    └── 08-Findings-and-Architectural-Recommendations.png
```

The n8n export and eight PNG screenshots are present in the workspace.

## Prerequisites

- Python 3 to serve the static frontend locally.
- A running local n8n instance.
- An imported, configured, and active/published workflow that registers the production webhook.
- A valid GroqCloud credential configured securely in n8n and attached to the imported LLM node.
- A modern browser.
- Node.js is optional and is only needed to repeat the JavaScript syntax check.

The repository's workflow export is intentionally inactive and has deployment-specific workflow, instance, and webhook identifiers removed. Its GroqCloud credential binding is also removed. After import, bind a local credential, verify the webhook path, and activate it only when ready. The webhook has no authentication configured; keep the local n8n instance on a trusted network and do not expose it without adding appropriate access controls.

The frontend endpoint is currently declared as a constant in `app.js`:

```js
const N8N_WEBHOOK_ENDPOINT = "http://localhost:5678/webhook/github_pr_reviewer";
```

To use a different local endpoint, update that constant. Do not place API keys or credentials in frontend code.

## Local setup

### 1. Start n8n

Start the local n8n service and verify that it is reachable. The frontend expects:

```text
http://localhost:5678/webhook/github_pr_reviewer
```

The workflow must be saved and published/activated in the installed n8n version so the production webhook route is registered. The exported workflow is available at [`workflow/Github PR Reviewer Agent.json`](workflow/Github%20PR%20Reviewer%20Agent.json).

### 2. Import the n8n workflow

1. Open the n8n editor for the running local instance.
2. Use the editor's workflow import-from-file option and select [`workflow/Github PR Reviewer Agent.json`](workflow/Github%20PR%20Reviewer%20Agent.json).
3. Review the imported nodes and bind the local GroqCloud credential using n8n's credential manager. Do not paste credentials into the workflow or this repository.
4. Confirm the webhook path and HTTP method match the endpoint and actions documented below.
5. Save and publish/activate the workflow, then confirm the production webhook is registered.

### 3. Configure credentials securely

- **GroqCloud:** The workflow export contains no credential binding or credential secret. Bind a valid local provider credential to the imported LLM node in n8n's credential manager. Keep the API key out of frontend files, screenshots, workflow exports, and source control.
- **GitHub:** The exported GitHub HTTP Request nodes use **Authentication: None** and contain no Authorization header. GitHub requests are therefore unauthenticated and limited to public repository access and the corresponding public API limits. Private repository access requires configuring a GitHub credential in n8n and attaching it to the relevant nodes; this is not configured in the exported workflow.

### 4. Configure CORS

The frontend origin and webhook host differ (`127.0.0.1` versus `localhost`), so browser requests require a valid CORS response. The exported workflow restricts CORS to the development origin `http://127.0.0.1:4173`. If the frontend is served from a different origin, update the n8n deployment or reverse proxy to allow that exact origin:

```text
Access-Control-Allow-Origin: http://127.0.0.1:4173
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

Ensure that the deployment handles the browser's `OPTIONS` preflight as well as the `POST` response. Use the CORS mechanism supported by the installed n8n version or proxy. Avoid permissive wildcard origins for exposed services.

### 5. Start the frontend

From the project root, run:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173/index.html](http://127.0.0.1:4173/index.html). Do not use `file://`; the browser needs the local HTTP origin for the webhook integration.

Optional JavaScript syntax check:

```bash
node --check app.js
```

## Application usage

1. Enter an HTTPS GitHub repository URL in `https://github.com/owner/repository` form.
2. Select **Fetch Pull Requests** and wait for the live response.
3. Search by PR number or title and select a returned open PR.
4. Confirm the author, creation date, and draft metadata.
5. Select **Submit for AI Review**. The browser shows the selected repository and PR in the loading view; the review request has a 120-second timeout.
6. Inspect the returned summary, advisory verdict, metrics, severity counts, findings, scores, observations, tests, limitations, and design decisions.
7. Verify all recommendations against the actual code and product requirements.

The Fetch and Review actions use the same webhook. The frontend sends repository and PR values from the user's current selection; no repository or PR is hardcoded as a live fallback.

## API contract

Webhook:

```text
POST http://localhost:5678/webhook/github_pr_reviewer
Content-Type: application/json
```

### Fetch pull requests

Request:

```json
{
  "action": "fetch_prs",
  "repositoryUrl": "https://github.com/owner/repository"
}
```

Response shape:

```json
{
  "success": true,
  "action": "fetch_prs",
  "totalPRs": 1,
  "pullRequests": [
    {
      "prNumber": 123,
      "title": "Example PR title",
      "author": "example-author",
      "state": "open",
      "url": "https://github.com/owner/repository/pull/123",
      "createdAt": "2026-01-01T12:00:00Z",
      "updatedAt": "2026-01-02T12:00:00Z",
      "isDraft": false
    }
  ]
}
```

### Submit a review

Request:

```json
{
  "action": "review_pr",
  "repositoryUrl": "https://github.com/owner/repository",
  "prNumber": 123
}
```

The success response includes repository/PR identity, `statistics` (file, addition, deletion, patch, finding, and severity counts), and a `review` object containing a summary, findings, positive observations, recommended tests, limitations, and an advisory verdict. The Phase 6C response may also include root-level `qualityAssessment` and `review.categoryScores` and `review.designDecisions`.

Illustrative successful response (schema example only; not a live review):

```json
{
  "success": true,
  "action": "review_pr",
  "repositoryUrl": "https://github.com/owner/repository",
  "prNumber": 123,
  "statistics": {
    "totalFiles": 1,
    "totalAdditions": 1,
    "totalDeletions": 0,
    "filesWithoutPatch": 0,
    "totalFindings": 1,
    "severityCounts": {
      "Critical": 0,
      "High": 0,
      "Medium": 0,
      "Low": 1,
      "Info": 0
    }
  },
  "qualityAssessment": {
    "overallScore": null,
    "qualityRating": "Not Assessed",
    "totalCategories": 15,
    "assessedCategories": 0,
    "unassessedCategories": 15,
    "assessmentCoverage": 0
  },
  "review": {
    "summary": "Illustrative summary for the response schema only.",
    "verdict": "Needs Review",
    "findings": [
      {
        "severity": "Low",
        "category": "Maintainability",
        "filename": "src/example.js",
        "lineNumber": 12,
        "title": "Illustrative finding title",
        "description": "Illustrative description.",
        "evidence": "Illustrative patch evidence.",
        "impact": "Illustrative potential impact.",
        "recommendation": "Illustrative corrective recommendation.",
        "confidence": "Medium"
      }
    ],
    "positiveObservations": [],
    "recommendedTests": [],
    "limitations": [],
    "categoryScores": [
      {
        "category": "Functional Correctness",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Security",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Performance",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Maintainability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Reusability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Portability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Reliability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Scalability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Error Handling",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Testability",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Test Coverage",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Coding Standards",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Design Principles",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Compatibility",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Documentation",
        "score": null,
        "justification": "Insufficient evidence.",
        "evidence": "",
        "recommendation": null
      }
    ],
    "designDecisions": []
  }
}
```

These are illustrative schema values, not actual review results. In a live response, values must come from the backend. Missing optional fields are treated as unavailable, `null` means not assessed, and numeric zero is valid.

Supported advisory verdicts are `No Issues Identified`, `Needs Review`, and `Changes Recommended`. The application never takes a pull-request decision on the user's behalf.

## Quality scoring methodology

The backend calculates the overall score as the rounded arithmetic mean of categories with numerical assessments. Unassessed categories are excluded; the frontend displays the backend result rather than recalculating it. Assessment coverage represents assessed categories divided by total categories, not source-code, test, or repository coverage.

| Score | Prototype classification |
| --- | --- |
| 90–100 | Excellent |
| 80–89 | Good |
| 70–79 | Improvement Recommended |
| 50–69 | Needs Rework |
| 0–49 | Significant Concerns |
| Null | Not Assessed |

This scoring rubric is a prototype-specific assessment methodology, not an industry-certified quality standard. A score or empty findings list is not proof of repository-wide quality.

The 15 categories are Functional Correctness, Security, Performance, Maintainability, Reusability, Portability, Reliability, Scalability, Error Handling, Testability, Test Coverage, Coding Standards, Design Principles, Compatibility, and Documentation.

## Testing summary

The recorded execution table contains **38 Passed**, **1 Not verified**, and **1 Known limitation** results. Live testing covered GitHub PR retrieval and selection, review submission, findings and empty findings, numerical scoring, navigation, and application errors. Fixture testing covered zero scores, missing score fields, safe rendering, and architectural card/alternative rendering.

PR #2076 has a recorded live execution with 3 of 15 categories assessed, 20% coverage, and overall score 80; other executions returned different assessments. The latest live PR #1999 result scored 87/100 with 20% coverage, 3 of 15 categories assessed, one High-severity finding, one architectural recommendation, and a “Needs Review” verdict. The recommendation was visible in the live UI; its expanded details were not verified. PR #2092's architectural output was verified at the backend. See the [Test Execution Report](documentation/Test-Execution-Report.md) for per-case results and qualifications.

## Known limitations

- GroqCloud's observed on-demand allowance was 8,000 tokens per minute. PR #2072 retrieved 9 files, contained 259 additions and 10 deletions, and requested 8,112 tokens, so the review could not be processed.
- Large pull requests are not chunked or aggregated; GitHub pagination is not implemented.
- Reviews are limited to retrieved patches and visible context. The application does not compile or execute reviewed source code.
- AI-generated scores and findings may vary and may not always be sufficiently supported by patch evidence.
- Successful recovery using the Retry button was not independently verified.
- Expanded details for the non-empty recommendation rendered for PR #1999 were not verified.
- GitHub HTTP Request nodes in the exported workflow are unauthenticated; private repository access is not configured.
- The n8n webhook currently has no authentication or rate limiting configured. Implement webhook authentication and appropriate rate limiting before any public deployment. This training prototype has not been assessed as production-ready.

## Future enhancements

- Token-aware batching and chunking with multi-stage aggregation.
- GitHub authentication and pagination.
- Stronger structured-output enforcement and AI scoring calibration.
- Production deployment, access control, and authenticated webhook exposure.
- Review history and reporting.
- Workflow versioning and reproducible deployment configuration.

## Project documentation

- [Phase-Wise Implementation](documentation/Phase-Wise-Implementation.md)
- [Complete UI Development Prompts](documentation/Complete-UI-Development-Prompt.md)
- [Test Execution Report](documentation/Test-Execution-Report.md)
- [n8n workflow export](workflow/Github%20PR%20Reviewer%20Agent.json)
- [Submission screenshots](screenshots/)

## Screenshots

| Screenshot | Capture |
| --- | --- |
| Final n8n workflow | [01-Final-N8N-Workflow.png](screenshots/01-Final-N8N-Workflow.png) |
| Configuration UI | [02-Configuration-UI.png](screenshots/02-Configuration-UI.png) |
| Live PR retrieval | [03-Live-PR-Retrieval.png](screenshots/03-Live-PR-Retrieval.png) |
| PR selection | [04-PR-Selection.png](screenshots/04-PR-Selection.png) |
| PR #1999 review summary | [05-PR-1999-Review-Summary.png](screenshots/05-PR-1999-Review-Summary.png) |
| Statistics and category scores | [06-Review-Statistics-and-Category-Scores.png](screenshots/06-Review-Statistics-and-Category-Scores.png) |
| Remaining category scores | [07-Remaining-Category-Scores.png](screenshots/07-Remaining-Category-Scores.png) |
| Findings and architectural recommendations | [08-Findings-and-Architectural-Recommendations.png](screenshots/08-Findings-and-Architectural-Recommendations.png) |
