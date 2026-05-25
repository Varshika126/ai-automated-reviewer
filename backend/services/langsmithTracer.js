/**
 * LangSmith Tracing Integration
 * Traces all AI code analysis runs to LangSmith dashboard
 * Compatible with langsmith SDK v0.7.x
 */

const { Client } = require('langsmith');
const crypto = require('crypto');

let langsmithClient = null;
let tracingEnabled = false;
// Strip surrounding quotes from project name if present
const PROJECT_NAME = (process.env.LANGSMITH_PROJECT || 'ai-reviewer').replace(/^"|"$/g, '');

const initLangSmith = () => {
  try {
    if (
      process.env.LANGSMITH_TRACING === 'true' &&
      process.env.LANGSMITH_API_KEY
    ) {
      langsmithClient = new Client({
        apiUrl: process.env.LANGSMITH_ENDPOINT || 'https://api.smith.langchain.com',
        apiKey: process.env.LANGSMITH_API_KEY
      });
      tracingEnabled = true;
      console.log(`✅ LangSmith tracing enabled — Project: "${PROJECT_NAME}"`);
    } else {
      console.log('ℹ️  LangSmith tracing disabled (set LANGSMITH_TRACING=true to enable)');
    }
  } catch (err) {
    console.warn('⚠️  LangSmith init failed:', err.message);
    tracingEnabled = false;
  }
};

/**
 * Wrap a code analysis function with LangSmith tracing
 */
const createTracedRun = async (runName, inputs, fn) => {
  // If tracing disabled, just run the function
  if (!tracingEnabled || !langsmithClient) {
    return await fn();
  }

  const runId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    // Create the run
    await langsmithClient.createRun({
      id: runId,
      name: runName,
      run_type: 'chain',
      project_name: PROJECT_NAME,
      inputs: sanitizeInputs(inputs),
      start_time: startTime,
      tags: ['code-review', 'ai-analysis', inputs.language || 'unknown'],
      extra: {
        metadata: {
          language: inputs.language || 'unknown',
          codeLength: inputs.code?.length || 0,
          codeLines: inputs.codeLines || 0,
          timestamp: new Date().toISOString(),
          environment: process.env.NODE_ENV || 'development'
        }
      }
    });

    // Run the actual analysis
    const result = await fn();
    const endTime = Date.now();
    const duration = endTime - startTime;

    // Update run with results
    await langsmithClient.updateRun(runId, {
      outputs: sanitizeOutputs(result),
      end_time: endTime,
      extra: {
        metadata: {
          duration_ms: duration,
          issues_found: result?.issues?.length || 0,
          overall_score: result?.scores?.overall || 0,
          security_score: result?.scores?.security || 0,
          quality_score: result?.scores?.quality || 0,
          performance_score: result?.scores?.performance || 0,
          language: inputs.language || 'unknown',
          lines_of_code: result?.metrics?.linesOfCode || 0,
          cyclomatic_complexity: result?.metrics?.cyclomaticComplexity || 0
        }
      }
    });

    console.log(`📊 LangSmith: Traced "${runName}" | Score: ${result?.scores?.overall || 0} | Issues: ${result?.issues?.length || 0} | ${duration}ms`);
    return result;

  } catch (traceError) {
    console.warn('⚠️  LangSmith trace error (analysis still runs):', traceError.message);
    // Try to mark run as failed
    try {
      await langsmithClient.updateRun(runId, {
        error: traceError.message,
        end_time: Date.now()
      });
    } catch (_) {}
    // IMPORTANT: Still run the analysis even if tracing fails
    return await fn();
  }
};

/**
 * Log user feedback on a review (e.g. thumbs up/down)
 */
const logFeedback = async (runId, score, comment = '') => {
  if (!tracingEnabled || !langsmithClient || !runId) return;
  try {
    await langsmithClient.createFeedback(runId, 'user_rating', {
      score: score, // 0 to 1
      comment,
      source_info: { source: 'ai-code-reviewer-app' }
    });
    console.log(`📊 LangSmith: Feedback logged for run ${runId}`);
  } catch (err) {
    console.warn('⚠️  LangSmith feedback error:', err.message);
  }
};

// Truncate large code to stay within payload limits
const sanitizeInputs = (inputs) => {
  if (!inputs) return {};
  const sanitized = { ...inputs };
  if (sanitized.code && sanitized.code.length > 3000) {
    sanitized.code = sanitized.code.substring(0, 3000) +
      `\n\n... [truncated — full length: ${inputs.code.length} chars]`;
  }
  return sanitized;
};

// Only send key metrics as outputs (not full code)
const sanitizeOutputs = (result) => {
  if (!result) return {};
  return {
    scores: result.scores || {},
    metrics: {
      linesOfCode: result.metrics?.linesOfCode || 0,
      cyclomaticComplexity: result.metrics?.cyclomaticComplexity || 0,
      maintainabilityIndex: result.metrics?.maintainabilityIndex || 0,
      duplicateLines: result.metrics?.duplicateLines || 0,
      functionCount: result.metrics?.functionCount || 0
    },
    issueCount: result.issues?.length || 0,
    issueBreakdown: {
      errors: result.issues?.filter(i => i.type === 'error').length || 0,
      warnings: result.issues?.filter(i => i.type === 'warning').length || 0,
      security: result.issues?.filter(i => i.type === 'security').length || 0,
      performance: result.issues?.filter(i => i.type === 'performance').length || 0,
      style: result.issues?.filter(i => i.type === 'style').length || 0,
      info: result.issues?.filter(i => i.type === 'info').length || 0
    },
    topIssues: (result.issues || [])
      .filter(i => ['critical', 'high'].includes(i.severity))
      .slice(0, 5)
      .map(i => ({ type: i.type, severity: i.severity, rule: i.rule, line: i.line })),
    summary: result.summary || '',
    reviewDuration: result.reviewDuration || 0,
    recommendations: result.recommendations || []
  };
};

module.exports = {
  initLangSmith,
  createTracedRun,
  logFeedback,
  isTracingEnabled: () => tracingEnabled,
  getClient: () => langsmithClient,
  getProjectName: () => PROJECT_NAME
};
