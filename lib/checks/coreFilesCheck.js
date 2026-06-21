'use strict';

const { findExistingFile } = require('../fsUtils');
const { CORE_FILES, ISSUE_PREFIXES } = require('../constants');

function runCoreFilesCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  let earnedPoints = 0;
  const disabled = disabledChecks || [];

  const readmePath = findExistingFile(targetDir, CORE_FILES.README.candidates);
  const licensePath = findExistingFile(targetDir, CORE_FILES.LICENSE.candidates);
  const contributingPath = findExistingFile(targetDir, CORE_FILES.CONTRIBUTING.candidates);
  const gitignorePath = findExistingFile(targetDir, CORE_FILES.GITIGNORE.candidates);

  let maxPoints = 0;

  if (!disabled.includes('readme-presence')) {
    maxPoints += weights.README_PRESENCE;
    if (readmePath) {
      earnedPoints += weights.README_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.CRITICAL,
        message: 'No README.md was found. This is usually the very first thing visitors look for.'
      });
    }
  }

  if (!disabled.includes('license-presence')) {
    maxPoints += weights.LICENSE_PRESENCE;
    if (licensePath) {
      earnedPoints += weights.LICENSE_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.CRITICAL,
        message: 'No LICENSE file was found. Without one, others may be unsure how they are allowed to use your project.'
      });
    }
  }

  if (!disabled.includes('contributing-presence')) {
    maxPoints += weights.CONTRIBUTING_PRESENCE;
    if (contributingPath) {
      earnedPoints += weights.CONTRIBUTING_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.CRITICAL,
        message: 'No CONTRIBUTING.md was found. Adding one helps new contributors know how to get involved.'
      });
    }
  }

  if (!disabled.includes('gitignore-presence')) {
    maxPoints += weights.GITIGNORE_PRESENCE;
    if (gitignorePath) {
      earnedPoints += weights.GITIGNORE_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.WARNING,
        message: 'No .gitignore was found. Without one, build artifacts or secrets could accidentally get committed.'
      });
    }
  }

  return {
    points: earnedPoints,
    maxPoints,
    issues,
    paths: {
      readmePath,
      licensePath,
      contributingPath,
      gitignorePath
    }
  };
}

module.exports = { runCoreFilesCheck };
