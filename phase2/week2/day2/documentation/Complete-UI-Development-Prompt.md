# EQ AI Code Reviewer — Complete UI Development Prompts

## 1. Introduction

EQ AI Code Reviewer was developed incrementally through phase-wise AI-assisted implementation. Each phase had a defined scope, with human review, browser or integration verification, and approval before proceeding to later work. The prompts below distinguish verbatim user instructions recovered from conversation history from reconstructed prompts where the complete original was unavailable.

The application is an independent EQ-inspired training prototype, not an official Equiniti product.

## 2. Initial application requirements

The initial and subsequent requirements established the following product scope:

- Custom organisation-inspired branding.
- Professional header and footer.
- EQ-inspired red, white, and dark colour theme.
- AI-themed visual elements and animations.
- Responsive desktop, tablet, and mobile layouts.
- GitHub repository URL input.
- Dynamic pull request retrieval and selection.
- AI code review submission.
- Numerical quality assessment across 15 categories.
- Detailed findings and architectural recommendations.
- Loading, validation, success, and error states.
- Human-controlled final review decisions.

## 3. Phase-wise development prompts

### Phase 1 — Branding and landing page

**Prompt source: Verbatim user prompt recovered from conversation history.**

````text
I want to build a premium AI-powered GitHub Code Reviewer application called **EQ AI Code Reviewer**.

The application is designed to help software engineers, quality engineers and technical leads assess pull requests using Artificial Intelligence.

The application must review code quality, identify potential risks, assess engineering standards and provide architectural recommendations. It must never automatically approve, reject or merge pull requests.

Create the initial visual foundation of the application using HTML and CSS.

### Branding and visual design

- Use Equiniti-inspired red and white branding.
- Include the official EQ logo if an authorized logo asset is available in the project. Otherwise, use a replaceable red-and-white EQ wordmark.
- Use a premium combination of deep red, white, charcoal and subtle gradients.
- Create a futuristic AI-inspired appearance with subtle glowing effects, ambient lighting and glassmorphism.
- Use elegant, professional typography.
- Include smooth shadows, rounded cards and consistent spacing.
- Make the application responsive across desktop, tablet and mobile.

### Header
Include:

- EQ logo.
- Application name: EQ AI Code Reviewer.
- Subtitle: Intelligent Engineering Quality.
- An animated AI-inspired icon.
- A professional header with subtle visual effects.

### Hero section
Display the headline:

"Review Smarter. Engineer Better."

Include a short description explaining how AI helps identify code quality issues, security risks and architectural improvements.

### Footer
Include:

- EQ AI Code Reviewer.
- AI-powered engineering quality assessment.
- Training prototype.
- Disclaimer: AI-generated recommendations require human verification. This application does not approve or merge pull requests.

### Implementation restrictions

- Use HTML and CSS only for this phase.
- Do not use Bootstrap or Tailwind.
- Do not implement JavaScript functionality.
- Do not connect to n8n.
- Do not introduce unrelated features.
- Create the necessary source files inside the current workspace.
Complete only Phase 1. Explain the files created and how I can preview the application in my browser. Stop and wait for my explicit approval before starting Phase 2.
````

### Phase 2 — Repository configuration and PR selection

**Prompt source: Verbatim user prompt recovered from conversation history.**

````text
Phase 1 is approved.

Continue implementing Phase 2 of the EQ AI Code Reviewer application.

Preserve the existing premium dark theme, EQ red-and-white branding, typography, gradients and AI-inspired visual effects.

### Layout adjustment
The current hero section occupies too much vertical space for a functional application.

Reduce it to a compact introductory banner while preserving the headline "Review Smarter. Engineer Better."

Retain the AI illustration in a smaller form.

The main code review controls should be visible without scrolling on a standard desktop screen.

### Configure Code Review
Create a professional review configuration panel containing:

