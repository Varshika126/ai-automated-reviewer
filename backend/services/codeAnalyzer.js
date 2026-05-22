/**
 * AI Code Analysis Engine
 * Local analysis using pattern matching, AST-like parsing, and heuristics
 */

const analyzeCode = (code, language) => {
  const startTime = Date.now();
  const issues = [];
  const lines = code.split('\n');
  const metrics = calculateMetrics(code, lines, language);

  // Run all analyzers
  const syntaxIssues = analyzeSyntax(code, lines, language);
  const securityIssues = analyzeSecurity(code, lines, language);
  const performanceIssues = analyzePerformance(code, lines, language);
  const styleIssues = analyzeStyle(code, lines, language);
  const logicIssues = analyzeLogic(code, lines, language);

  issues.push(...syntaxIssues, ...securityIssues, ...performanceIssues, ...styleIssues, ...logicIssues);

  const scores = calculateScores(issues, metrics, code);
  const optimizedCode = generateOptimizedCode(code, language, issues);
  const recommendations = generateRecommendations(issues, language, scores);
  const summary = generateSummary(issues, scores, language, metrics);

  return {
    issues,
    metrics,
    scores,
    optimizedCode,
    recommendations,
    summary,
    reviewDuration: Date.now() - startTime
  };
};

const calculateMetrics = (code, lines, language) => {
  const nonEmptyLines = lines.filter(l => l.trim().length > 0);
  const commentLines = lines.filter(l => {
    const t = l.trim();
    return t.startsWith('//') || t.startsWith('#') || t.startsWith('*') || t.startsWith('/*') || t.startsWith('<!--');
  });

  const functionPatterns = {
    javascript: /function\s+\w+|const\s+\w+\s*=\s*(async\s*)?\(|=>\s*{|\w+\s*:\s*function/g,
    typescript: /function\s+\w+|const\s+\w+\s*=\s*(async\s*)?\(|=>\s*{/g,
    python: /def\s+\w+/g,
    java: /(public|private|protected|static).*\w+\s*\(/g,
    cpp: /\w+\s+\w+\s*\([^)]*\)\s*{/g,
    c: /\w+\s+\w+\s*\([^)]*\)\s*{/g,
    go: /func\s+\w+/g,
    rust: /fn\s+\w+/g,
    php: /function\s+\w+/g,
    csharp: /(public|private|protected|static).*\w+\s*\(/g
  };

  const pattern = functionPatterns[language] || functionPatterns.javascript;
  const functionMatches = code.match(pattern) || [];

  // Cyclomatic complexity: count decision points
  const decisionPoints = (code.match(/\b(if|else|for|while|switch|case|catch|&&|\|\||\?)\b/g) || []).length;
  const cyclomaticComplexity = decisionPoints + 1;

  // Duplicate line detection
  const lineMap = {};
  let duplicateLines = 0;
  nonEmptyLines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed.length > 10) {
      lineMap[trimmed] = (lineMap[trimmed] || 0) + 1;
      if (lineMap[trimmed] === 2) duplicateLines++;
    }
  });

  const maintainabilityIndex = Math.max(0, Math.min(100,
    171 - 5.2 * Math.log(Math.max(1, lines.length)) -
    0.23 * cyclomaticComplexity -
    16.2 * Math.log(Math.max(1, nonEmptyLines.length))
  ));

  return {
    linesOfCode: lines.length,
    cyclomaticComplexity,
    maintainabilityIndex: Math.round(maintainabilityIndex),
    duplicateLines,
    commentRatio: nonEmptyLines.length > 0 ? Math.round((commentLines.length / nonEmptyLines.length) * 100) : 0,
    functionCount: functionMatches.length,
    avgFunctionLength: functionMatches.length > 0 ? Math.round(lines.length / functionMatches.length) : lines.length
  };
};

const analyzeSyntax = (code, lines, language) => {
  const issues = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();

    // Check for common syntax issues
    if (['javascript', 'typescript', 'java', 'csharp', 'php'].includes(language)) {
      // Missing semicolons (JS/TS heuristic)
      if (language === 'javascript' || language === 'typescript') {
        if (trimmed.length > 0 &&
          !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') &&
          !trimmed.endsWith(',') && !trimmed.endsWith('(') && !trimmed.endsWith(')') &&
          !trimmed.startsWith('//') && !trimmed.startsWith('*') && !trimmed.startsWith('if') &&
          !trimmed.startsWith('else') && !trimmed.startsWith('for') && !trimmed.startsWith('while') &&
          !trimmed.startsWith('function') && !trimmed.startsWith('class') && !trimmed.startsWith('import') &&
          !trimmed.startsWith('export') && !trimmed.startsWith('//') && trimmed.includes('=') &&
          !trimmed.includes('=>')) {
          issues.push({
            type: 'warning',
            severity: 'low',
            line: lineNum,
            column: line.length,
            message: 'Consider adding semicolon at end of statement',
            rule: 'semi',
            suggestion: `${trimmed};`
          });
        }
      }

      // Unmatched brackets
      const openBrackets = (line.match(/\{/g) || []).length;
      const closeBrackets = (line.match(/\}/g) || []).length;
      if (Math.abs(openBrackets - closeBrackets) > 2) {
        issues.push({
          type: 'error',
          severity: 'high',
          line: lineNum,
          column: 0,
          message: 'Possible unmatched brackets detected',
          rule: 'bracket-balance',
          suggestion: 'Check bracket matching on this line'
        });
      }
    }

    // Trailing whitespace
    if (line !== line.trimEnd() && trimmed.length > 0) {
      issues.push({
        type: 'style',
        severity: 'low',
        line: lineNum,
        column: line.trimEnd().length,
        message: 'Trailing whitespace detected',
        rule: 'no-trailing-spaces',
        suggestion: line.trimEnd()
      });
    }

    // Very long lines
    if (line.length > 120) {
      issues.push({
        type: 'style',
        severity: 'low',
        line: lineNum,
        column: 120,
        message: `Line too long (${line.length} characters). Consider breaking it up (max 120)`,
        rule: 'max-len',
        suggestion: 'Break this line into multiple lines for better readability'
      });
    }
  });

  return issues;
};

const analyzeSecurity = (code, lines, language) => {
  const issues = [];

  const securityPatterns = [
    {
      pattern: /eval\s*\(/g,
      message: 'Dangerous use of eval() - can execute arbitrary code',
      severity: 'critical',
      rule: 'no-eval',
      suggestion: 'Replace eval() with safer alternatives like JSON.parse() or Function constructors'
    },
    {
      pattern: /innerHTML\s*=/g,
      message: 'Direct innerHTML assignment can lead to XSS vulnerabilities',
      severity: 'high',
      rule: 'no-inner-html',
      suggestion: 'Use textContent or sanitize HTML before assignment'
    },
    {
      pattern: /document\.write\s*\(/g,
      message: 'document.write() is a security risk and deprecated',
      severity: 'high',
      rule: 'no-document-write',
      suggestion: 'Use DOM manipulation methods instead'
    },
    {
      pattern: /(password|passwd|pwd|secret|api_key|apikey|token)\s*=\s*['"][^'"]{3,}['"]/gi,
      message: 'Hardcoded credential or secret detected',
      severity: 'critical',
      rule: 'no-hardcoded-secrets',
      suggestion: 'Move secrets to environment variables'
    },
    {
      pattern: /http:\/\//g,
      message: 'Insecure HTTP URL detected - use HTTPS',
      severity: 'medium',
      rule: 'no-http',
      suggestion: 'Replace http:// with https://'
    },
    {
      pattern: /Math\.random\(\)/g,
      message: 'Math.random() is not cryptographically secure',
      severity: 'medium',
      rule: 'no-insecure-random',
      suggestion: 'Use crypto.getRandomValues() for security-sensitive operations'
    },
    {
      pattern: /exec\s*\(/g,
      message: 'Shell command execution detected - potential command injection risk',
      severity: 'critical',
      rule: 'no-exec',
      suggestion: 'Validate and sanitize all inputs before executing shell commands'
    },
    {
      pattern: /SELECT\s+\*\s+FROM|INSERT\s+INTO|DELETE\s+FROM/gi,
      message: 'Raw SQL query detected - potential SQL injection risk',
      severity: 'high',
      rule: 'no-raw-sql',
      suggestion: 'Use parameterized queries or an ORM'
    }
  ];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    securityPatterns.forEach(({ pattern, message, severity, rule, suggestion }) => {
      pattern.lastIndex = 0;
      if (pattern.test(line)) {
        issues.push({
          type: 'security',
          severity,
          line: lineNum,
          column: 0,
          message,
          rule,
          suggestion
        });
      }
    });
  });

  return issues;
};

const analyzePerformance = (code, lines, language) => {
  const issues = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();

    // Nested loops detection
    if (/for\s*\(|while\s*\(/.test(trimmed)) {
      const indentLevel = line.length - line.trimStart().length;
      const surroundingCode = lines.slice(Math.max(0, idx - 5), idx).join('\n');
      if (/for\s*\(|while\s*\(/.test(surroundingCode)) {
        issues.push({
          type: 'performance',
          severity: 'high',
          line: lineNum,
          column: indentLevel,
          message: 'Nested loop detected - O(n²) or higher complexity. Consider optimization',
          rule: 'no-nested-loops',
          suggestion: 'Consider using hash maps, memoization, or restructuring the algorithm'
        });
      }
    }

    // Synchronous operations in async context
    if (/readFileSync|writeFileSync|execSync/.test(trimmed)) {
      issues.push({
        type: 'performance',
        severity: 'medium',
        line: lineNum,
        column: 0,
        message: 'Synchronous I/O operation detected - blocks the event loop',
        rule: 'no-sync-io',
        suggestion: 'Use async/await with the async version of this function'
      });
    }

    // console.log in production code
    if (/console\.(log|warn|error|debug)\s*\(/.test(trimmed) && !trimmed.startsWith('//')) {
      issues.push({
        type: 'warning',
        severity: 'low',
        line: lineNum,
        column: 0,
        message: 'console statement found - remove before production deployment',
        rule: 'no-console',
        suggestion: 'Use a proper logging library like winston or pino'
      });
    }

    // Memory leaks - event listeners without removal
    if (/addEventListener\s*\(/.test(trimmed)) {
      const funcContext = lines.slice(Math.max(0, idx - 20), idx + 20).join('\n');
      if (!/removeEventListener/.test(funcContext)) {
        issues.push({
          type: 'performance',
          severity: 'medium',
          line: lineNum,
          column: 0,
          message: 'Event listener added without corresponding removeEventListener - potential memory leak',
          rule: 'no-memory-leak',
          suggestion: 'Add removeEventListener in cleanup/unmount function'
        });
      }
    }

    // Inefficient DOM queries in loops
    if (/document\.(getElementById|querySelector|getElementsBy)/.test(trimmed)) {
      const surroundingCode = lines.slice(Math.max(0, idx - 3), idx).join('\n');
      if (/for\s*\(|while\s*\(|\.forEach|\.map/.test(surroundingCode)) {
        issues.push({
          type: 'performance',
          severity: 'medium',
          line: lineNum,
          column: 0,
          message: 'DOM query inside loop - cache the element outside the loop',
          rule: 'no-dom-query-in-loop',
          suggestion: 'Cache DOM element in a variable before the loop'
        });
      }
    }
  });

  return issues;
};

const analyzeStyle = (code, lines, language) => {
  const issues = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();

    // Naming conventions
    if (language === 'javascript' || language === 'typescript') {
      // Check for non-camelCase variable names
      const varMatch = trimmed.match(/(?:var|let|const)\s+([a-z][a-z0-9]*_[a-z0-9_]+)/);
      if (varMatch) {
        issues.push({
          type: 'style',
          severity: 'low',
          line: lineNum,
          column: 0,
          message: `Variable "${varMatch[1]}" uses snake_case. JavaScript convention is camelCase`,
          rule: 'camelcase',
          suggestion: `Rename to: ${varMatch[1].replace(/_([a-z])/g, (_, c) => c.toUpperCase())}`
        });
      }
    }

    // Magic numbers
    if (/[^a-zA-Z_$]((?!0\.|0x)[2-9]\d{2,}|[1-9]\d{3,})[^a-zA-Z_$]/.test(trimmed) &&
      !trimmed.startsWith('//') && !trimmed.startsWith('#')) {
      issues.push({
        type: 'style',
        severity: 'low',
        line: lineNum,
        column: 0,
        message: 'Magic number detected - consider using a named constant',
        rule: 'no-magic-numbers',
        suggestion: 'Extract this number into a named constant for better readability'
      });
    }

    // TODO/FIXME comments
    if (/\b(TODO|FIXME|HACK|XXX|BUG)\b/.test(trimmed)) {
      issues.push({
        type: 'info',
        severity: 'low',
        line: lineNum,
        column: 0,
        message: `${trimmed.match(/\b(TODO|FIXME|HACK|XXX|BUG)\b/)[0]} comment found - address before production`,
        rule: 'no-todo',
        suggestion: 'Resolve this comment or create a proper issue tracker entry'
      });
    }

    // Empty catch blocks
    if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(trimmed) || (trimmed === '}' && lines[idx - 1]?.trim() === '')) {
      const prevLines = lines.slice(Math.max(0, idx - 2), idx).join('\n');
      if (/catch\s*\(/.test(prevLines)) {
        issues.push({
          type: 'warning',
          severity: 'medium',
          line: lineNum,
          column: 0,
          message: 'Empty catch block - errors are being silently swallowed',
          rule: 'no-empty-catch',
          suggestion: 'Add error handling or logging inside the catch block'
        });
      }
    }

    // Deeply nested code
    const indentLevel = (line.match(/^(\s+)/) || ['', ''])[1].length;
    if (indentLevel >= 24) {
      issues.push({
        type: 'style',
        severity: 'medium',
        line: lineNum,
        column: indentLevel,
        message: 'Code is deeply nested (6+ levels). Consider refactoring',
        rule: 'max-depth',
        suggestion: 'Extract nested logic into separate functions'
      });
    }
  });

  return issues;
};

const analyzeLogic = (code, lines, language) => {
  const issues = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();

    // Unused variables (simple heuristic)
    if (language === 'javascript' || language === 'typescript') {
      const varDeclMatch = trimmed.match(/(?:var|let|const)\s+(\w+)\s*=/);
      if (varDeclMatch) {
        const varName = varDeclMatch[1];
        const restOfCode = lines.slice(idx + 1).join('\n');
        const usagePattern = new RegExp(`\\b${varName}\\b`);
        if (!usagePattern.test(restOfCode) && varName !== '_') {
          issues.push({
            type: 'warning',
            severity: 'low',
            line: lineNum,
            column: 0,
            message: `Variable "${varName}" is declared but may not be used`,
            rule: 'no-unused-vars',
            suggestion: `Remove "${varName}" if it's not needed, or prefix with _ to indicate intentional non-use`
          });
        }
      }
    }

    // Infinite loop detection
    if (/while\s*\(\s*true\s*\)/.test(trimmed) || /for\s*\(\s*;\s*;\s*\)/.test(trimmed)) {
      const loopBody = lines.slice(idx, idx + 20).join('\n');
      if (!/break|return|throw/.test(loopBody)) {
        issues.push({
          type: 'error',
          severity: 'critical',
          line: lineNum,
          column: 0,
          message: 'Potential infinite loop detected - no break/return condition found',
          rule: 'no-infinite-loop',
          suggestion: 'Add a break condition or use a counter to prevent infinite execution'
        });
      }
    }

    // Comparison with assignment
    if (/if\s*\(\s*\w+\s*=[^=]/.test(trimmed)) {
      issues.push({
        type: 'error',
        severity: 'high',
        line: lineNum,
        column: 0,
        message: 'Assignment inside condition - did you mean == or ===?',
        rule: 'no-cond-assign',
        suggestion: 'Use === for comparison instead of = for assignment'
      });
    }

    // == instead of ===
    if (/[^=!<>]==[^=]/.test(trimmed) && (language === 'javascript' || language === 'typescript')) {
      issues.push({
        type: 'warning',
        severity: 'medium',
        line: lineNum,
        column: 0,
        message: 'Use === instead of == for strict equality comparison',
        rule: 'eqeqeq',
        suggestion: trimmed.replace(/([^=!<>])==([^=])/g, '$1===$2')
      });
    }

    // Duplicate code detection (same line appearing multiple times)
    if (trimmed.length > 20) {
      const occurrences = lines.filter(l => l.trim() === trimmed).length;
      if (occurrences > 2) {
        issues.push({
          type: 'warning',
          severity: 'medium',
          line: lineNum,
          column: 0,
          message: `Duplicate code detected - this line appears ${occurrences} times`,
          rule: 'no-duplicate-code',
          suggestion: 'Extract this repeated code into a reusable function'
        });
      }
    }
  });

  return issues;
};

const calculateScores = (issues, metrics, code) => {
  const errorCount = issues.filter(i => i.type === 'error').length;
  const warningCount = issues.filter(i => i.type === 'warning').length;
  const securityCount = issues.filter(i => i.type === 'security').length;
  const performanceCount = issues.filter(i => i.type === 'performance').length;
  const criticalCount = issues.filter(i => i.severity === 'critical').length;

  const quality = Math.max(0, 100 - (errorCount * 15) - (warningCount * 5) - (criticalCount * 20));
  const security = Math.max(0, 100 - (securityCount * 20) - (criticalCount * 15));
  const performance = Math.max(0, 100 - (performanceCount * 10));
  const maintainability = Math.min(100, metrics.maintainabilityIndex);
  const readability = Math.max(0, 100 - (metrics.cyclomaticComplexity * 3) - (issues.filter(i => i.rule === 'max-len').length * 2));

  const overall = Math.round((quality + security + performance + maintainability + readability) / 5);

  return {
    overall: Math.min(100, overall),
    quality: Math.min(100, Math.round(quality)),
    security: Math.min(100, Math.round(security)),
    performance: Math.min(100, Math.round(performance)),
    maintainability: Math.min(100, Math.round(maintainability)),
    readability: Math.min(100, Math.round(readability))
  };
};

const generateOptimizedCode = (code, language, issues) => {
  let optimized = code;

  // Apply simple fixes
  issues.forEach(issue => {
    if (issue.fixedCode && issue.fixedCode.length > 0) {
      // Apply specific fixes if available
    }
  });

  // Language-specific optimizations
  if (language === 'javascript' || language === 'typescript') {
    // Replace == with ===
    optimized = optimized.replace(/([^=!<>])==([^=])/g, '$1===$2');
    // Remove trailing whitespace
    optimized = optimized.split('\n').map(l => l.trimEnd()).join('\n');
  }

  return optimized;
};

const generateRecommendations = (issues, language, scores) => {
  const recommendations = [];

  if (scores.security < 70) {
    recommendations.push('🔒 Critical: Address security vulnerabilities immediately before deployment');
  }
  if (scores.quality < 60) {
    recommendations.push('🐛 Fix all errors and critical warnings to improve code quality');
  }
  if (scores.performance < 70) {
    recommendations.push('⚡ Optimize performance bottlenecks - consider algorithm improvements');
  }
  if (scores.maintainability < 60) {
    recommendations.push('🔧 Refactor complex functions to improve maintainability');
  }

  const securityIssues = issues.filter(i => i.type === 'security');
  if (securityIssues.length > 0) {
    recommendations.push(`🛡️ Found ${securityIssues.length} security issue(s) - review OWASP guidelines`);
  }

  const perfIssues = issues.filter(i => i.type === 'performance');
  if (perfIssues.length > 0) {
    recommendations.push(`⚡ ${perfIssues.length} performance issue(s) detected - profile and optimize hot paths`);
  }

  if (language === 'javascript' || language === 'typescript') {
    recommendations.push('📦 Consider using TypeScript for better type safety and IDE support');
    recommendations.push('🧪 Add unit tests with Jest or Vitest for better code coverage');
  }

  if (language === 'python') {
    recommendations.push('🐍 Follow PEP 8 style guidelines for consistent Python code');
    recommendations.push('📝 Add type hints for better code documentation');
  }

  recommendations.push('📚 Add comprehensive documentation and inline comments');
  recommendations.push('🔄 Set up CI/CD pipeline with automated code quality checks');

  return recommendations.slice(0, 8);
};

const generateSummary = (issues, scores, language, metrics) => {
  const errorCount = issues.filter(i => i.type === 'error').length;
  const warningCount = issues.filter(i => i.type === 'warning').length;
  const securityCount = issues.filter(i => i.type === 'security').length;

  let grade = 'A';
  if (scores.overall < 90) grade = 'B';
  if (scores.overall < 75) grade = 'C';
  if (scores.overall < 60) grade = 'D';
  if (scores.overall < 40) grade = 'F';

  return `Code analysis complete for ${language.toUpperCase()} (${metrics.linesOfCode} lines). ` +
    `Overall grade: ${grade} (${scores.overall}/100). ` +
    `Found ${errorCount} error(s), ${warningCount} warning(s), and ${securityCount} security issue(s). ` +
    `Cyclomatic complexity: ${metrics.cyclomaticComplexity}. ` +
    `Maintainability index: ${metrics.maintainabilityIndex}/100.`;
};

module.exports = { analyzeCode };
