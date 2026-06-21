'use strict';

const { findExistingPath } = require('../fsUtils');
const { CI_CONFIG_PATHS, ISSUE_PREFIXES } = require('../constants');

function runCiCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  const disabled = disabledChecks || [];

  if (disabled.includes('ci-cd')) {
    return { points: 0, maxPoints: 0, issues, ciConfigPath: null };
  }

  const maxPoints = weights.CI_CONFIG_PRESENCE;
  const ciConfigPath = findExistingPath(targetDir, CI_CONFIG_PATHS);

  if (ciConfigPath) {
    return { points: maxPoints, maxPoints, issues, ciConfigPath };
  }

  issues.push({
    prefix: ISSUE_PREFIXES.ADVICE,
    message: 'No CI/CD configuration was detected (e.g. GitHub Actions, Travis, CircleCI). Automated checks on every push or PR help catch problems early.'
  });

  return { points: 0, maxPoints, issues, ciConfigPath: null };
}

module.exports = { runCiCheck };