- GitHub repository URL input.
- Placeholder: [https://github.com/owner/repository](https://github.com/owner/repository)
- GitHub icon.
- Fetch Pull Requests button.
- Searchable pull request selection dropdown.
- PR number and title within each dropdown option.
- Space for selected PR metadata, including author, creation date and draft status.
- Prominent Submit for AI Review button with a glowing AI-inspired icon.
- Reset button.
- Space for validation and error messages.

### AI Review Workspace
Create a spacious results workspace alongside the configuration panel.

Initially display an attractive AI-inspired waiting state with the message:

"Ready to analyse your code."

Include a short explanation of the review process:

1. Enter GitHub repository URL.
2. Fetch available pull requests.
3. Select a pull request.
4. Submit for AI review.
Reserve sufficient space for the category-wise quality scores, detailed findings, review verdict and architectural design recommendations that will be implemented in Phase 3.

### Design requirements

- Maintain the existing premium AI product appearance.
- Use a compact two-column dashboard layout.
- Allocate approximately 30% of the available width to review configuration and 70% to the results workspace on desktop.
- Stack the panels vertically on smaller screens.
- Preserve the header, footer and human verification disclaimer.
- Maintain consistent spacing, colours and typography.
- Do not introduce fake review scores or connection statuses.

### Implementation restrictions

- Do not connect to n8n yet.
- Do not implement backend communication.
- Do not introduce unrelated features.
- Preserve the approved Phase 1 branding.
- Complete only Phase 2.
Explain the changes made, open the updated application in the browser and wait for my explicit approval before starting Phase 3.
````

#### Subsequent layout and readability refinements

**Prompt source: Verbatim user prompts recovered from conversation history.** These refinements changed the earlier single-dashboard plan into two pages, then refined the desktop proportions and typography.

````text
The Phase 2 visual design is satisfactory. However, I want to make two important refinements before proceeding to Phase 3.

1. Change the application from a single-page dashboard into a two-page experience.
2. Improve typography, readability and use of screen space.
Preserve the existing EQ red-and-white branding, premium dark theme, AI-inspired animations, gradients and professional visual identity.

### Page 1 — Configure Code Review
Use index.html as the main entry page.

Create a focused, spacious review submission experience.

Include:

- Existing EQ header and application name.
- Headline: "Review Smarter. Engineer Better."
- Existing animated AI illustration.
- GitHub repository URL input.
- Fetch Pull Requests button.
- Searchable pull request selection dropdown.
- Selected PR metadata including author, creation date and draft status.
- Prominent Submit for AI Review button.
- Reset button.
- Space for actual validation and error messages.
- Existing professional footer and human verification disclaimer.
Remove the large empty AI review workspace from this page.

Use the available space effectively. The AI illustration and review configuration form can be positioned alongside each other on desktop and stacked vertically on mobile.

Make the review configuration form spacious and easy to use.

### Page 2 — AI Code Review Results
Create a separate results.html page.

Preserve the same header, footer, branding and visual theme.

Include:

- Back to Configuration button.
- Start New Review button.
- Repository name and selected PR information.
- An attractive AI analysis loading state.
- Space for the overall quality score out of 100.
- Space for the advisory review verdict.
- Space for the executive review summary.
- Reserved sections for review statistics, category-wise quality scores, severity distribution, detailed findings, architectural design decisions, recommended tests, positive observations and review limitations.
Use the full available page width for the review results.

The detailed implementation of the results dashboard will be completed in Phase 3. For now, create only the page structure and reserved sections.

### Navigation
When the user submits a review, the application should eventually navigate to the results page and display a loading state while the backend processes the review.

For this phase, implement only the basic page structure and navigation necessary for visual verification.

Do not simulate a successful AI review.

Actual API communication, request state management and dynamic results rendering will be implemented in Phase 5.

### Typography and readability
Improve the typography across both pages:

- Application name: 22–24px.
- Main headline: 36–44px.
- Page headings: 26–32px.
- Section headings: 22–24px.
- Input labels: 15–16px.
- Input text: 16px.
- Button text: 15–16px.
- Supporting descriptions: 14–16px.
- Metadata: 14px.
- Footer: 12–13px.
- Avoid font sizes below 12px.
- Use comfortable line spacing.
- Improve the contrast of muted text against the dark background.
- Use input and button heights of approximately 48–52px.
- Ensure comfortable readability at 100% browser zoom.

### Implementation requirements

- Use the existing HTML and CSS technology stack.
- Reuse shared styles across both pages.
- Avoid unnecessary code duplication.
- Maintain responsive desktop, tablet and mobile layouts.
- Do not introduce frameworks or unnecessary dependencies.
- Do not connect to n8n yet.
- Do not fabricate scores, findings or review results.
- Do not implement PR approval, rejection or merge functionality.
- Preserve the existing training prototype disclaimer.
Complete only these Phase 2 refinements.

Open both pages in the browser for visual verification, explain the changes made and wait for my explicit approval before starting Phase 3.
````

````text
The latest Page 1 implementation has introduced a layout regression. The headline is excessively large, other fonts remain too small, and the configuration form is pushed below the fold.

Correct the existing implementation without changing the approved branding or two-page architecture.

### 1. Desktop layout
Create a balanced two-column layout on index.html.

Left column — 45%:

- Headline: Review Smarter. Engineer Better.
- Short application description.
- Existing animated AI illustration, centred and appropriately sized.
- AI-powered perspective and human-led decisions message.
Right column — 55%:

- A professional review configuration card.
- GitHub repository URL input.
- Fetch Pull Requests button.
- Searchable PR selection.
- Selected PR metadata.
- Submit for AI Review button.
- Reset button.
Both columns must appear side by side on desktop, not vertically stacked.

The complete review configuration form, including the Submit button, should ideally be visible without scrolling at a 1440 × 900 desktop viewport.

### 2. Correct typography
Use the following explicit font sizes:

- Application name: 24px.
- Header subtitle: 15px.
- Main headline: 42px maximum.
- Configuration heading: 28px.
- Body descriptions: 17px.
- Input labels: 16px.
- Input text and placeholders: 16px.
- Button text: 16px, semibold.
- Selected PR metadata: 15px.
- Supporting instructions: 14px.
- Footer: 13px.
Do not make the headline larger than 42px on desktop.

Set the base body font size to 16px.

Inspect existing CSS selectors, inherited font sizes, media queries and conflicting style declarations. Remove or correct any rules overriding these typography requirements.

Verify actual computed font sizes in the browser rather than only checking CSS declarations.

### 3. Spacing and readability

- Input fields and buttons should be approximately 50px high.
- Use comfortable line spacing.
- Improve contrast for supporting text.
- Use consistent card padding of approximately 24–32px.
- Remove excessive whitespace.
- Do not stretch the configuration form across the entire screen.
- Do not shrink fonts merely to fit the viewport.
- Do not use CSS zoom or scale transformations to resize the page.

### 4. Responsive behaviour
Maintain the two-column layout on desktop and stack the columns on smaller screens.

On mobile, prioritise the review configuration form over decorative illustrations.

### 5. Restrictions

- Preserve the EQ red-and-white branding and premium dark theme.
- Preserve results.html as the separate results page.
- Do not implement backend communication.
- Do not introduce additional functionality.
- Do not start Phase 3.
Verify the actual rendered layout at 100% browser zoom using 1440 × 900 and 1920 × 1080 desktop viewports.

Open the corrected application in the browser and wait for my approval.
````

**Requested 50/50 refinement: Reconstructed, not verbatim.** The recoverable prompt above specifies 45/55, and the current stylesheet also uses 45fr/55fr. This additional prompt reflects the 50/50 layout requested for this documentation; the available history does not contain its original wording or establish that the current source was changed to 50/50.

> Reconstructed refinement: “Use an approved, balanced 50/50 two-column desktop layout for the configuration view. Keep the introductory illustration and review configuration visually balanced; preserve all approved typography, readability, responsiveness, and the mobile stacked layout. Do not change unrelated functionality.”

### Phase 3 — Review results dashboard

**Prompt source: Reconstructed.** The archived Phase 3 user message ends mid-specification during the category requirements. The following complete prompt preserves the recoverable requirements and reconstructs the missing continuation from the phase history and implemented dashboard.

> Implement the results dashboard in `results.html` without changing the approved configuration page. Preserve EQ-inspired red-and-white branding, the premium dark theme, AI-inspired visual effects, shared header and footer, and the human-verification disclaimer. Use the full available width. Keep typography readable at 100% zoom and make the page responsive.
>
> Add Back to Configuration and Start New Review navigation. Show repository and pull-request context, including repository URL, PR number and title, author, and completion state.
>
> Create an executive summary with a prominent overall quality score out of 100 and circular indicator, an advisory verdict, a concise AI-generated summary, key risks and improvement opportunities, and the assessed-category count. The verdicts are “No Issues Identified,” “Needs Review,” and “Rework Recommended,” styled distinctly but always advisory. Do not describe a PR as approved, rejected, or merged; the final decision belongs to a human reviewer.
>
> Add metric cards for files reviewed, lines added and deleted, total findings, and files without patches. Display all 15 assessment categories in a desktop three-column, tablet two-column, and mobile one-column layout. A category card should support its name, icon, score, progress indicator, classification, justification, code evidence, and recommendation where applicable. Use the classifications 90–100 Excellent, 80–89 Good, 70–79 Improvement Recommended, 50–69 Needs Rework, 0–49 Significant Concerns, and Not Assessed for insufficient evidence. Never represent an unassessed category as zero.
>
> Include severity distribution; detailed, expandable findings with evidence and recommendations; architectural design recommendations and alternatives; positive observations; recommended tests; and review limitations. Use accessible native disclosure controls where suitable. Any sample results must be clearly labelled illustrative, not actual AI results. Do not fabricate a live review or implement backend communication in this phase.
>
> Preserve responsive behavior and the approved visual design. Verify the category count, expanded details, and desktop/tablet/mobile layouts. Complete only Phase 3 and wait for approval before continuing.

### Phase 4 — Single-page application conversion

**Prompt source: Verbatim user prompt recovered from conversation history.**

````text
Revise the existing EQ AI Code Reviewer application from a two-page architecture to a single-page application.

Preserve the existing approved visual design, typography, branding and results dashboard. Do not redesign the application from scratch.

### 1. Single-page architecture
Use index.html as the only application entry point.

Integrate the existing results.html dashboard into index.html as a separate dynamic view.

The application must support three states within the same page:

- Review configuration.
- AI analysis loading.
- Review results.
Do not navigate to results.html, open another browser tab or reload the page.

### 2. Initial configuration state
When the application opens, display the existing approved configuration layout, including:

- EQ branding and application header.
- Review Smarter. Engineer Better.
- Animated AI illustration.
- GitHub repository URL.
- Fetch Pull Requests button.
- Searchable pull request selection.
- Selected PR metadata.
- Submit for AI Review button.
- Reset button.
Keep the existing layout and font sizes unchanged.

Hide the results dashboard initially.

### 3. Loading state
When a valid review is submitted, temporarily replace the configuration view with an AI analysis loading view.

Display an animated AI illustration and the message:

"AI is analysing your pull request."

Do not display fabricated progress percentages.

### 4. Results state
Once the review is complete, hide the loading view and display the existing full-width results dashboard within index.html.

Preserve all previously implemented results sections:

- Repository and pull request information.
- Overall quality score out of 100.
- Advisory review verdict.
- Executive summary.
- Review statistics.
- All 15 category-wise quality assessments.
- Severity distribution.
- Detailed findings.
- Design decisions and architectural recommendations.
- Alternative approaches and trade-offs.
- Positive observations.
- Recommended tests.
- Review limitations.
Do not reduce font sizes or compress the results into a narrow column.

Allow vertical scrolling.

### 5. Navigation
Maintain a single shared application header and footer.

Replace page navigation with native JavaScript state management.

Back to Configuration must restore the configuration view while preserving the selected repository and pull request.

Start New Review must clear the previous review and reset the configuration form.

Scroll to the top when switching between views.

### 6. Demonstration mode
Retain the existing illustrative results for visual verification only.

Provide an explicitly labelled demonstration preview option to verify the transition between configuration, loading and results.

Do not present illustrative results as actual AI-generated findings.

Keep demonstration data separate from future live backend responses.

### 7. Restrictions

- Reuse existing HTML and CSS components.
- Use native JavaScript for view switching.
- Do not introduce React or other frameworks.
- Do not duplicate headers, footers or styles.
- Do not modify the n8n workflow.
- Do not connect to the backend yet.
- Do not introduce additional features.
- Do not delete results.html until its components have been successfully migrated and verified.
- Preserve desktop, tablet and mobile responsiveness.

### 8. Verification
Verify that the entire application works within index.html without page navigation or reload.

Verify configuration, loading, results, Back to Configuration and Start New Review states.

Confirm that the existing visual appearance and all results sections have been preserved.

Open index.html in the browser for verification.

Report the files modified and any limitations.

Stop after completing this change and wait for my approval.
````

### Phase 5A — Live GitHub pull request retrieval

**Prompt source: Verbatim user prompt recovered from conversation history.** The original sample response contained a malformed `url` example; it is retained below as historical prompt text, not treated as valid JSON.

````text
The single-page architecture is approved. Begin Phase 5A — Fetch Pull Requests integration.

Preserve the existing application design, branding, typography, layout, loading states and results dashboard.

The existing n8n workflow is already implemented and tested.

### 1. Backend configuration

The n8n webhook endpoint is:

http://localhost:5678/webhook/github_pr_reviewer

The temporary test endpoint is:

http://localhost:5678/webhook-test/github_pr_reviewer

Use the production webhook endpoint as the default and maintain a single configurable endpoint constant in app.js so that the endpoint can be changed easily.

The workflow accepts HTTP POST requests with Content-Type: application/json.

### 2. Fetch Pull Requests API

When the user enters a GitHub repository URL and clicks Fetch Pull Requests, send the following JSON request to the n8n webhook:

```json
{
  "action": "fetch_prs",
  "repositoryUrl": "https://github.com/rest-assured/rest-assured"
}
```

Use the actual repository URL entered by the user rather than a hardcoded repository.

The successful backend response has the following structure:

```json
{
  "success": true,
  "action": "fetch_prs",
  "totalPRs": 1,
  "pullRequests": [
    {
      "prNumber": 2097,
      "title": "Example pull request title",
      "author": "example-author",
      "state": "open",
      "url": " [rest-assured/rest-assured#2097](https://github.com/rest-assured/rest-assured/pull/2097)
      "createdAt": "2026-12-17T14:06:07Z",
      "updatedAt": "2026-12-17T14:06:07Z",
      "isDraft": false
    }
  ]
}
```

The example response is provided only to explain the API contract. Do not hardcode these values or use them as fallback data.

### 3. Populate pull request selection

Populate the existing searchable pull request selection using the actual backend response.

Display each pull request in the following format:

#2097 — Pull request title

Allow searching by:
- Pull request number.
- Pull request title.

When a pull request is selected, populate the existing metadata section with:
- Author.
- Created date.
- Draft status.

Retain the selected pull request number and metadata for the future review request.

### 4. Input validation

Validate the repository URL before calling the backend.

Accept HTTPS GitHub repository URLs in the following format:

https://github.com/owner/repository

Reject empty values, invalid URLs, unsupported domains and URLs pointing to individual files or pull requests.

Display clear inline validation messages.

Clear previously fetched pull requests and selected metadata whenever the repository URL changes.

### 5. Loading and success states

While fetching pull requests:
- Disable the Fetch Pull Requests button.
- Display a loading indicator.
- Display the message "Fetching pull requests..."
- Prevent duplicate requests.

After a successful response:
- Enable pull request selection.
- Display the number of available open pull requests.
- Enable Submit for AI Review only after a valid pull request is selected.

If no open pull requests are returned, display an appropriate message.

Do not fabricate pull request data.

### 6. Error handling

The backend may return an error response such as:

```json
{
  "success": false,
  "action": "fetch_prs",
  "error": {
    "code": "GITHUB_NOT_FOUND",
    "message": "Repository not found or is not accessible.",
    "statusCode": 404
  }
}
```

Handle:
- Invalid repository URLs.
- Repository not found.
- Inaccessible repositories.
- GitHub API rate limits.
- Backend unavailable.
- Network failures.
- Invalid or unexpected backend responses.
- Request timeouts.

Check both the HTTP response status and the success property in the JSON response.

Display meaningful user-friendly error messages without exposing stack traces or internal technical details.

Restore the button state after successful or failed requests.

Use safe DOM rendering for all externally supplied text. Do not insert untrusted GitHub content using innerHTML.

### 7. Local development server

Run the frontend using a local HTTP server rather than opening index.html through file://.

Prefer the following command if Python 3 is available:

python3 -m http.server 4173 --bind 127.0.0.1

The application should be accessible at:

http://127.0.0.1:4173/index.html

Do not introduce unnecessary dependencies.

### 8. Restrictions

- Do not modify the existing n8n workflow.
- Do not implement Submit for AI Review integration yet.
- Do not change the results dashboard.
- Do not modify the approved visual design.
- Do not introduce additional pages.
- Do not add unrelated functionality.
- Do not use mock pull request data as a substitute for a failed backend request.

### 9. Verification

Verify the JavaScript implementation and open the application through the local HTTP server.

If the n8n production webhook is available, test fetching pull requests from:

https://github.com/rest-assured/rest-assured

If the backend is unavailable or a CORS error occurs, report the exact problem rather than modifying the n8n workflow or fabricating a successful result.

Explain the files modified and the verification results.

Complete only Phase 5A and wait for my approval.
````

### Phase 5B — Live AI review integration

**Prompt source: Verbatim user prompt available in conversation history.**

````text
# Phase 5B — Live AI Code Review Integration
Phase 5A is complete. The application successfully communicates with the n8n production webhook, retrieves live GitHub pull requests and supports PR selection.

Implement Phase 5B using the existing application files.

## 1. Preserve existing implementation

- Preserve the approved EQ red, white and dark theme.
- Preserve the existing typography, animations, branding, header and footer.
- Preserve the single-page application architecture.
- Preserve the working Fetch Pull Requests functionality.
- Do not create a separate results HTML page.
- Do not redesign the existing configuration or results dashboard.
- Do not modify the n8n workflow.

## 2. Integrate Submit for AI Review
When the user selects a valid pull request and clicks Submit for AI Review, send a POST request to the existing production webhook:

[http://localhost:5678/webhook/github_pr_reviewer](http://localhost:5678/webhook/github_pr_reviewer)

Content-Type: application/json

Request body:

```
{
  "action": "review_pr",
  "repositoryUrl": "https://github.com/rest-assured/rest-assured",
  "prNumber": 2076
}
```
The repository URL and PR number must be dynamically obtained from the user's selection. Do not hardcode these values.

Reuse the existing API configuration and request utilities wherever possible.

## 3. Loading experience
When the review starts:

- Transition to the existing loading view within the same page.
- Display a professional animated AI processing indicator.
- Display the selected repository and PR details.
- Display the message "AI is analysing your pull request."
- Explain that the review may take some time.
- Prevent duplicate submissions.
- Use an appropriate request timeout of 120 seconds.
- Do not display fabricated progress percentages or claim that individual review stages have completed without backend confirmation.

## 4. Backend response contract
The existing n8n workflow returns the following JSON structure on success:

```
{
  "success": true,
  "action": "review_pr",
  "repositoryUrl": "https://github.com/rest-assured/rest-assured",
  "prNumber": 2076,
  "statistics": {
    "totalFiles": 2,
    "totalAdditions": 40,
    "totalDeletions": 5,
    "filesWithoutPatch": 0,
    "totalFindings": 0,
    "severityCounts": {
      "Critical": 0,
      "High": 0,
      "Medium": 0,
      "Low": 0,
      "Info": 0
    }
  },
  "review": {
    "summary": "AI-generated review summary",
    "findings": [],
    "positiveObservations": [],
    "recommendedTests": [],
    "limitations": [],
    "verdict": "No Issues Identified"
  }
}
```
Each finding can contain:

- severity
- category
- filename
- lineNumber
- title
- description
- evidence
- impact
- recommendation
- confidence
Supported advisory verdicts:

- No Issues Identified
- Needs Review
- Changes Recommended

## 5. Populate the existing results dashboard
After receiving a successful response, transition to the existing results view within the same page.

Dynamically populate:

- Repository name and URL
- PR number, title and author
- Executive summary
- Advisory review verdict
- Total files reviewed
- Lines added and deleted
- Files without patches
- Total findings
- Severity-wise finding counts
- Detailed findings
- Code evidence
- Potential impact
- Corrective recommendations
- Confidence levels
- Positive observations
- Recommended tests
- Review limitations
Use expandable finding cards for detailed information.

Group findings by severity and category.

For architectural and design guidance, display relevant recommendations from the actual findings. Do not invent additional recommendations.

When there are no findings, display "No actionable issues identified in the supplied changes."

Do not interpret this as proof that the entire repository is defect-free.

## 6. Category scores
Preserve all 15 existing assessment categories:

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
The current backend does not return numerical category scores or an overall quality score.

For now, display a dash and "Score not available" for numerical scores.

Do not generate arbitrary scores, infer 100 from zero findings or reuse illustrative demo scores.

Numerical scoring will be integrated separately in Phase 6.

## 7. Error handling
The backend may return:

```
{
  "success": false,
  "action": "review_pr",
  "error": {
    "code": "LLM_PROCESSING_ERROR",
    "message": "The AI code review could not be completed.",
    "statusCode": 502
  }
}
```
Handle:

- Backend validation errors
- Repository or PR not found
- AI processing failures
- Rate limits
- Network failures
- CORS failures
- Request timeouts
- Invalid or unexpected JSON responses
Read structured error responses even when the HTTP status is not 200.

Display clear, user-friendly error messages and provide Retry and Back to Configuration options.

Preserve the selected repository and PR when recovering from an error.

Never expose stack traces, credentials or raw internal error details.

## 8. Navigation and state management

- Back to Configuration must preserve the repository and selected PR.
- Start New Review must clear the previous results and configuration.
- Prevent outdated responses from overwriting a newer review.
- Remove illustrative preview banners and sample values when displaying real results.
- Keep demo mode separate from actual review mode.

## 9. Safety and application boundaries

- Render all external text safely to prevent XSS.
- Do not expose GitHub or Groq credentials in frontend code.
- Do not approve, reject, merge or modify GitHub pull requests.
- Clearly communicate that all AI recommendations require human verification.

## 10. Verification
Test the application using the running local server and actual n8n production webhook.

Verify:

- Successful PR selection and submission.
- Loading animation.
- Successful rendering of actual AI review results.
- Correct rendering of empty findings.
- Error handling and retry behaviour.
- Back and Start New Review navigation.
- Responsive desktop, tablet and mobile layouts.
- JavaScript syntax and browser console errors.
Do not substitute mock data if live integration fails. Report the exact blocker.

Update only the files required for Phase 5B.

After implementation, provide a summary of changes, verification results and outstanding limitations.

Stop after Phase 5B and wait for my explicit approval before proceeding to Phase 6.
````

### Phase 6C — Live numerical scoring and architectural recommendations

**Prompt source: Verbatim user prompt available in conversation history.**

````text
# Phase 6C — Live Quality Scores and Architectural Recommendations
Phase 5B is complete and working.

The n8n backend has now been enhanced to return numerical quality scores, assessment coverage and detailed architectural design decisions.

Integrate these additional fields into the existing single-page application.

## 1. Preserve the existing application

- Preserve the approved EQ branding, theme, typography and layout.
- Preserve all existing live GitHub and n8n integrations.
- Preserve the existing configuration, loading, error and results views.
- Preserve responsive behaviour.
- Do not create additional HTML pages.
- Do not modify the n8n workflow.
- Do not introduce unnecessary dependencies.
- Update only the files required for this phase.

## 2. Updated backend response contract
The existing production webhook remains unchanged:

[http://localhost:5678/webhook/github_pr_reviewer](http://localhost:5678/webhook/github_pr_reviewer)

The review response now includes the following additional fields at the root level:

```
{
  "qualityAssessment": {
    "overallScore": 84,
    "qualityRating": "Good",
    "totalCategories": 15,
    "assessedCategories": 15,
    "unassessedCategories": 0,
    "assessmentCoverage": 100
  }
}
```
The review object now includes:

```
{
  "categoryScores": [
    {
      "category": "Maintainability",
      "score": 90,
      "justification": "Code is shorter and clearer.",
      "evidence": "Removed custom thread creation.",
      "recommendation": null
    }
  ],
  "designDecisions": [
    {
      "title": "Use of default Cleaner instead of custom thread factory",
      "priority": "Recommended Improvement",
      "currentApproach": "Cleaner.create()",
      "concern": "Potential classloader leakage",
      "recommendedApproach": "Continue using the default Cleaner",
      "alternatives": [
        {
          "approach": "Use a custom thread factory",
          "advantages": ["Preserves custom thread name"],
          "disadvantages": ["Adds complexity"]
        }
      ],
      "advantages": ["Simpler code"],
      "tradeOffs": ["Loss of custom thread name"],
      "justification": "Reduces maintenance burden",
      "expectedImpact": "Improved reliability",
      "evidence": "Modified Cleaner implementation"
    }
  ]
}
```
These values are examples only. Always render actual backend response values.

## 3. Overall quality score
Update the existing circular score indicator to display:

- Actual overallScore out of 100.
- Actual qualityRating.
- Assessed category count.
- Unassessed category count.
- Assessment coverage percentage.
Use the following scoring thresholds consistently:

- 90–100: Excellent
- 80–89: Good
- 70–79: Improvement Recommended
- 50–69: Needs Rework
- 0–49: Significant Concerns
- Null: Not Assessed
Use appropriate colours consistent with the existing design.

Animate the score indicator when results are displayed.

Do not recalculate the overall score in the frontend. Use the backend-calculated value.

Keep the quality rating separate from the advisory review verdict.

A high score must not visually override a critical or high-severity finding.

Clearly state that the overall score represents the average of assessed categories and is not proof of repository-wide quality.

## 4. Category-wise quality assessment
Populate all 15 existing category cards using review.categoryScores.

Each category card must display:

- Category name.
- Actual numerical score out of 100.
- Colour-coded progress bar.
- Quality classification.
- Assessment justification.
- Supporting evidence, when available.
- Recommended improvement, when available.
Use expandable sections where appropriate to avoid excessive visual clutter.

Preserve the existing responsive three-column, two-column and single-column layouts.

When a category score is null:

- Display "Not assessed".
- Display the actual justification explaining why.
- Do not display a numerical score.
- Do not classify the category as failed.
A numerical score of zero is valid and must be displayed correctly.

Distinguish between an unassessed category and a category score that is unavailable because the backend response is missing.

## 5. Assessment coverage
Display a clear statement such as:

"3 of 15 categories assessed — 20% assessment coverage."

Use the actual backend values.

Explain that assessment coverage represents the proportion of categories assigned numerical scores, not source-code coverage, test coverage or repository coverage.

## 6. Design Decisions and Architectural Recommendations
Replace the existing finding-based architectural recommendation presentation with the actual review.designDecisions array.

For each design decision, display:

- Decision title.
- Priority.
- Current implementation approach.
- Identified concern.
- Recommended approach.
- Justification.
- Supporting evidence.
- Expected engineering impact.
- Advantages.
- Trade-offs.
- Alternative approaches.
For each alternative approach, display its advantages and disadvantages.

Use professional expandable cards and a clear comparison layout.

Supported priorities:

- Necessary Corrective Change
- Recommended Improvement
- Optional Enhancement
Do not generate or infer additional design recommendations in the frontend.

If designDecisions is empty, display:

"No additional architectural recommendations were identified from the supplied changes."

Preserve corrective recommendations in the detailed findings section.

## 7. Remove outdated placeholders
For successful responses containing qualityAssessment and categoryScores:

- Remove the "Category scores not available" message.
- Remove the old numerical score limitation message.
- Remove outdated finding-based architecture labels.
- Remove all illustrative scores and demo content from live results.
Preserve genuine review limitations returned by the backend.

If the new response fields are missing or malformed, handle the situation gracefully without fabricating values or crashing.

## 8. Safety and accessibility

- Render external text and code evidence safely.
- Preserve keyboard accessibility for expandable cards.
- Ensure score classifications are understandable without relying solely on colour.
- Do not expose credentials or internal error details.
- Preserve the advisory disclaimer.
- Do not introduce PR approval, rejection or merge functionality.

## 9. Verification
Test using the live production webhook and existing local application server.

Verify:

- Actual overall score rendering.
- Actual quality rating.
- All 15 category cards.
- Correct category progress bars.
- Justifications and supporting evidence.
- Null category score handling.
- Zero score handling.
- Assessment coverage.
- Detailed architectural decisions.
- Alternative approach comparisons.
- Empty designDecisions handling.
- Existing findings and severity distribution.
- Error handling and navigation.
- Desktop, tablet and mobile responsiveness.
- No browser console errors.
Use PR #2076 from rest-assured/rest-assured to test a small dependency change if it is still available.

Use another suitable small PR to test architectural recommendations if available.

If a particular scenario cannot be reproduced through a live PR, use an isolated test fixture and explicitly report that it was a fixture-based test.

Do not present fixture data as a live AI review.

Do not hardcode expected scores because LLM-generated assessments may vary between executions.

## 10. Completion
Provide a summary of:

- Files modified.
- Features implemented.
- Live verification results.
- Fixture-based verification results.
- Outstanding limitations.
Stop after Phase 6C and wait for my approval before proceeding to Phase 7.
````

## 4. API integration contract

The frontend uses the production webhook:

[http://localhost:5678/webhook/github_pr_reviewer](http://localhost:5678/webhook/github_pr_reviewer)

Both actions use `POST` with `Content-Type: application/json`. The frontend sends dynamic repository and PR values; the examples below are illustrative schema examples only and are not claims about a live review.

### Fetch pull requests

Request:

```json
{
  "action": "fetch_prs",
  "repositoryUrl": "https://github.com/owner/repository"
}
```

Successful response:

```json
{
  "success": true,
  "action": "fetch_prs",
  "totalPRs": 1,
  "pullRequests": [
    {
      "prNumber": 123,
      "title": "Illustrative pull request title",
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

The frontend validates the response, presents open PRs as searchable choices, and uses the selected PR metadata for the review request. A representative error response is:

```json
{
  "success": false,
  "action": "fetch_prs",
  "error": {
    "code": "GITHUB_NOT_FOUND",
    "message": "Repository not found or is not accessible.",
    "statusCode": 404
  }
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

Successful response example:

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
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Security",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Performance",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Maintainability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Reusability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Portability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Reliability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Scalability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Error Handling",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Testability",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Test Coverage",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Coding Standards",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Design Principles",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Compatibility",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      },
      {
        "category": "Documentation",
        "score": null,
        "justification": "Insufficient evidence in the supplied changes.",
        "evidence": "",
        "recommendation": null
      }
    ],
    "designDecisions": []
  }
}
```

The response above is illustrative and does not represent an actual review. In the application contract, the core review fields, statistics, finding counts, and supported verdict are validated. `qualityAssessment`, `review.categoryScores`, and `review.designDecisions` are handled as optional assessment data; absent or malformed optional fields are displayed as unavailable rather than replaced with invented values. A `null` score means not assessed, while numeric zero remains a valid score.

The supported verdict values are `No Issues Identified`, `Needs Review`, and `Changes Recommended`. Finding severities are `Critical`, `High`, `Medium`, `Low`, and `Info`. Design-decision priorities are `Necessary Corrective Change`, `Recommended Improvement`, and `Optional Enhancement`.

The application renders backend and GitHub text as text content, not executable HTML. Credentials belong in backend-managed configuration and must not be included in the frontend.

## 5. Development approach

- **Incremental implementation:** Deliver a bounded phase at a time, retaining the approved foundation while adding one capability.
- **Human approval between phases:** Pause after each phase for user review and explicit approval before starting the next.
- **Preserve approved functionality:** Avoid redesigning accepted branding, layout, or working integrations unless the phase explicitly requests a change.
- **Separate frontend and backend responsibilities:** Keep browser UI, request state, and safe rendering in the frontend; keep GitHub credentials, LLM invocation, response validation, and score calculation in n8n.
- **Live integration verification:** Use the production webhook when available and report network, CORS, provider, or workflow errors rather than disguising them.
- **Isolated fixture testing:** Use clearly identified fixtures for rendering states that cannot reliably be generated by a live review; never pass fixture content off as AI output.
- **Avoid fabricated review results:** Do not create fallback PRs, findings, or scores to make a failed integration look successful.
- **Controlled scope:** Make only phase-requested changes and defer optional enhancements to a future phase.

## 6. Documentation accuracy

- The Phase 1, Phase 2, Phase 4, Phase 5A, Phase 5B, and Phase 6C prompts above are reproduced from available conversation history.
- Phase 3's archived prompt ends during the category-assessment requirements. Its complete prompt above is reconstructed from the recoverable requirements and implementation history; it is not presented as verbatim.
- The retrieved Phase 2 refinement prompt specifies a 45/55 desktop layout, and the current `styles.css` uses 45fr/55fr. The 50/50 note is explicitly reconstructed from the instruction for this document; the available source does not establish that the application was changed to 50/50.
- The Phase 5A archived sample response contained a malformed `url` line. The contract example in Section 4 is valid JSON and illustrative; it does not alter the historical prompt.
- Prompt examples and API schema examples are not claims that those exact values were returned in a live review.
- No API keys, credentials, or confidential organisation identifiers are included.
- Branding is described as EQ-inspired and the application as an independent training prototype, not an official Equiniti product.
