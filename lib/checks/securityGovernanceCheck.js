'use strict';

const { findExistingFile } = require('../fsUtils');
const { CORE_FILES, ISSUE_PREFIXES } = require('../constants');

function runSecurityGovernanceCheck(targetDir, weights, disabledChecks) {
  const issues = [];
  let earnedPoints = 0;
  const disabled = disabledChecks || [];
  let maxPoints = 0;

  const securityPath = findExistingFile(targetDir, CORE_FILES.SECURITY.candidates);
  const codeOfConductPath = findExistingFile(targetDir, CORE_FILES.CODE_OF_CONDUCT.candidates);

  if (!disabled.includes('security-policy')) {
    maxPoints += weights.SECURITY_POLICY_PRESENCE;
    if (securityPath) {
      earnedPoints += weights.SECURITY_POLICY_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No SECURITY.md was found. A security policy tells people how to responsibly report vulnerabilities.'
      });
    }
  }

  if (!disabled.includes('code-of-conduct')) {
    maxPoints += weights.CODE_OF_CONDUCT_PRESENCE;
    if (codeOfConductPath) {
      earnedPoints += weights.CODE_OF_CONDUCT_PRESENCE;
    } else {
      issues.push({
        prefix: ISSUE_PREFIXES.ADVICE,
        message: 'No CODE_OF_CONDUCT.md was found. This helps set clear expectations for respectful collaboration.'
      });
    }
  }

  return {
    points: earnedPoints,
    maxPoints,
    issues,
    paths: { securityPath, codeOfConductPath }
  };
}

module.exports = { runSecurityGovernanceCheck };
