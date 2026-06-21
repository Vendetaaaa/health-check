'use strict';

const { safeReadFile } = require('../fsUtils');
const { THRESHOLDS, README_SECTION_PATTERNS, ISSUE_PREFIXES } = require('../constants');

function runReadmeContentCheck(readmePath, weights, disabledChecks) {
  const issues = [];
  let earnedPoints = 0;
  const disabled = disabledChecks || [];

  const checkLength = !disabled.includes('readme-length');
  const checkInstallation = !disabled.includes('readme-installation-section');
  const checkUsage = !disabled.includes('readme-usage-section');

  const maxPoints =
    (checkLength ? weights.README_LENGTH_BONUS : 0) +
    (checkInstallation ? weights.README_INSTALLATION_BONUS : 0) +
    (checkUsage ? weights.README_USAGE_BONUS : 0);

  if (!readmePath) {
    if (maxPoints > 0) {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'README content could not be analyzed because no README.md was found.'
      });
    }
    return { points: 0, maxPoints, issues };
  }

  const content = safeReadFile(readmePath);

  if (content === null) {
    issues.push({
      prefix: ISSUE_PREFIXES.WARNING,
      message: 'The README.md file was found but could not be read. Check its file permissions or encoding.'
    });
    return { points: 0, maxPoints, issues };
  }

  const trimmedLength = content.trim().length;

  if (checkLength) {
    if (trimmedLength > THRESHOLDS.README_MIN_LENGTH) {
      earnedPoints += weights.README_LENGTH_BONUS;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.WARNING,
        message: `Your README.md is quite short (${trimmedLength} characters). Aim for at least ${THRESHOLDS.README_MIN_LENGTH} to properly introduce your project.`
      });
    }
  }

  if (checkInstallation) {
    const hasInstallationSection = README_SECTION_PATTERNS.installation.test(content);
    if (hasInstallationSection) {
      earnedPoints += weights.README_INSTALLATION_BONUS;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No "Installation" or "Getting Started" section was detected. New users will appreciate clear setup steps.'
      });
    }
  }

  if (checkUsage) {
    const hasUsageSection = README_SECTION_PATTERNS.usage.test(content);
    if (hasUsageSection) {
      earnedPoints += weights.README_USAGE_BONUS;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No "Usage" or "Examples" section was detected. Showing how to use your project helps it click for newcomers.'
      });
    }
  }

  return { points: earnedPoints, maxPoints, issues };
}

module.exports = { runReadmeContentCheck };
