/**
 * LangSmith Tracing Integration
 * Traces all AI code analysis runs to LangSmith dashboard
 */

const { Client } = require('langsmith');
const { traceable } = require('langsmith/traceable');
const { wrapOpenAI } = require('langsmith/wrappers');

// Initialize LangSmith client
let langsmithClient = null;
let tracingEnabled = false;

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
      console.log('✅ LangSmith tracing enabled — Project:', process.env.LANGSMITH_PROJECT || 'ai-reviewer');
    } else {
      console.log('ℹ️  LangSmith tracing disabled');
    }
  } catch (err) {
    console.warn('⚠️  LangSmith init failed:', err.message);
  }
};

/**
 * Create a traced run for code analysis
 * @param {string} runName - Name of the run
 * @param {object} inputs - Input data
 * @param {Function} fn - The function to trace
 */
const createTracedRun = async (runName, inputs, fn) => {
  if (!tracingEnabled || !langsmithClient) {
    return await fn();
  }

  const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();

  try {
    // Create run in LangSmith
    await langsmithClient.createRun({
      id: runId,
      name: runName,
      run_type: 'chain',
      project_name: process.env.LANGSMITH_PROJECT?.replace(/"/g, '') || 'ai-reviewer',
      inputs: sanitizeInputs(inputs),
      start_time: new Date(startTime).toISOString(),
      tags: ['code-review', 'ai-analysis'],
      extra: {
        metadata: {
          language: inputs.language || 'unknown',
          codeLength: inputs.code?.length || 0,
          timestamp: new Date().toISOString()
        }
      }
    });

    // Execute the actual function
    const result = await fn();

    const endTime = Date.now();

    // Update run with outputs
    await langsmithClient.updateRun(runId, {
      outputs: sanitizeOutputs(result),
      end_time: new Date(endTime).toISOString(),
      extra: {
        metadata: {
          duration_ms: endTime - startTime,
          issues_found: result?.issues?.length || 0,
          overall_score: result?.scores?.overall || 0,
          language: inputs.language || 'unknown'
        }
      }
    });

    console.log(`📊 LangSmith: Run "${runName}" traced (${endTime - startTime}ms)`);
    return result;

  } catch (traceError) {
    console.warn('⚠️  LangSmith trace error:', traceError.message);
    // Still try to end the run on error
    try {
      await langsmithClient.updateRun(runId, {
        error: traceError.message,
        end_time: new Date().toISOString()
      });
    } catch (_) {}
    // Don't fail the actual analysis if tracing fails
    return await fn();
  }
};

/**
 * Trace a child step within a run (e.g., syntax analysis, security scan)
 */
const createChildRun = async (parentRunId, stepName, inputs, fn) => {
  if (!tracingEnabled || !langsmithClient || !parentRunId) {
    return await fn();
  }

  const childRunId = `child_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();

  try {
    await langsmithClient.createRun({
      id: childRunId,
      name: stepName,
      run_type: 'tool',
      project_name: process.env.LANGSMITH_PROJECT?.replace(/"/g, '') || 'ai-reviewer',
      parent_run_id: parentRunId,
      inputs: sanitizeInputs(inputs),
      start_time: new Date(startTime).toISOString(),
      tags: ['analysis-step']
    });

    const result = await fn();

    await langsmithClient.updateRun(childRunId, {
      outputs: { result: sanitizeOutputs(result) },
      end_time: new Date(Date.now()).toISOString()
    });

    return result;
  } catch (err) {
    console.warn(`⚠️  LangSmith child run error (${stepName}):`, err.message);
    return await fn();
  }
};

/**
 * Log feedback for a run (e.g., user rating)
 */
const logFeedback = async (runId, score, comment = '') => {
  if (!tracingEnabled || !langsmithClient) return;
  try {
    await langsmithClient.createFeedback(runId, 'user_score', {
      score,
      comment,
      source_info: { source: 'ai-code-reviewer' }
    });
  } catch (err) {
    console.warn('⚠️  LangSmith feedback error:', err.message);
  }
};

// Sanitize inputs — truncate large code to avoid payload limits
const sanitizeInputs = (inputs) => {
  if (!inputs) return {};
  const sanitized = { ...inputs };
  if (sanitized.code && sanitized.code.length > 2000) {
    sanitized.code = sanitized.code.substring(0, 2000) + `\n... [truncated, total: ${inputs.code.length} chars]`;
  }
  return sanitized;
};

// Sanitize outputs — keep only key metrics
const sanitizeOutputs = (result) => {
  if (!result) return {};
  return {
    scores: result.scores || {},
    metrics: result.metrics || {},
    issueCount: result.issues?.length || 0,
    issueBreakdown: {
      errors: result.issues?.filter(i => i.type === 'error').length || 0,
      warnings: result.issues?.filter(i => i.type === 'warning').length || 0,
      security: result.issues?.filter(i => i.type === 'security').length || 0,
      performance: result.issues?.filter(i => i.type === 'performance').length || 0
    },
    summary: result.summary || '',
    reviewDuration: result.reviewDuration || 0
  };
};

module.exports = {
  initLangSmith,
  createTracedRun,
  createChildRun,
  logFeedback,
  isTracingEnabled: () => tracingEnabled,
  getClient: () => langsmithClient
};
