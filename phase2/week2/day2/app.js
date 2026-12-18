const N8N_WEBHOOK_ENDPOINT = "http://localhost:5678/webhook/github_pr_reviewer";
const FETCH_TIMEOUT_MS = 20000;
const REVIEW_TIMEOUT_MS = 120000;

const form = document.querySelector("#review-form");
const formMessage = document.querySelector(".form-message");
const repositoryInput = document.querySelector("#repository-url");
const fetchButton = document.querySelector("#fetch-prs-button");
const fetchButtonLabel = document.querySelector("#fetch-button-label");
const fetchIcon = document.querySelector(".fetch-icon");
const fetchSpinner = document.querySelector(".fetch-spinner");
const fetchStatus = document.querySelector("#fetch-status");
const pullRequestInput = document.querySelector("#pull-request");
const pullRequestOptions = document.querySelector("#pull-request-options");
const selectedPullRequestState = document.querySelector("#selected-pr-state");
const authorMetadata = document.querySelector("#pr-author");
const createdMetadata = document.querySelector("#pr-created");
const draftMetadata = document.querySelector("#pr-draft-status");
const submitReviewButton = document.querySelector("#submit-review-button");
const demoPreviewButton = document.querySelector("#demo-preview-button");
const loadingDescription = document.querySelector("#loading-description");
const loadingRepository = document.querySelector("#loading-repository");
const loadingPullRequest = document.querySelector("#loading-pull-request");
const reviewLoadingState = document.querySelector("#review-loading-state");
const reviewErrorPanel = document.querySelector("#review-error-panel");
const reviewErrorMessage = document.querySelector("#review-error-message");
const retryReviewButton = document.querySelector("#retry-review-button");
const views = {
  configuration: document.querySelector("#configuration-view"),
  loading: document.querySelector("#loading-view"),
  results: document.querySelector("#results-view"),
};
const resultsMain = document.querySelector("#results-view .results-main");
const demoBanner = resultsMain.querySelector(".demo-banner");
const demoResults = resultsMain.querySelector("#illustrative-preview");

const initialFormMessage = "Validation and review error messages will appear here.";
const viewTitles = {
  configuration: "EQ AI Code Reviewer — Configure Code Review",
  loading: "EQ AI Code Reviewer — AI Analysis",
  results: "EQ AI Code Reviewer — AI Code Review Results",
};

let transitionTimer;
let fetchSequence = 0;
let fetchController;
let fetchTimeout;
let isFetching = false;
let fetchedRepositoryUrl;
let repositoryChangedSinceFetch = false;
let pullRequests = [];
let selectedPullRequest;
let reviewSequence = 0;
let reviewController;
let reviewTimeout;
let isReviewing = false;
let liveReviewResults;

class PullRequestFetchError extends Error {}
class ReviewRequestError extends Error {}

function showView(name) {
  for (const [viewName, element] of Object.entries(views)) {
    element.hidden = viewName !== name;
  }

  document.body.classList.toggle("showing-results", name === "results");
  document.title = viewTitles[name];
  window.scrollTo({ top: 0, behavior: "auto" });
  views[name].focus({ preventScroll: true });
}

function clearTransition() {
  window.clearTimeout(transitionTimer);
  transitionTimer = undefined;
}

function setFetchMessage(message, kind = "") {
  fetchStatus.textContent = message;
  fetchStatus.className = `fetch-status${kind ? ` is-${kind}` : ""}`;
}

function setFetchLoading(loading) {
  fetchButton.disabled = loading;
  fetchButtonLabel.textContent = loading ? "Fetching..." : "Fetch Pull Requests";
  fetchIcon.hidden = loading;
  fetchSpinner.hidden = !loading;
}

function updateSelectedPullRequest(pullRequest) {
  selectedPullRequest = pullRequest;
  submitReviewButton.disabled = isReviewing || !pullRequest;
  selectedPullRequestState.textContent = pullRequest ? "Selected" : "Not selected";
  selectedPullRequestState.classList.toggle("is-selected", Boolean(pullRequest));
  authorMetadata.textContent = pullRequest ? pullRequest.author : "—";
  createdMetadata.textContent = pullRequest ? formatCreatedDate(pullRequest.createdAt) : "—";
  draftMetadata.textContent = pullRequest
    ? pullRequest.isDraft
      ? "Draft"
      : "Not a draft"
    : "—";
}

function clearFetchedPullRequests() {
  pullRequests = [];
  fetchedRepositoryUrl = undefined;
  pullRequestOptions.replaceChildren();
  pullRequestInput.value = "";
  pullRequestInput.disabled = true;
  updateSelectedPullRequest(undefined);
}

function cancelFetch() {
  if (!fetchController) {
    return;
  }

  fetchSequence += 1;
  fetchController.abort();
  fetchController = undefined;
  window.clearTimeout(fetchTimeout);
  fetchTimeout = undefined;
  isFetching = false;
  setFetchLoading(false);
}

