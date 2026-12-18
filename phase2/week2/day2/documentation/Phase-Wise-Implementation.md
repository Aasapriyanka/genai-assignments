# EQ AI Code Reviewer — Phase-Wise Implementation

## Project overview

EQ AI Code Reviewer is a training prototype for assessing GitHub pull requests with AI-generated engineering feedback. It combines a custom, EQ-inspired interface with an n8n workflow that retrieves pull-request data, reviews available changes with a large language model, and returns structured findings, quality assessments, and design recommendations. It is not an official Equiniti product.

The browser application is a single-page experience. The n8n workflow is hosted separately and is not included in this frontend workspace.

## Project objectives

- Retrieve open GitHub pull requests dynamically.
- Allow users to select a pull request.
- Analyse changed files using an LLM.
- Identify evidence-based engineering concerns.
- Provide severity and confidence classifications.
- Assess 15 engineering quality categories.
- Calculate overall quality scores.
- Provide architectural recommendations and alternative approaches.
- Present results in a professional responsive dashboard.
- Keep final review decisions with human reviewers.

## Technology stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Application structure and accessible controls |
| CSS3 | EQ-inspired visual design, animation, and responsive layouts |
| Vanilla JavaScript | Client-side validation, webhook requests, view state, and results rendering |
| n8n | Webhook handling, action routing, GitHub/LLM orchestration, validation, and response construction |
| GitHub REST API | Pull-request metadata and changed-file data |
| GroqCloud | LLM inference provider |
| `openai/gpt-oss-120b` | Model used for AI review and assessment |
| JSON | Request and response format |
| REST webhooks | Frontend-to-n8n integration |

## Architecture

The frontend is served as a single page from `index.html`, with styling in `styles.css` and browser behavior in `app.js`. Both pull-request retrieval and review submission use one n8n webhook. The `action` field selects the `fetch_prs` or `review_pr` path.

```mermaid
flowchart LR
    Browser["Single-page frontend<br/>HTML, CSS, vanilla JavaScript"]
    Webhook["n8n Webhook"]
    ValidateRequest["Validate request"]
    Switch["Switch on action"]
    GitHub["GitHub REST API<br/>PR metadata and changed files"]
    ShapePRs["Shape pull-request response"]
    PrepareReview["Prepare review context"]
    LLM["Basic LLM Chain<br/>GroqCloud · openai/gpt-oss-120b"]
    ValidateResponse["Validate structured LLM response"]
    Score["Calculate scores and assessment coverage"]
    Respond["Respond to Webhook"]

    Browser -->|"POST JSON: fetch_prs or review_pr"| Webhook
    Webhook --> ValidateRequest --> Switch
    Switch -->|"fetch_prs"| GitHub
    GitHub --> ShapePRs --> Respond
    Switch -->|"review_pr"| GitHub
    GitHub --> PrepareReview --> LLM
    LLM --> ValidateResponse --> Score --> Respond
    Respond -->|"JSON response"| Browser
```

The **Basic LLM Chain** is used instead of an autonomous AI Agent because the workflow follows a predetermined sequence: retrieve the requested pull request, prepare its available changes, ask the model for a structured review, validate the response, calculate scores, and return JSON. Dynamic tool selection is not required.

The workflow is maintained outside this frontend workspace. This submission creates a `workflow/` directory but does not export or modify the n8n workflow.

## Phase-wise implementation

### Phase 1 — Branding and landing page

- **Objective:** Establish the visual identity and responsive foundation.
- **Implementation approach:** Built the landing experience using HTML and CSS, with a charcoal background, EQ-inspired red and white accents, subtle gradients, ambient lighting, glass-like surfaces, and an AI-inspired orbit illustration.
- **Key design decisions:** Used a replaceable EQ wordmark rather than claiming an official logo asset; used responsive typography and layout; kept human judgment central to the messaging.
- **Outcome:** A branded landing page with the application name, subtitle, hero message, AI illustration, and footer disclaimer.
- **Verification performed:** Reviewed the page in a browser at desktop and mobile widths and checked the visible branding and responsive layout.
- **Known limitations:** The wordmark is a training-prototype treatment and is not an official Equiniti logo.

### Phase 2 — Repository configuration and PR selection UI

- **Objective:** Provide the controls needed to configure a review.
- **Implementation approach:** Added a GitHub repository URL field, fetch control, searchable pull-request input, selected-PR metadata area, submit and reset controls, and validation-message space.
- **Key design decisions:** Kept controls in a compact configuration panel; reserved space for author, creation date, and draft status; did not connect a backend during this phase.
- **Outcome:** Users can enter a repository and select a pull request through the interface structure.
- **Verification performed:** Checked the form layout and responsive stacking in the browser.
- **Known limitations:** The interface was initially a static prototype; fetching and submitting became live integrations in later phases.

