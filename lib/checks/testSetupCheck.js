'use strict';

const { findExistingPath, safeReadJson } = require('../fsUtils');
const path = require('path');
const { TEST_INDICATOR_PATHS, ISSUE_PREFIXES } = require('../constants');

function hasTestScript(targetDir) {
  const packageJsonPath = path.join(targetDir, 'package.json');
  const packageJson = safeReadJson(packageJsonPath);

  if (!packageJson || typeof packageJson.scripts !== 'object' || packageJson.scripts === null) {
    return false;
  }

  const testScript = packageJson.scripts.test;
  return typeof testScript === 'string' && testScript.trim().length > 0 && testScript.trim() !== 'echo "Error: no test specified" && exit 1';
}

function runTestSetupCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  const disabled = disabledChecks || [];

  if (disabled.includes('test-setup')) {
    return { points: 0, maxPoints: 0, issues };
  }

  const maxPoints = weights.TEST_SETUP_PRESENCE;
  const testPath = findExistingPath(targetDir, TEST_INDICATOR_PATHS);
  const definesTestScript = hasTestScript(targetDir);

  if (testPath || definesTestScript) {
    return { points: maxPoints, maxPoints, issues };
  }

  issues.push({
    prefix: ISSUE_PREFIXES.ADVICE,
    message: 'No test directory or test script was detected. Even a small test suite builds confidence for contributors and users.'
  });

  return { points: 0, maxPoints, issues };
}

module.exports = { runTestSetupCheck };