function validateRepositoryUrl(value) {
  const repositoryUrl = value.trim();
  if (!repositoryUrl) {
    return { error: "Enter a GitHub repository URL." };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(repositoryUrl);
  } catch {
    return { error: "Enter a valid GitHub repository URL." };
  }

  if (parsedUrl.protocol !== "https:") {
    return { error: "Use an HTTPS GitHub repository URL." };
  }

  if (parsedUrl.hostname !== "github.com" || parsedUrl.port || parsedUrl.username || parsedUrl.password) {
    return { error: "Use a repository hosted on github.com." };
  }

  if (parsedUrl.search || parsedUrl.hash || !/^\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/.test(parsedUrl.pathname)) {
    return { error: "Enter a repository URL in the format https://github.com/owner/repository." };
  }

  return { repositoryUrl };
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function postWebhookRequest(body, signal) {
  const response = await fetch(N8N_WEBHOOK_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  try {
    return { response, payload: await response.json(), isJson: true };
  } catch {
    return { response, payload: undefined, isJson: false };
  }
}

function validDate(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function validatePullRequestResponse(payload) {
  if (
    !isRecord(payload) ||
    payload.action !== "fetch_prs" ||
    !Number.isSafeInteger(payload.totalPRs) ||
    payload.totalPRs < 0 ||
    !Array.isArray(payload.pullRequests)
  ) {
    throw new PullRequestFetchError("The review service returned an unexpected response. Please try again.");
  }

  return payload.pullRequests.map((pullRequest) => {
    if (
      !isRecord(pullRequest) ||
      !Number.isSafeInteger(pullRequest.prNumber) ||
      pullRequest.prNumber < 1 ||
      typeof pullRequest.title !== "string" ||
      !pullRequest.title.trim() ||
      typeof pullRequest.author !== "string" ||
      !pullRequest.author.trim() ||
      typeof pullRequest.state !== "string" ||
      !["open", "closed"].includes(pullRequest.state.toLowerCase()) ||
      typeof pullRequest.url !== "string" ||
      !pullRequest.url.trim() ||
      !validDate(pullRequest.createdAt) ||
      !validDate(pullRequest.updatedAt) ||
      typeof pullRequest.isDraft !== "boolean"
    ) {
      throw new PullRequestFetchError("The review service returned incomplete pull request data. Please try again.");
    }

    return {
      prNumber: pullRequest.prNumber,
      title: pullRequest.title.trim(),
      author: pullRequest.author.trim(),
      state: pullRequest.state.toLowerCase(),
      url: pullRequest.url,
      createdAt: pullRequest.createdAt,
      updatedAt: pullRequest.updatedAt,
      isDraft: pullRequest.isDraft,
    };
  });
}

function formatCreatedDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatPullRequestOption(pullRequest) {
  return `#${pullRequest.prNumber} — ${pullRequest.title}`;
}

function populatePullRequestOptions(availablePullRequests) {
  const options = document.createDocumentFragment();

  for (const pullRequest of availablePullRequests) {
    const option = document.createElement("option");
    option.value = formatPullRequestOption(pullRequest);
    option.label = option.value;
    options.append(option);
  }

  pullRequestOptions.replaceChildren(options);
  pullRequestInput.disabled = availablePullRequests.length === 0;
}

function backendErrorMessage(response, payload, action = "fetch_prs") {
  const error = isRecord(payload?.error) ? payload.error : {};
  const code = typeof error.code === "string" ? error.code.toUpperCase() : "";
  const errorStatus = Number.isInteger(error.statusCode) ? error.statusCode : 0;
  const status = response.status >= 400 ? response.status : errorStatus || response.status;
  const serviceMessage = typeof payload?.message === "string" ? payload.message : "";

  if (code === "GITHUB_NOT_FOUND") {
    return "Repository not found or is not accessible.";
  }
  if (code.includes("PR_NOT_FOUND") || code.includes("PULL_REQUEST_NOT_FOUND")) {
    return "The selected pull request was not found or is no longer accessible. Fetch pull requests again.";
  }
  if (action === "review_pr" && code === "LLM_PROCESSING_ERROR") {
    return "The AI review could not be completed. Retry the review or try again later.";
  }
  if (status === 404 && /webhook.{0,80}(not registered|not active)/i.test(serviceMessage)) {
    return "The review webhook is not registered or active. Check that the n8n workflow is active.";
  }
  if (status === 404) {
    return "Repository not found or is not accessible, or the review webhook is unavailable.";
  }
  if (code.includes("RATE_LIMIT")) {
    if (code.includes("LLM") || code.includes("AI") || code.includes("MODEL")) {
      return "The AI review service is rate limited. Please try again later.";
    }
    return action === "review_pr"
      ? "The review service rate limit has been reached. Please try again later."
      : "GitHub API rate limit reached. Try again later.";
  }
  if (status === 429) {
    return action === "review_pr"
      ? "The review service or GitHub API rate limit has been reached. Please try again later."
      : "GitHub API rate limit reached. Try again later.";
  }
  if (status === 403) {
    return "GitHub denied access or reached an API limit. Check repository access and try again later.";
  }
  if (status === 401) {
    return "The connected service cannot access this repository. Check its permissions.";
  }
  if (status === 400 || status === 422) {
    return action === "review_pr"
      ? "The review request could not be validated. Check the repository and pull request, then retry."
      : "The repository request could not be validated. Check the URL and try again.";
  }
  if (status >= 500) {
    return action === "review_pr"
      ? "The review service could not complete this request. Retry or try again later."
      : "The review service is unavailable. Please try again later.";
  }

  return action === "review_pr"
    ? "Unable to complete the AI review. Check repository access and try again."
    : "Unable to fetch pull requests. Check repository access and try again.";
}

async function fetchPullRequests() {
  if (isFetching) {
    return;
  }

  const validation = validateRepositoryUrl(repositoryInput.value);
  if (validation.error) {
    repositoryInput.setAttribute("aria-invalid", "true");
    setFetchMessage(validation.error, "error");
    repositoryInput.focus();
    return;
  }

  repositoryInput.removeAttribute("aria-invalid");
  cancelFetch();
  clearFetchedPullRequests();
  formMessage.textContent = initialFormMessage;
  setFetchMessage("Fetching pull requests...");
  isFetching = true;
  setFetchLoading(true);

  const requestId = ++fetchSequence;
  const controller = new AbortController();
  fetchController = controller;
  let timedOut = false;
  fetchTimeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  try {
    let result;
    try {
      result = await postWebhookRequest(
        {
          action: "fetch_prs",
          repositoryUrl: validation.repositoryUrl,
        },
        controller.signal,
      );
    } catch (error) {
      if (requestId !== fetchSequence) {
        return;
      }
      if (timedOut) {
        throw new PullRequestFetchError("The request timed out. Check the service and try again.");
      }
      if (error?.name === "AbortError") {
        throw new PullRequestFetchError("The request was cancelled. Please try again.");
      }
      throw new PullRequestFetchError(
        "Unable to reach the review service. Check that n8n is running and allows requests from this page (CORS).",
      );
    }

    if (requestId !== fetchSequence) {
      return;
    }

    const { response, payload, isJson } = result;
    if (!isJson) {
      if (timedOut) {
        throw new PullRequestFetchError("The request timed out. Check the service and try again.");
      }
      if (!response.ok) {
        throw new PullRequestFetchError(backendErrorMessage(response, undefined));
      }
      throw new PullRequestFetchError("The review service returned an unreadable response. Please try again.");
    }

    if (!response.ok || !isRecord(payload) || payload.success !== true) {
      throw new PullRequestFetchError(backendErrorMessage(response, payload));
    }

    const returnedPullRequests = validatePullRequestResponse(payload);
    pullRequests = returnedPullRequests.filter((pullRequest) => pullRequest.state === "open");
    fetchedRepositoryUrl = validation.repositoryUrl;
    repositoryChangedSinceFetch = false;
    populatePullRequestOptions(pullRequests);

    if (pullRequests.length === 0) {
      setFetchMessage("No open pull requests were found for this repository.", "info");
    } else {
      const count = pullRequests.length;
      setFetchMessage(
        `${count} open pull request${count === 1 ? "" : "s"} available. Select one to continue.`,
        "success",
      );
    }
  } catch (error) {
    if (requestId !== fetchSequence) {
      return;
    }

    setFetchMessage(
      error instanceof PullRequestFetchError
        ? error.message
        : "The review service returned an unexpected response. Please try again.",
      "error",
    );
  } finally {
    if (requestId === fetchSequence) {
      window.clearTimeout(fetchTimeout);
      fetchTimeout = undefined;
      fetchController = undefined;
      isFetching = false;
      setFetchLoading(false);
    }
  }
}

const REVIEW_SEVERITIES = ["Critical", "High", "Medium", "Low", "Info"];
const REVIEW_VERDICTS = ["No Issues Identified", "Needs Review", "Changes Recommended"];
const SCORE_CLASSIFICATIONS = [
  { className: "excellent", label: "Excellent", minimum: 90 },
  { className: "good", label: "Good", minimum: 80 },
  { className: "improve", label: "Improvement Recommended", minimum: 70 },
  { className: "rework", label: "Needs Rework", minimum: 50 },
  { className: "concern", label: "Significant Concerns", minimum: 0 },
];

function scoreClassification(score) {
  if (!isValidScore(score)) return undefined;
  return SCORE_CLASSIFICATIONS.find((classification) => score >= classification.minimum);
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function normalizeOptionalText(value) {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
  }
  return value.trim();
}

function responseText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function responseTextList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean) : [];
}

function isValidScore(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

function normalizeQualityAssessment(value) {
  if (!isRecord(value)) return undefined;

  const nonNegativeCount = (candidate) =>
    Number.isSafeInteger(candidate) && candidate >= 0 ? candidate : undefined;
  const coverage =
    typeof value.assessmentCoverage === "number" &&
    Number.isFinite(value.assessmentCoverage) &&
    value.assessmentCoverage >= 0 &&
    value.assessmentCoverage <= 100
      ? value.assessmentCoverage
      : undefined;

  return {
    overallScore:
      value.overallScore === null ? null : isValidScore(value.overallScore) ? value.overallScore : undefined,
    qualityRating: responseText(value.qualityRating),
    totalCategories: nonNegativeCount(value.totalCategories),
    assessedCategories: nonNegativeCount(value.assessedCategories),
    unassessedCategories: nonNegativeCount(value.unassessedCategories),
    assessmentCoverage: coverage,
  };
}

function normalizeCategoryScores(value) {
  if (!Array.isArray(value)) {
    return { available: false, items: [] };
  }

  const items = value.flatMap((item) => {
    if (!isRecord(item) || !responseText(item.category)) return [];

    return [{
      category: responseText(item.category),
      score: item.score === null ? null : isValidScore(item.score) ? item.score : undefined,
      justification: responseText(item.justification),
      evidence: responseText(item.evidence),
      recommendation: responseText(item.recommendation),
    }];
  });

  return { available: true, items };
}

function normalizeDesignDecisions(value) {
  if (!Array.isArray(value)) {
    return { available: false, malformed: false, items: [] };
  }

  const items = value.flatMap((item) => {
    if (!isRecord(item) || !responseText(item.title)) return [];

    const alternatives = Array.isArray(item.alternatives)
      ? item.alternatives.flatMap((alternative) => {
          if (!isRecord(alternative) || !responseText(alternative.approach)) return [];
          return [{
            approach: responseText(alternative.approach),
            advantages: responseTextList(alternative.advantages),
            disadvantages: responseTextList(alternative.disadvantages),
          }];
        })
      : [];

    return [{
      title: responseText(item.title),
      priority: responseText(item.priority),
      currentApproach: responseText(item.currentApproach),
      concern: responseText(item.concern),
      recommendedApproach: responseText(item.recommendedApproach),
      alternatives,
      advantages: responseTextList(item.advantages),
      tradeOffs: responseTextList(item.tradeOffs),
      justification: responseText(item.justification),
      expectedImpact: responseText(item.expectedImpact),
      evidence: responseText(item.evidence),
    }];
  });

  return { available: true, malformed: items.length !== value.length, items };
}

function normalizeReviewFinding(finding) {
  if (!isRecord(finding)) {
    throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
  }

  const severity = REVIEW_SEVERITIES.find(
    (candidate) => candidate.toLowerCase() === String(finding.severity).toLowerCase(),
  );
  const category = normalizeOptionalText(finding.category);
  const title = normalizeOptionalText(finding.title);
  const filename = normalizeOptionalText(finding.filename);
  let lineNumber = "";

  if (finding.lineNumber !== undefined && finding.lineNumber !== null) {
    if (Number.isSafeInteger(finding.lineNumber) && finding.lineNumber > 0) {
      lineNumber = String(finding.lineNumber);
    } else if (typeof finding.lineNumber === "string" && /^[1-9]\d*$/.test(finding.lineNumber)) {
      lineNumber = finding.lineNumber;
    } else {
      throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
    }
  }

  if (!severity || !category || !title) {
    throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
  }

  return {
    severity,
    category,
    filename,
    lineNumber,
    title,
    description: normalizeOptionalText(finding.description),
    evidence: normalizeOptionalText(finding.evidence),
    impact: normalizeOptionalText(finding.impact),
    recommendation: normalizeOptionalText(finding.recommendation),
    confidence: normalizeOptionalText(finding.confidence),
  };
}

function repositoryKey(value) {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return "";
  }
}

function normalizeReviewResponse(payload, repositoryUrl, pullRequest) {
  if (
    !isRecord(payload) ||
    payload.success !== true ||
    payload.action !== "review_pr" ||
    typeof payload.repositoryUrl !== "string" ||
    repositoryKey(payload.repositoryUrl) !== repositoryKey(repositoryUrl) ||
    payload.prNumber !== pullRequest.prNumber ||
    !isRecord(payload.statistics) ||
    !isRecord(payload.statistics.severityCounts) ||
    !isRecord(payload.review) ||
    !REVIEW_VERDICTS.includes(payload.review.verdict) ||
    typeof payload.review.summary !== "string" ||
    !Array.isArray(payload.review.findings) ||
    !Array.isArray(payload.review.positiveObservations) ||
    !Array.isArray(payload.review.recommendedTests) ||
    !Array.isArray(payload.review.limitations)
  ) {
    throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
  }

  const statistics = {
    totalFiles: payload.statistics.totalFiles,
    totalAdditions: payload.statistics.totalAdditions,
    totalDeletions: payload.statistics.totalDeletions,
    filesWithoutPatch: payload.statistics.filesWithoutPatch,
    totalFindings: payload.statistics.totalFindings,
    severityCounts: {},
  };

  if (
    !isNonNegativeInteger(statistics.totalFiles) ||
    !isNonNegativeInteger(statistics.totalAdditions) ||
    !isNonNegativeInteger(statistics.totalDeletions) ||
    !isNonNegativeInteger(statistics.filesWithoutPatch) ||
    !isNonNegativeInteger(statistics.totalFindings)
  ) {
    throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
  }

  for (const severity of REVIEW_SEVERITIES) {
    const count = payload.statistics.severityCounts[severity];
    if (!isNonNegativeInteger(count)) {
      throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
    }
    statistics.severityCounts[severity] = count;
  }

  const findings = payload.review.findings.map(normalizeReviewFinding);
  const severityTotal = REVIEW_SEVERITIES.reduce(
    (total, severity) => total + statistics.severityCounts[severity],
    0,
  );
  if (findings.length !== statistics.totalFindings || severityTotal !== statistics.totalFindings) {
    throw new ReviewRequestError("The review service returned inconsistent finding totals. Please retry.");
  }

  const normalizeTextList = (items) =>
    items.map((item) => {
      if (typeof item !== "string") {
        throw new ReviewRequestError("The review service returned an unexpected response. Please retry.");
      }
      return item.trim();
    }).filter(Boolean);
  const categoryScores = normalizeCategoryScores(payload.review.categoryScores);
  const designDecisions = normalizeDesignDecisions(payload.review.designDecisions);

  return {
    repositoryUrl: payload.repositoryUrl,
    prNumber: payload.prNumber,
    statistics,
    qualityAssessment: normalizeQualityAssessment(payload.qualityAssessment),
    review: {
      summary: payload.review.summary.trim(),
      verdict: payload.review.verdict,
      findings,
      positiveObservations: normalizeTextList(payload.review.positiveObservations),
      recommendedTests: normalizeTextList(payload.review.recommendedTests),
      limitations: normalizeTextList(payload.review.limitations),
      categoryScoresAvailable: categoryScores.available,
      categoryScores: categoryScores.items,
      designDecisionsAvailable: designDecisions.available,
      designDecisionsMalformed: designDecisions.malformed,
      designDecisions: designDecisions.items,
    },
  };
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text;
  return element;
}

function replaceTextList(list, items, emptyMessage) {
  list.replaceChildren();
  const values = items.length ? items : [emptyMessage];
  for (const item of values) {
    list.append(createTextElement("li", "", item));
  }
}

function createLabeledParagraph(label, text) {
  const paragraph = document.createElement("p");
  const strong = createTextElement("strong", "", `${label}:`);
  paragraph.append(strong, document.createTextNode(` ${text}`));
  return paragraph;
}

function createCodeEvidence(text) {
  const pre = document.createElement("pre");
  const code = document.createElement("code");
  code.textContent = text;
  pre.append(code);
  return pre;
}

function createFindingCard(finding) {
  const details = createTextElement("details", `finding-card severity-${finding.severity.toLowerCase()}`, "");
  const summary = document.createElement("summary");
  summary.append(createTextElement("span", "finding-severity", finding.severity));

  const summaryCopy = document.createElement("span");
  summaryCopy.className = "finding-summary-copy";
  summaryCopy.append(
    createTextElement("strong", "", finding.title),
    createTextElement(
      "small",
      "",
      `${finding.category}${finding.filename ? ` · ${finding.filename}` : ""}${finding.lineNumber ? `:${finding.lineNumber}` : ""}`,
    ),
  );
  summary.append(summaryCopy, createTextElement("span", "finding-chevron", ""));
  summary.lastElementChild.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "finding-detail";
  const meta = document.createElement("div");
  meta.className = "finding-meta";
  meta.append(
    createLabeledParagraph("Category", finding.category),
    createLabeledParagraph("Confidence", finding.confidence || "Not provided"),
  );
  content.append(meta);

  if (finding.description) content.append(createLabeledParagraph("Description", finding.description));
  if (finding.evidence) {
    content.append(createLabeledParagraph("Code evidence", ""));
    content.append(createCodeEvidence(finding.evidence));
  }
  if (finding.impact) content.append(createLabeledParagraph("Potential impact", finding.impact));
  if (finding.recommendation) {
    content.append(createLabeledParagraph("Recommended corrective action", finding.recommendation));
  }

  details.append(summary, content);
  return details;
}

function createFindingGroups(findings) {
  const container = document.createDocumentFragment();

  for (const severity of REVIEW_SEVERITIES) {
    const severityFindings = findings.filter((finding) => finding.severity === severity);
    if (!severityFindings.length) continue;

    const severityGroup = document.createElement("section");
    severityGroup.className = `finding-severity-group severity-${severity.toLowerCase()}`;
    severityGroup.setAttribute("aria-label", `${severity} findings`);
    severityGroup.append(createTextElement("h3", "finding-severity-heading", `${severity} findings`));

    const byCategory = new Map();
    for (const finding of severityFindings) {
      const current = byCategory.get(finding.category) || [];
      current.push(finding);
      byCategory.set(finding.category, current);
    }

    for (const [category, categoryFindings] of byCategory) {
      const categoryGroup = document.createElement("section");
      categoryGroup.className = "finding-category-group";
      categoryGroup.append(createTextElement("h4", "finding-category-heading", category));
      for (const finding of categoryFindings) {
        categoryGroup.append(createFindingCard(finding));
      }
      severityGroup.append(categoryGroup);
    }

    container.append(severityGroup);
  }

  return container;
}

function createDecisionPair(fields) {
  const pair = document.createElement("div");
  pair.className = "decision-pair";
  for (const [heading, value] of fields) {
    if (!value) continue;
    const item = document.createElement("div");
    item.append(createTextElement("h3", "", heading), createTextElement("p", "", value));
    pair.append(item);
  }
  return pair.childElementCount ? pair : undefined;
}

function createDecisionPoints(title, points, className = "") {
  if (!points.length) return undefined;
  const section = document.createElement("div");
  section.className = className || "decision-points";
  section.append(createTextElement("h3", "", title));
  const list = document.createElement("ul");
  for (const point of points) list.append(createTextElement("li", "", point));
  section.append(list);
  return section;
}

function createDesignDecisionCard(decision) {
  const priorityClasses = {
    "necessary corrective change": "recommendation-corrective",
    "recommended improvement": "recommendation-improvement",
    "optional enhancement": "recommendation-optional",
  };
  const priorityClass = priorityClasses[decision.priority.toLowerCase()] || "";
  const details = createTextElement(
    "details",
    `architecture-card${priorityClass ? ` ${priorityClass}` : ""}`,
    "",
  );
  const summary = document.createElement("summary");
  summary.append(
    createTextElement("span", "recommendation-type", decision.priority || "Priority not provided"),
    createTextElement("span", "recommendation-title", decision.title),
    createTextElement("span", "finding-chevron", ""),
  );
  summary.lastElementChild.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "architecture-detail";
  const currentAndConcern = createDecisionPair([
    ["Current implementation approach", decision.currentApproach],
    ["Identified concern", decision.concern],
  ]);
  if (currentAndConcern) content.append(currentAndConcern);

  if (decision.recommendedApproach) {
    const recommendation = document.createElement("div");
    recommendation.className = "recommended-approach";
    recommendation.append(
      createTextElement("h3", "", "Recommended approach"),
      createTextElement("p", "", decision.recommendedApproach),
    );
    content.append(recommendation);
  }

  const reasoningAndImpact = createDecisionPair([
    ["Justification", decision.justification],
    ["Expected engineering impact", decision.expectedImpact],
  ]);
  if (reasoningAndImpact) content.append(reasoningAndImpact);

  const advantagesAndTradeoffs = document.createElement("div");
  advantagesAndTradeoffs.className = "decision-points-grid";
  const advantages = createDecisionPoints("Advantages", decision.advantages);
  const tradeOffs = createDecisionPoints("Trade-offs", decision.tradeOffs);
  if (advantages) advantagesAndTradeoffs.append(advantages);
  if (tradeOffs) advantagesAndTradeoffs.append(tradeOffs);
  if (advantagesAndTradeoffs.childElementCount) content.append(advantagesAndTradeoffs);

  if (decision.evidence) {
    const evidence = document.createElement("p");
    evidence.className = "architecture-evidence";
    const label = createTextElement("strong", "", "Supporting evidence: ");
    const code = createTextElement("code", "", decision.evidence);
    evidence.append(label, code);
    content.append(evidence);
  }

  if (decision.alternatives.length) {
    content.append(createTextElement("h3", "alternative-approaches-heading", "Alternative approaches"));
    const alternatives = document.createElement("div");
    alternatives.className = "approach-comparison";
    for (const alternative of decision.alternatives) {
      const article = document.createElement("article");
      article.append(createTextElement("h4", "", alternative.approach));
      const comparisons = document.createElement("div");
      comparisons.className = "alternative-pros-cons";
      const advantages = createDecisionPoints("Advantages", alternative.advantages, "alternative-points");
      const disadvantages = createDecisionPoints(
        "Disadvantages",
        alternative.disadvantages,
        "alternative-points",
      );
      if (advantages) comparisons.append(advantages);
      if (disadvantages) comparisons.append(disadvantages);
      if (comparisons.childElementCount) article.append(comparisons);
      alternatives.append(article);
    }
    content.append(alternatives);
  }

  details.append(summary, content);
  return details;
}

function renderQualityRatingAndCoverage(dashboard, assessment) {
  const scoreHero = dashboard.querySelector(".score-hero");
  const scoreGauge = scoreHero.querySelector(".score-gauge");
  const scoreValue = scoreHero.querySelector(".score-gauge-inner strong");
  const scoreUnit = scoreHero.querySelector(".score-gauge-inner span");
  const numericScore = assessment?.overallScore;
  const scoreLevel = scoreClassification(numericScore);

  for (const className of [...scoreGauge.classList]) {
    if (className.startsWith("quality-score-")) scoreGauge.classList.remove(className);
  }
  scoreGauge.classList.remove("is-animating", "score-unassessed", "score-unavailable");
  scoreGauge.style.removeProperty("--score");
  scoreGauge.style.removeProperty("--target-score");
  scoreGauge.removeAttribute("role");
  scoreGauge.removeAttribute("aria-valuemin");
  scoreGauge.removeAttribute("aria-valuemax");
  scoreGauge.removeAttribute("aria-valuenow");
  scoreGauge.removeAttribute("aria-valuetext");

  if (scoreLevel) {
    scoreGauge.classList.remove("score-unavailable");
    scoreGauge.classList.add(`quality-score-${scoreLevel.className}`);
    scoreGauge.setAttribute("role", "meter");
    scoreGauge.setAttribute("aria-valuemin", "0");
    scoreGauge.setAttribute("aria-valuemax", "100");
    scoreGauge.setAttribute("aria-valuenow", String(numericScore));
    scoreGauge.setAttribute(
      "aria-valuetext",
      `${numericScore} out of 100, ${scoreLevel.label}`,
    );
    scoreGauge.setAttribute("aria-label", "Overall quality score");
    scoreValue.textContent = String(numericScore);
    scoreUnit.textContent = "out of 100";
    scoreGauge.style.setProperty("--target-score", String(numericScore));
    requestAnimationFrame(() => {
      if (scoreGauge.isConnected) scoreGauge.classList.add("is-animating");
    });
  } else {
    scoreGauge.classList.add(numericScore === null ? "score-unassessed" : "score-unavailable");
    scoreGauge.setAttribute(
      "aria-label",
      numericScore === null ? "Overall quality score not assessed" : "Overall quality score unavailable",
    );
    scoreValue.textContent = "—";
    scoreUnit.textContent = numericScore === null ? "Not assessed" : "Score unavailable";
  }

  scoreHero.querySelector(".score-footnote").textContent =
    "Overall score represents the average of assessed categories; it is not proof of repository-wide quality.";

  scoreHero.querySelector(".quality-rating")?.remove();
  const qualityRating = document.createElement("div");
  qualityRating.className = "quality-rating";
  const ratingText = assessment?.qualityRating || "Rating unavailable";
  const ratingClassification = SCORE_CLASSIFICATIONS.find(
    (classification) => classification.label.toLowerCase() === ratingText.toLowerCase(),
  );
  const ratingStatusClass =
    ratingClassification?.className ||
    (ratingText.toLowerCase() === "not assessed" ? "unassessed" : "unavailable");
  qualityRating.append(
    createTextElement("span", "quality-rating-label", "Quality rating"),
    createTextElement(
      "strong",
      `quality-rating-value quality-rating-${ratingStatusClass}`,
      ratingText,
    ),
  );
  scoreHero.insertBefore(qualityRating, scoreHero.querySelector(".score-footnote"));

  scoreHero.querySelector(".assessment-coverage")?.remove();
  const coveragePanel = document.createElement("div");
  coveragePanel.className = "assessment-coverage";
  const categoryCountsPresent =
    Number.isSafeInteger(assessment?.totalCategories) &&
    Number.isSafeInteger(assessment?.assessedCategories) &&
    Number.isSafeInteger(assessment?.unassessedCategories);
  const hasCoverage =
    typeof assessment?.assessmentCoverage === "number" &&
    Number.isFinite(assessment.assessmentCoverage) &&
    assessment.assessmentCoverage >= 0 &&
    assessment.assessmentCoverage <= 100;

  if (categoryCountsPresent && hasCoverage) {
    coveragePanel.append(
      createTextElement(
        "p",
        "coverage-statement",
        `${assessment.assessedCategories} of ${assessment.totalCategories} categories assessed — ${assessment.assessmentCoverage}% assessment coverage.`,
      ),
      createTextElement(
        "p",
        "coverage-counts",
        `${assessment.unassessedCategories} categories not assessed.`,
      ),
    );
  } else if (categoryCountsPresent) {
    coveragePanel.append(
      createTextElement(
        "p",
        "coverage-statement",
        `${assessment.assessedCategories} of ${assessment.totalCategories} categories assessed.`,
      ),
      createTextElement(
        "p",
        "coverage-counts",
        `${assessment.unassessedCategories} categories not assessed · coverage percentage unavailable.`,
      ),
    );
  } else if (hasCoverage) {
    coveragePanel.append(
      createTextElement(
        "p",
        "coverage-statement",
        `${assessment.assessmentCoverage}% assessment coverage.`,
      ),
      createTextElement(
        "p",
        "coverage-counts",
        "Category counts unavailable.",
      ),
    );
  } else {
    coveragePanel.append(
      createTextElement(
        "p",
        "coverage-statement",
        "Assessment coverage unavailable — valid category data was not returned.",
      ),
    );
  }

  if (hasCoverage) {
    const meter = document.createElement("div");
    meter.className = "coverage-track";
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-label", "Assessment coverage");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    meter.setAttribute("aria-valuenow", String(assessment.assessmentCoverage));
    const fill = document.createElement("span");
    fill.style.width = `${assessment.assessmentCoverage}%`;
    meter.append(fill);
    coveragePanel.append(meter);
  } else {
    coveragePanel.append(
      createTextElement(
        "p",
        "coverage-statement",
        "Assessment coverage unavailable — valid category counts were not returned.",
      ),
    );
  }
  coveragePanel.append(
    createTextElement(
      "p",
      "coverage-caption",
      "Coverage measures categories assigned numerical scores, not source-code, test, or repository coverage.",
    ),
  );
  scoreHero.append(coveragePanel);

  const assessmentCount = dashboard.querySelector(".assessed-count");
  if (categoryCountsPresent) {
    assessmentCount.textContent =
      `${assessment.assessedCategories} assessed · ${assessment.unassessedCategories} not assessed`;
  } else {
    assessmentCount.textContent = "Assessment counts unavailable";
  }
}

function setCategoryScores(dashboard, review) {
  const categoryCards = dashboard.querySelectorAll(".category-card");
  if (categoryCards.length !== 15) {
    throw new ReviewRequestError("The results dashboard is incomplete. Please reload and retry.");
  }

  const scoresByCategory = new Map();
  for (const item of review.categoryScores) {
    const key = item.category.toLowerCase();
    if (!scoresByCategory.has(key)) scoresByCategory.set(key, item);
  }
  let unavailableCount = 0;

  for (const card of categoryCards) {
    const categoryName = card.querySelector(".category-title > span:last-child").textContent.trim();
    const scoreItem = scoresByCategory.get(categoryName.toLowerCase());
    const score = scoreItem?.score;
    const classification = scoreClassification(score);
    const isNotAssessed = scoreItem && score === null;
    const isUnavailable = !scoreItem || (score !== null && !classification);

    for (const className of [...card.classList]) {
      if (className.startsWith("score-")) card.classList.remove(className);
    }
    card.classList.add(
      classification
        ? `score-${classification.className}`
        : isNotAssessed
          ? "score-unassessed"
          : "score-unavailable",
    );

    const scoreLine = card.querySelector(".category-scoreline");
    scoreLine.querySelector("strong").textContent = classification ? String(score) : "—";
    scoreLine.querySelector("small").textContent = classification
      ? "/100"
      : isNotAssessed
        ? "Not assessed"
        : "Score unavailable";
    let classificationBadge = scoreLine.querySelector(".classification");
    if (!classificationBadge) {
      classificationBadge = createTextElement("span", "classification", "");
      scoreLine.append(classificationBadge);
    }
    classificationBadge.className = `classification ${
      classification?.className
        ? `classification-${classification.className}`
        : isNotAssessed
          ? "classification-unassessed"
          : "classification-unavailable"
    }`;
    classificationBadge.textContent = classification
      ? classification.label
      : isNotAssessed
        ? "Not Assessed"
        : "Score unavailable";

    const progress = card.querySelector(".category-progress");
    progress.classList.remove("progress-unassessed", "progress-unavailable");
    progress.replaceChildren();
    progress.setAttribute("aria-label", `${categoryName} score`);
    if (classification) {
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");
      progress.setAttribute("aria-valuenow", String(score));
      const fill = document.createElement("span");
      fill.style.width = `${score}%`;
      progress.append(fill);
    } else {
      progress.removeAttribute("role");
      progress.removeAttribute("aria-valuemin");
      progress.removeAttribute("aria-valuemax");
      progress.removeAttribute("aria-valuenow");
      progress.classList.add(isNotAssessed ? "progress-unassessed" : "progress-unavailable");
    }

    const teaser = scoreItem?.justification ||
      (classification
        ? `${classification.label} assessment · ${score}/100`
        : isNotAssessed
          ? "This category was not assessed."
          : "A category score was not returned by the backend.");
    card.querySelector(".category-teaser").textContent = teaser;

    const detail = card.querySelector(".category-detail");
    detail.replaceChildren();
    if (scoreItem?.justification) {
      detail.append(createLabeledParagraph("Assessment justification", scoreItem.justification));
    } else if (isNotAssessed) {
      detail.append(
        createLabeledParagraph(
          "Assessment",
          "The backend marked this category as not assessed but did not include a justification.",
        ),
      );
    } else if (isUnavailable) {
      detail.append(
        createLabeledParagraph(
          "Assessment",
          review.categoryScoresAvailable
            ? "No score entry was returned for this category."
            : "Category score data was not included in the backend response.",
        ),
      );
    } else {
      detail.append(createLabeledParagraph("Assessment", "No justification was returned for this score."));
    }
    if (scoreItem?.evidence) {
      detail.append(createLabeledParagraph("Supporting evidence", scoreItem.evidence));
    }
    if (scoreItem?.recommendation) {
      detail.append(createLabeledParagraph("Recommended improvement", scoreItem.recommendation));
    }

    if (isUnavailable) unavailableCount += 1;
  }

  dashboard.querySelector(".category-section-heading .section-note").textContent = review.categoryScoresAvailable
    ? `${review.categoryScores.length} category score entries returned`
    : "Category score data unavailable";
  const legend = dashboard.querySelector(".score-legend");
  if (unavailableCount || !review.categoryScoresAvailable) {
    legend.append(createTextElement("span", "legend-unavailable", "Score unavailable"));
  }
  legend.setAttribute(
    "aria-label",
    "Score classifications: Excellent, Good, Improvement Recommended, Needs Rework, Significant Concerns, Not Assessed, and Score unavailable",
  );
  dashboard.querySelector(".categories-section .section-description").textContent =
    review.categoryScoresAvailable
      ? "Expand a category to review its justification, supporting evidence, and recommendation."
      : "Category scores were not included in this response; unavailable scores are distinguished from categories marked not assessed.";
}

function makeLiveDashboard() {
  const dashboard = demoResults.cloneNode(true);
  dashboard.classList.remove("demo-results");
  dashboard.classList.add("live-review-results");
  dashboard.removeAttribute("data-preview-only");

  for (const element of dashboard.querySelectorAll("[id]")) {
    element.id = `live-${element.id}`;
  }
  for (const element of dashboard.querySelectorAll("[aria-labelledby]")) {
    element.setAttribute(
      "aria-labelledby",
      element
        .getAttribute("aria-labelledby")
        .split(/\s+/)
        .map((id) => `live-${id.replace(/^live-/, "")}`)
        .join(" "),
    );
  }

  dashboard.id = "live-review-results";
  return dashboard;
}

function renderLiveReviewResults(result, pullRequest) {
  liveReviewResults?.remove();
  const dashboard = makeLiveDashboard();
  const stats = result.statistics;
  const review = result.review;
  const findings = review.findings;
  const contextCards = dashboard.querySelectorAll(".context-card");
  const repositoryPath = new URL(result.repositoryUrl).pathname.split("/").filter(Boolean).join("/");

  contextCards[0].querySelector(".context-copy strong").textContent = repositoryPath;
  contextCards[0].querySelector(".repo-url").textContent = result.repositoryUrl;
  contextCards[1].querySelector(".context-copy strong").textContent =
    `#${pullRequest.prNumber} · ${pullRequest.title}`;
  contextCards[1].querySelector(".context-copy > span:last-child").textContent =
    `Author: ${pullRequest.author}`;
  const reviewStatus = dashboard.querySelector(".review-status");
  reviewStatus.replaceChildren(
    reviewStatus.querySelector("i"),
    document.createTextNode(" AI review · complete"),
  );

  const verdict = dashboard.querySelector(".verdict");
  const verdictIcon = verdict.querySelector("span");
  const verdictClass = {
    "No Issues Identified": ["verdict-no-issues", "✓"],
    "Needs Review": ["verdict-needs-review", "!"],
    "Changes Recommended": ["verdict-rework", "↻"],
  }[review.verdict];
  verdict.classList.remove("verdict-no-issues", "verdict-needs-review", "verdict-rework");
  verdict.classList.add(verdictClass[0]);
  verdict.replaceChildren(verdictIcon, document.createTextNode(` ${review.verdict}`));
  verdictIcon.textContent = verdictClass[1];
  renderQualityRatingAndCoverage(dashboard, result.qualityAssessment);

  const verdictGuidance = {
    "No Issues Identified":
      "No actionable issues were returned for the supplied changes. This does not establish that the repository is defect-free. Human verification remains important.",
    "Needs Review":
      "Potential concerns or insufficient evidence require human investigation. This advisory assessment does not make the final pull request decision.",
    "Changes Recommended":
      "The returned findings recommend corrective changes. Verify each recommendation and make the final decision as a human reviewer.",
  };
  dashboard.querySelector(".verdict-guidance").textContent = verdictGuidance[review.verdict];
  dashboard.querySelector(".executive-summary-text > p").textContent =
    review.summary || "No executive summary was provided by the review service.";

  const riskList = dashboard.querySelector(".key-opportunities > div:first-child ul");
  const risks = [...new Set(findings
    .filter((finding) => finding.severity === "Critical" || finding.severity === "High")
    .map((finding) => finding.title))];
  replaceTextList(riskList, risks, "No critical or high severity findings were returned.");
  const opportunityList = dashboard.querySelector(".key-opportunities > div:last-child ul");
  const opportunities = [...new Set(findings.map((finding) => finding.recommendation).filter(Boolean))];
  replaceTextList(opportunityList, opportunities, "No finding-based recommendations were returned.");

  dashboard.querySelector(".statistics-section .section-note").textContent = "From the review response";
  const statValues = dashboard.querySelectorAll(".stat-card strong");
  [
    stats.totalFiles,
    stats.totalAdditions,
    stats.totalDeletions,
    stats.totalFindings,
    stats.filesWithoutPatch,
  ].forEach((value, index) => {
    statValues[index].textContent = value.toLocaleString();
  });

  const severitySection = dashboard.querySelector(".severity-section");
  const severityTotal = severitySection.querySelector(".section-note");
  severityTotal.textContent = `${stats.totalFindings} finding${stats.totalFindings === 1 ? "" : "s"}`;
  const severityBar = severitySection.querySelector(".severity-bar");
  const severityValues = REVIEW_SEVERITIES.map((severity) => stats.severityCounts[severity]);
  severityBar.setAttribute(
    "aria-label",
    `Finding severity distribution: ${REVIEW_SEVERITIES.map(
      (severity, index) => `${severity} ${severityValues[index]}`,
    ).join(", ")}`,
  );
  severityBar.querySelectorAll(".severity-segment").forEach((segment, index) => {
    segment.style.flex = String(severityValues[index]);
  });
  severitySection.querySelectorAll(".severity-item strong").forEach((count, index) => {
    count.textContent = severityValues[index].toLocaleString();
  });

  setCategoryScores(dashboard, review);

  const findingsSection = dashboard.querySelector(".findings-section");
  findingsSection.querySelector(".section-description").textContent =
    "Findings returned by the AI service for the supplied pull request changes.";
  findingsSection.querySelector(".findings-total").textContent =
    `${stats.totalFindings} finding${stats.totalFindings === 1 ? "" : "s"}`;
  const findingList = findingsSection.querySelector(".finding-list");
  findingList.replaceChildren();
  findingsSection.querySelector(".empty-findings-example")?.remove();
  if (findings.length) {
    findingList.append(createFindingGroups(findings));
  } else {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-findings-state live-empty-findings";
    emptyState.append(
      createTextElement("span", "", "✓"),
    );
    emptyState.firstElementChild.setAttribute("aria-hidden", "true");
    const emptyCopy = document.createElement("div");
    emptyCopy.append(
      createTextElement("h3", "", "No actionable issues identified in the supplied changes."),
      createTextElement(
        "p",
        "",
        "This does not establish that the entire repository is defect-free. Human verification remains important.",
      ),
    );
    emptyState.append(emptyCopy);
    findingList.append(emptyState);
  }

  const architectureSection = dashboard.querySelector(".architecture-section");
  architectureSection.querySelector(".section-description").textContent =
    "Design decisions and alternatives supplied by the AI review for the submitted changes.";
  architectureSection
    .querySelectorAll(".architecture-card, .architecture-empty-note")
    .forEach((card) => card.remove());
  if (!review.designDecisionsAvailable) {
    architectureSection.querySelector(".section-note").textContent = "Design decisions unavailable";
    architectureSection.append(
      createTextElement(
        "p",
        "architecture-empty-note",
        "Architectural recommendations are unavailable because valid design decisions were not included in the response.",
      ),
    );
  } else if (review.designDecisions.length) {
    architectureSection.querySelector(".section-note").textContent =
      `${review.designDecisions.length} design decision${review.designDecisions.length === 1 ? "" : "s"}`;
    if (review.designDecisionsMalformed) {
      architectureSection.querySelector(".section-note").textContent += " · some entries unavailable";
    }
    for (const decision of review.designDecisions) {
      architectureSection.append(createDesignDecisionCard(decision));
    }
  } else if (review.designDecisionsMalformed) {
    architectureSection.querySelector(".section-note").textContent = "Design decisions unavailable";
    architectureSection.append(
      createTextElement(
        "p",
        "architecture-empty-note",
        "Design decisions were present but could not be displayed because their response fields were incomplete.",
      ),
    );
  } else {
    architectureSection.querySelector(".section-note").textContent = "No additional decisions";
    architectureSection.append(
      createTextElement(
        "p",
        "architecture-empty-note",
        "No additional architectural recommendations were identified from the supplied changes.",
      ),
    );
  }

  const supportSections = dashboard.querySelectorAll(".quality-support-grid .support-section");
  const observationList = supportSections[0].querySelector(".observation-list");
  observationList.replaceChildren();
  if (review.positiveObservations.length) {
    for (const observation of review.positiveObservations) {
      const item = document.createElement("li");
      item.append(createTextElement("span", "", "✓"));
      item.firstElementChild.setAttribute("aria-hidden", "true");
      const copy = document.createElement("p");
      copy.append(createTextElement("strong", "", observation));
      item.append(copy);
      observationList.append(item);
    }
  } else {
    observationList.append(createTextElement("li", "", "No positive observations were returned."));
  }
  supportSections[0].querySelector(".support-note").textContent =
    "Positive observations are limited to those returned by the review service.";

  const testList = supportSections[1].querySelector(".test-list");
  testList.replaceChildren();
  if (review.recommendedTests.length) {
    review.recommendedTests.forEach((test, index) => {
      const item = document.createElement("li");
      item.append(createTextElement("span", "", `Test ${index + 1}`));
      item.append(createTextElement("p", "", test));
      testList.append(item);
    });
  } else {
    const item = document.createElement("li");
    item.append(createTextElement("p", "", "No recommended tests were returned."));
    testList.append(item);
  }
  supportSections[1].querySelector(".support-note").textContent =
    "Test suggestions are limited to those returned by the review service.";

  const limitationList = dashboard.querySelector(".limitations-list");
  replaceTextList(
    limitationList,
    review.limitations,
    "No additional review limitations were returned.",
  );

  demoBanner.hidden = true;
  demoResults.hidden = true;
  dashboard.hidden = false;
  demoBanner.after(dashboard);
  liveReviewResults = dashboard;
}

function updatePullRequestSelection() {
  const selected = pullRequests.find(
    (pullRequest) => formatPullRequestOption(pullRequest) === pullRequestInput.value,
  );

  updateSelectedPullRequest(selected);
  formMessage.textContent = selected
    ? initialFormMessage
    : pullRequestInput.value
      ? "Select a pull request from the fetched suggestions."
      : initialFormMessage;
}

function cancelReviewRequest() {
  if (!reviewController) return;

  reviewSequence += 1;
  reviewController.abort();
  reviewController = undefined;
  window.clearTimeout(reviewTimeout);
  reviewTimeout = undefined;
  isReviewing = false;
  updateSelectedPullRequest(selectedPullRequest);
}

function clearLiveResults() {
  liveReviewResults?.remove();
  liveReviewResults = undefined;
  demoBanner.hidden = false;
  demoResults.hidden = false;
}

function showReviewError(message) {
  reviewLoadingState.hidden = true;
  reviewErrorMessage.textContent = message;
  reviewErrorPanel.hidden = false;
}

async function submitReviewForAI() {
  if (isReviewing) return;

  const validation = validateRepositoryUrl(repositoryInput.value);
  if (validation.error) {
    repositoryInput.setAttribute("aria-invalid", "true");
    formMessage.textContent = validation.error;
    showView("configuration");
    repositoryInput.focus();
    return;
  }
  if (!selectedPullRequest) {
    formMessage.textContent = "Select a pull request before submitting a review.";
    showView("configuration");
    pullRequestInput.focus();
    return;
  }
  if (validation.repositoryUrl !== fetchedRepositoryUrl) {
    formMessage.textContent = "Fetch pull requests again for the current repository URL.";
    showView("configuration");
    return;
  }
  if (!form.reportValidity()) return;

  const requestedPullRequest = selectedPullRequest;
  clearTransition();
  clearLiveResults();
  formMessage.textContent = initialFormMessage;
  isReviewing = true;
  submitReviewButton.disabled = true;
  retryReviewButton.disabled = true;
  reviewErrorPanel.hidden = true;
  reviewLoadingState.hidden = false;
  loadingRepository.textContent = validation.repositoryUrl;
  loadingPullRequest.textContent = `#${requestedPullRequest.prNumber} — ${requestedPullRequest.title}`;
  loadingDescription.textContent =
    "This review may take up to two minutes. Please keep this page open while the AI analysis runs.";
  showView("loading");

  const requestId = ++reviewSequence;
  const controller = new AbortController();
  reviewController = controller;
  let timedOut = false;
  reviewTimeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REVIEW_TIMEOUT_MS);

  try {
    let result;
    try {
      result = await postWebhookRequest(
        {
          action: "review_pr",
          repositoryUrl: validation.repositoryUrl,
          prNumber: requestedPullRequest.prNumber,
        },
        controller.signal,
      );
    } catch (error) {
      if (requestId !== reviewSequence) return;
      if (timedOut) {
        throw new ReviewRequestError("The review timed out after two minutes. You can retry the same pull request.");
      }
      if (error?.name === "AbortError") {
        throw new ReviewRequestError("The review request was cancelled. You can retry the same pull request.");
      }
      throw new ReviewRequestError(
        "Unable to reach the review service. Check that n8n is running and allows requests from this page (CORS).",
      );
    }

    if (requestId !== reviewSequence) return;
    if (timedOut) {
      throw new ReviewRequestError("The review timed out after two minutes. You can retry the same pull request.");
    }

    const { response, payload, isJson } = result;
    if (!isJson) {
      if (!response.ok) {
        throw new ReviewRequestError(backendErrorMessage(response, undefined, "review_pr"));
      }
      throw new ReviewRequestError("The review service returned an unreadable response. Please retry.");
    }
    if (!response.ok || !isRecord(payload) || payload.success !== true) {
      throw new ReviewRequestError(backendErrorMessage(response, payload, "review_pr"));
    }

    const reviewResult = normalizeReviewResponse(payload, validation.repositoryUrl, requestedPullRequest);
    if (requestId !== reviewSequence) return;

    renderLiveReviewResults(reviewResult, requestedPullRequest);
    reviewLoadingState.hidden = false;
    reviewErrorPanel.hidden = true;
    showView("results");
  } catch (error) {
    if (requestId !== reviewSequence) return;
    showReviewError(
      error instanceof ReviewRequestError
        ? error.message
        : "The review service returned an unexpected response. Please retry.",
    );
  } finally {
    if (requestId === reviewSequence) {
      window.clearTimeout(reviewTimeout);
      reviewTimeout = undefined;
      reviewController = undefined;
      isReviewing = false;
      retryReviewButton.disabled = false;
      updateSelectedPullRequest(selectedPullRequest);
    }
  }
}