### Phase 3 — Review results dashboard

- **Objective:** Design a results view for engineering assessments and findings.
- **Implementation approach:** Added an illustrative dashboard with 15 category cards, review metrics, severity counts, expandable findings, supporting observations, tests, limitations, and design guidance.
- **Key design decisions:** Clearly labelled sample content as illustrative; used native expandable disclosures; represented unassessed categories with a dash rather than zero.
- **Outcome:** A complete visual model for presenting review results, including responsive three-, two-, and one-column category layouts.
- **Verification performed:** Checked category count, disclosure behavior, and layout at desktop, tablet, and mobile widths.
- **Known limitations:** Scores and findings in the initial dashboard were demonstration content, not live assessments.

### Phase 4 — Single-page application conversion

- **Objective:** Keep configuration, loading, and results in one application page.
- **Implementation approach:** Moved the results dashboard into `index.html` and added JavaScript view transitions for configuration, loading, and results. Removed the separate results page after migration.
- **Key design decisions:** Avoided page navigation and reloads; kept demo mode distinct from live results; preserved the repository and selection when returning to configuration and provided a separate new-review reset.
- **Outcome:** `index.html` became the single application entry point.
- **Verification performed:** Exercised demo transitions, Back to Configuration, Start New Review, and confirmed the application remained on the same page.
- **Known limitations:** The workflow was not yet connected at this stage.

### Phase 5A — Live GitHub pull request retrieval

- **Objective:** Retrieve real open pull requests for a user-selected repository.
- **Implementation approach:** Added HTTPS GitHub repository URL validation and a JSON `fetch_prs` request to the n8n webhook. The response populates the searchable PR list and selected-PR metadata.
- **Key design decisions:** Reused the same webhook planned for review submission; provided request timeout and user-facing error handling; used returned PR data rather than sample values.
- **Outcome:** The configuration view supports live pull-request retrieval and selection.
- **Verification performed:** Tested the production webhook and local browser application; a successful fetch returned open pull requests, including a 10-PR response in one test.
- **Known limitations:** GitHub pagination is not implemented. Early integration attempts encountered an unregistered webhook and a browser CORS preflight failure; live requests succeeded in later testing.

### Phase 5B — Live AI review integration

- **Objective:** Submit the selected pull request for AI analysis and render its actual response.
- **Implementation approach:** Added a `review_pr` JSON POST request with a 120-second timeout, an animated loading view, duplicate-submission protection, structured error handling, retry, and navigation back to configuration. Live response fields populate the existing results dashboard.
- **Key design decisions:** Preserved the selected repository and PR on recoverable errors; protected against stale responses; rendered external strings through safe DOM APIs; kept advisory verdicts separate from any approval action.
- **Outcome:** The application can display live review summaries, metrics, severity counts, findings, observations, tests, and limitations. Empty findings are presented as “No actionable issues identified in the supplied changes.”
- **Verification performed:** Submitted real pull requests, exercised successful and error responses, retry and navigation paths, and checked that responses do not automatically approve, reject, merge, or modify a pull request.
- **Known limitations:** Review quality depends on the response and context supplied by the backend. Numerical category scores were not part of the original Phase 5B response contract.

### Phase 6A — LLM quality scoring and architectural recommendation prompt

- **Objective:** Extend the review response with category assessments and evidence-based design decisions.
- **Implementation approach:** Updated the review prompt to request scores and justifications for the 15 categories, an overall assessment, and structured design decisions with priorities, concerns, alternatives, advantages, trade-offs, evidence, and expected impact.
- **Key design decisions:** Requested structured JSON rather than free-form Markdown; allowed a category to be unassessed when evidence is insufficient; kept architectural advice tied to the supplied changes.
- **Outcome:** The backend response contract can carry quality-assessment and design-decision fields alongside ordinary findings.
- **Verification performed:** Reviewed actual webhook responses containing the expanded contract, including category-assessment and design-decision fields.
- **Known limitations:** LLM results can vary between runs, and the model may return no assessment or no design decisions when it lacks sufficient evidence.

### Phase 6B — Backend response validation and deterministic score calculation

- **Objective:** Validate generated assessment data and calculate aggregate quality metrics consistently.
- **Implementation approach:** Added backend validation for the structured assessment response and deterministic calculation of the overall score and assessment coverage from category results.
- **Key design decisions:** Calculate the overall score as the rounded arithmetic mean of categories with numerical scores; preserve null for categories that cannot be assessed; keep backend calculations authoritative rather than recomputing the overall score in the browser.
- **Outcome:** Validated responses distinguish assessed categories from unassessed categories and provide consistent aggregate fields.
- **Verification performed:** Exercised live responses and frontend fixtures for numeric, null, zero, missing, and malformed category data.
- **Known limitations:** Deterministic calculations do not remove variability in the LLM's underlying category scores or conclusions.

