'use strict';

const path = require('path');
const { safeReadJson, findExistingPath, pathExists } = require('../fsUtils');
const { ISSUE_TEMPLATE_PATHS, PR_TEMPLATE_PATHS, ISSUE_PREFIXES } = require('../constants');

function runPackageMetadataCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  let earnedPoints = 0;
  let maxPoints = 0;
  const disabled = disabledChecks || [];

  const packageJsonPath = path.join(targetDir, 'package.json');
  const hasPackageJson = pathExists(packageJsonPath);
  const packageJson = hasPackageJson ? safeReadJson(packageJsonPath) : null;

  if (hasPackageJson && packageJson) {
    if (!disabled.includes('package-description')) {
      maxPoints += weights.PACKAGE_DESCRIPTION_PRESENT;
      if (typeof packageJson.description === 'string' && packageJson.description.trim().length > 0) {
        earnedPoints += weights.PACKAGE_DESCRIPTION_PRESENT;
      } else {
        issues.push({
          prefix: ISSUE_PREFIXES.ADVICE,
          message: 'Your package.json is missing a "description" field. This shows up on npm and GitHub previews.'
        });
      }
    }

    if (!disabled.includes('package-repository-field')) {
      maxPoints += weights.PACKAGE_REPOSITORY_FIELD;
      if (packageJson.repository !== undefined && packageJson.repository !== null && packageJson.repository !== '') {
        earnedPoints += weights.PACKAGE_REPOSITORY_FIELD;
      } else {
        issues.push({
          prefix: ISSUE_PREFIXES.ADVICE,
          message: 'Your package.json is missing a "repository" field, which helps npm link back to your source code.'
        });
      }
    }

    if (!disabled.includes('package-scripts')) {
      maxPoints += weights.PACKAGE_HAS_SCRIPTS;
      const hasScripts =
        typeof packageJson.scripts === 'object' &&
        packageJson.scripts !== null &&
        Object.keys(packageJson.scripts).length > 0;
      if (hasScripts) {
        earnedPoints += weights.PACKAGE_HAS_SCRIPTS;
      } else {
        issues.push({
          prefix: ISSUE_PREFIXES.ADVICE,
          message: 'Your package.json has no defined "scripts". Common entries like "test" or "start" help others run your project quickly.'
        });
      }
    }
  } else if (hasPackageJson && !packageJson) {
    issues.push({
      prefix: ISSUE_PREFIXES.WARNING,
      message: 'A package.json was found but could not be parsed as valid JSON.'
    });
  }

  if (!disabled.includes('issue-template')) {
    maxPoints += weights.ISSUE_TEMPLATE_PRESENCE;
    const issueTemplatePath = findExistingPath(targetDir, ISSUE_TEMPLATE_PATHS);
    if (issueTemplatePath) {
      earnedPoints += weights.ISSUE_TEMPLATE_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No GitHub issue template was found. Templates help contributors file clearer, more actionable issues.'
      });
    }
  }

  if (!disabled.includes('pr-template')) {
    maxPoints += weights.PR_TEMPLATE_PRESENCE;
    const prTemplatePath = findExistingPath(targetDir, PR_TEMPLATE_PATHS);
    if (prTemplatePath) {
      earnedPoints += weights.PR_TEMPLATE_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No pull request template was found. This helps contributors describe their changes consistently.'
      });
    }
  }

  return { points: earnedPoints, maxPoints, issues };
}

module.exports = { runPackageMetadataCheck };