fetchButton.addEventListener("click", fetchPullRequests);

repositoryInput.addEventListener("input", () => {
  const currentRepositoryUrl = repositoryInput.value.trim();
  repositoryInput.removeAttribute("aria-invalid");

  if (currentRepositoryUrl === fetchedRepositoryUrl && !isFetching) {
    return;
  }

  if (currentRepositoryUrl === repositoryInput.dataset.observedValue) {
    return;
  }

  const hadFetchedData = pullRequests.length > 0 || Boolean(selectedPullRequest) || isFetching;
  repositoryInput.dataset.observedValue = currentRepositoryUrl;
  cancelFetch();
  clearFetchedPullRequests();
  repositoryChangedSinceFetch ||= hadFetchedData;
  setFetchMessage(
    repositoryChangedSinceFetch ? "Repository URL changed. Fetch pull requests again." : "",
    repositoryChangedSinceFetch ? "info" : "",
  );
  formMessage.textContent = initialFormMessage;
});

pullRequestInput.addEventListener("input", updatePullRequestSelection);
pullRequestInput.addEventListener("change", updatePullRequestSelection);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedPullRequest) {
    submitReviewButton.disabled = true;
    formMessage.textContent = "Select a pull request before submitting a review.";
    return;
  }
  if (!form.reportValidity()) {
    return;
  }

  void submitReviewForAI();
});