### Phase 6C — Live numerical scores and architectural recommendation rendering

- **Objective:** Display the new backend assessment fields in the existing single-page dashboard.
- **Implementation approach:** Added the overall score gauge, quality rating, assessment counts and coverage; populated all 15 category cards; and rendered expandable design-decision cards with alternative comparisons.
- **Key design decisions:** Kept quality rating separate from the advisory verdict; treated null as “Not assessed,” zero as a valid score, and missing response data as unavailable; displayed only recommendations returned by the backend.
- **Outcome:** Live results can show assessment coverage, category evidence, design decisions, and alternatives without inventing scores or guidance.
- **Verification performed:** Ran a recorded live PR #2076 review with Security 85, Maintainability 85, Compatibility 70, overall score 80, 3 of 15 categories assessed, 20% coverage, and an advisory “Needs Review” verdict. Isolated browser fixtures covered null, zero, unavailable, malformed, and empty design-decision states. Responsive checks confirmed the three-/two-/one-column category layouts.
- **Known limitations:** These values describe one execution and can vary across repeated LLM reviews. A non-empty architectural recommendation response was observed in backend output for PR #2092, but its non-empty rendering was not verified through the complete live UI flow.

### Phase 7A — Final application testing

- **Objective:** Verify the integrated application and record its operational limits.
- **Implementation approach:** Tested live GitHub retrieval and review requests separately from isolated browser fixtures; exercised configuration, loading, results, errors, and navigation.
- **Key design decisions:** Kept fixture data explicitly separate from live AI results; did not substitute mock responses when a live integration failed; checked layouts at desktop, tablet, and mobile sizes.
- **Outcome:** Live integration testing demonstrated GitHub retrieval, review results, findings, empty findings, numerical scoring, navigation, and error handling. An actual backend response for PR #2092 contained architectural recommendation data.
- **Verification performed:** Ran JavaScript syntax validation, local browser/server checks, responsive layout checks, live webhook tests, and isolated fixtures for score states, design-decision alternatives, malformed data, and safe rendering. No browser-console errors were observed in the exercised successful flows.
- **Known limitations:** Although PR #2092 produced backend design-decision output and fixtures verified the cards, a non-empty design-decision response was not successfully verified through the complete live UI flow. Live model output can vary; one later PR #2076 execution returned no scored categories, illustrating that variability.

### Phase 7B — Submission preparation

- **Objective:** Prepare the project structure and implementation history for assignment submission without changing application behavior.
- **Implementation approach:** Created `documentation/`, `workflow/`, and `screenshots/`, and added this phase-wise implementation document.
- **Key design decisions:** Preserved `index.html`, `styles.css`, and `app.js`; did not create an n8n export or screenshots; did not initialize Git, commit, or push.
- **Outcome:** The requested documentation and directory structure are in place.
- **Verification performed:** Inspected the existing frontend files and confirmed the requested document is the only new file in scope.
- **Known limitations:** The `workflow/` and `screenshots/` directories are placeholders and contain no exported workflow or captures.

## Engineering design decisions

| Decision | Rationale |
| --- | --- |
| Single-page application | Keeps configuration, loading, and results in one coherent flow and preserves state during navigation. |
| One webhook with action-based routing | Centralizes the integration contract while allowing `fetch_prs` and `review_pr` to follow distinct workflow paths. |
| Basic LLM Chain instead of an autonomous agent | The review is a fixed sequence of steps and does not need the model to choose tools dynamically. |
| Structured JSON rather than Markdown output | Enables validation, predictable rendering, and reliable separation of findings, scores, and recommendations. |
| Backend validation of AI responses | Prevents malformed or incomplete model output from being treated as valid assessment data. |
| Deterministic overall score calculation | Makes aggregation reproducible from the set of category scores returned by the backend. |
| Null for unassessable categories | Communicates insufficient evidence without conflating it with a failing score of zero. |
| Separate quality score and advisory verdict | A numerical quality summary does not replace the qualitative review verdict or hide serious findings. |
| Human-in-the-loop decisions | AI output is advisory; the application does not approve, reject, merge, or modify pull requests. |
| Safe rendering of external content | Treats repository, PR, and model-generated text as untrusted and renders it as text rather than executable markup. |
| Credentials outside frontend code | Keeps GitHub and Groq credentials in backend-managed configuration rather than exposing secrets to browser users. |

## Quality scoring methodology

The application assesses these 15 engineering quality categories:

1. Functional Correctness
2. Security
3. Performance
4. Maintainability
5. Reusability
6. Portability
7. Reliability
8. Scalability
9. Error Handling
10. Testability
11. Test Coverage
12. Coding Standards
13. Design Principles
14. Compatibility
15. Documentation

### Score classifications

