'use strict';

const path = require('path');
const { safeListDir, pathExists, isDirectory } = require('../fsUtils');
const { ISSUE_PREFIXES } = require('../constants');

function runStructuralCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  const disabled = disabledChecks || [];
  const maxPoints = disabled.includes('structural-integrity') ? 0 : weights.STRUCTURAL_BASE;
  let earnedPoints = maxPoints;

  if (disabled.includes('structural-integrity')) {
    return { points: 0, maxPoints: 0, issues };
  }

  const entries = safeListDir(targetDir);

  if (entries.length === 0) {
    issues.push({
      prefix: ISSUE_PREFIXES.CRITICAL,
      message: 'The target directory appears to be empty or unreadable. There is nothing here to audit yet.'
    });
    return { points: 0, maxPoints, issues };
  }

  const gitDirPath = path.join(targetDir, '.git');
  const hasGitFolder = isDirectory(gitDirPath);

  if (!hasGitFolder) {
    earnedPoints -= Math.round(maxPoints * 0.4);
    issues.push({
      prefix: ISSUE_PREFIXES.WARNING,
      message: 'No .git directory was found. This does not look like an initialized Git repository yet.'
    });
  }

  const packageJsonPath = path.join(targetDir, 'package.json');
  const hasPackageJson = pathExists(packageJsonPath);

  const looksLikeNodeProject = entries.some((entry) => {
    return entry === 'node_modules' || entry === 'package.json' || entry === 'package-lock.json';
  });

  if (looksLikeNodeProject && !hasPackageJson) {
    earnedPoints -= Math.round(maxPoints * 0.15);
    issues.push({
      prefix: ISSUE_PREFIXES.ADVICE,
      message: 'This looks like a Node.js project, but no package.json was found at the root.'
    });
  }

  earnedPoints = Math.max(0, Math.min(maxPoints, earnedPoints));

  return { points: earnedPoints, maxPoints, issues };
}

module.exports = { runStructuralCheck };