form.addEventListener("reset", () => {
  cancelReviewRequest();
  cancelFetch();
  clearFetchedPullRequests();
  clearLiveResults();
  repositoryInput.removeAttribute("aria-invalid");
  repositoryInput.dataset.observedValue = "";
  repositoryChangedSinceFetch = false;
  setFetchMessage("");
  formMessage.textContent = initialFormMessage;
  reviewErrorPanel.hidden = true;
  reviewLoadingState.hidden = false;
});

demoPreviewButton.addEventListener("click", () => {
  cancelReviewRequest();
  clearTransition();
  clearLiveResults();
  formMessage.textContent = initialFormMessage;
  reviewErrorPanel.hidden = true;
  reviewLoadingState.hidden = false;
  loadingRepository.textContent = "";
  loadingPullRequest.textContent = "";
  loadingDescription.textContent =
    "Demonstration preview only. No repository data is sent or analysed.";
  showView("loading");

  transitionTimer = window.setTimeout(() => {
    transitionTimer = undefined;
    showView("results");
  }, 1100);
});

document.addEventListener("click", (event) => {
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) {
    return;
  }

  event.preventDefault();

  if (actionElement.dataset.action === "back-to-configuration") {
    clearTransition();
    cancelReviewRequest();
    showView("configuration");
  } else if (actionElement.dataset.action === "start-new-review") {
    clearTransition();
    cancelReviewRequest();
    form.reset();
    formMessage.textContent = initialFormMessage;
    reviewErrorPanel.hidden = true;
    showView("configuration");
  } else if (actionElement.dataset.action === "retry-review") {
    void submitReviewForAI();
  }
});