| Score | Classification |
| --- | --- |
| 90–100 | Excellent |
| 80–89 | Good |
| 70–79 | Improvement Recommended |
| 50–69 | Needs Rework |
| 0–49 | Significant Concerns |
| Null | Not Assessed |

The backend-calculated overall score is the rounded arithmetic mean of the categories assigned numerical scores. Unassessed categories are excluded from that mean; if no categories have numerical scores, the overall score is not assessed. The frontend displays the backend score and does not recalculate it.

Assessment coverage is the proportion of categories assigned numerical scores: assessed categories divided by total categories, expressed as a percentage. It describes assessment coverage only—not source-code coverage, test coverage, or repository coverage. Neither the overall score nor an empty findings list proves that the entire repository is defect-free.

### Recorded live example

One live execution for PR #2076 returned:

| Measure | Result |
| --- | ---: |
| Security | 85 |
| Maintainability | 85 |
| Compatibility | 70 |
| Overall score | 80 |
| Categories assessed | 3 of 15 |
| Assessment coverage | 20% |
| Advisory verdict | Needs Review |

These are values from one actual execution, not fixed expected values. Repeated LLM reviews may produce different assessments. A later PR #2076 execution returned no numerical category scores, demonstrating why the UI must represent unassessed values without fabricating a score.

## Challenges encountered and resolutions

- **Production webhook registration:** An early request returned 404 because the webhook was not registered. Live requests succeeded in later testing.
- **CORS configuration:** Early browser preflight requests lacked an `Access-Control-Allow-Origin` response. The integration was subsequently exercised successfully from the local application; no n8n workflow changes are included here.
- **GitHub API error handling:** The frontend distinguishes request and backend failures and presents user-facing recovery options without exposing internal details. A transient GitHub rate-limit message occurred during testing, but its root cause was not confirmed.
- **LLM response validation:** Model output is treated as untrusted structured data and validated before the backend returns an assessment to the frontend.
- **Null, zero, and unavailable scores:** The UI distinguishes an unassessed `null`, a valid numerical zero, and a missing or malformed score field.
- **Groq token-per-minute restrictions:** During testing, the on-demand model limit of 8,000 tokens per minute prevented PR #2072 from being processed when the request required 8,112 tokens.
- **Consistent frontend state:** Separate configuration, loading, error, demo, and live-results states preserve selection during recovery and prevent stale responses from replacing newer results.

## Testing summary

### Live integration testing

- Dynamically fetched open GitHub pull requests and selected returned PRs.
- Submitted real pull requests to the n8n webhook and rendered live summaries, metrics, findings, severity counts, and assessment fields.
- Demonstrated live numerical category scores and overall score using the recorded PR #2076 execution above.
- Demonstrated both populated findings and an empty-findings response.
- Exercised backend/network error handling, retry, Back to Configuration, and Start New Review flows.
- Observed architectural recommendation data in the backend response for PR #2092. A non-empty architectural recommendation was **not** verified through the complete live UI flow.
- Repeated PR #2076 testing returned different score states, consistent with model-output variability.

### Isolated browser fixture testing

- Covered numeric scores, valid zero scores, null/unassessed categories, missing score fields, and malformed optional data.
- Covered design-decision cards, supported priorities, alternatives with advantages and disadvantages, and an empty decision list.
- Checked safe rendering of external text, expandable-card behavior, and responsive layouts.
- Fixture data was used only to exercise frontend rendering and was not presented as a live AI review.

## Known limitations

- The GroqCloud on-demand model limit of 8,000 tokens per minute was observed during testing; PR #2072 requested 8,112 tokens and could not be processed.
- Large pull requests are not chunked and aggregated.
- GitHub pull-request pagination is not implemented.
- Reviews are limited to retrieved patches and visible context.
- Reviewed source code is not compiled or automatically executed.
- AI-generated scores and findings may vary between runs.
- Some AI conclusions may not be sufficiently supported by patch evidence and require human verification.
- The local development webhook does not provide production-grade authentication.
- A non-empty architectural recommendation response was observed for PR #2092 at the backend, but not verified end-to-end through the live UI.
- The application does not approve, reject, or merge pull requests.

## Future enhancements

Possible future work, not implemented in this phase:

- Token-aware batching and change chunking.
- Multi-stage review aggregation for large pull requests.
- GitHub authentication and pagination.
- Stronger structured-output enforcement.
- AI evaluation and scoring calibration.
- Production deployment, authentication, and access control.
- Review history and reporting.

## Conclusion

EQ AI Code Reviewer brings GitHub pull-request retrieval, evidence-oriented AI review, category-based quality assessment, and architectural guidance into a responsive single-page dashboard. As a training prototype, it demonstrates an integration pattern for AI-assisted engineering review while keeping accountability and all final decisions with human reviewers.
