'use strict';

const { runStructuralCheck } = require('./checks/structuralCheck');
const { runCoreFilesCheck } = require('./checks/coreFilesCheck');
const { runReadmeContentCheck } = require('./checks/readmeContentCheck');
const { runCiCheck } = require('./checks/ciCheck');
const { runTestSetupCheck } = require('./checks/testSetupCheck');
const { runSecurityGovernanceCheck } = require('./checks/securityGovernanceCheck');
const { runPackageMetadataCheck } = require('./checks/packageMetadataCheck');
const { GRADE_BANDS } = require('./constants');

function determineGrade(score) {
  for (const band of GRADE_BANDS) {
    if (score >= band.min) {
      return { letter: band.letter, colorKey: band.colorKey };
    }
  }
  return { letter: 'F', colorKey: 'red' };
}

function runFullAudit(targetDir, config) {
  const weights = config.weights;
  const disabledChecks = config.disabledChecks;

  const structural = runStructuralCheck(targetDir, weights, disabledChecks);
  const coreFiles = runCoreFilesCheck(targetDir, weights, disabledChecks);
  const readmeContent = runReadmeContentCheck(coreFiles.paths.readmePath, weights, disabledChecks);
  const ci = runCiCheck(targetDir, weights, disabledChecks);
  const testSetup = runTestSetupCheck(targetDir, weights, disabledChecks);
  const securityGovernance = runSecurityGovernanceCheck(targetDir, weights, disabledChecks);
  const packageMetadata = runPackageMetadataCheck(targetDir, weights, disabledChecks);

  const breakdown = {
    structural,
    coreFiles,
    readmeContent,
    ci,
    testSetup,
    securityGovernance,
    packageMetadata
  };

  const rawEarned = Object.values(breakdown).reduce((sum, section) => sum + section.points, 0);
  const rawMax = Object.values(breakdown).reduce((sum, section) => sum + section.maxPoints, 0);

  const normalizedScore = rawMax > 0 ? Math.round((rawEarned / rawMax) * 100) : 0;
  const clampedScore = Math.max(0, Math.min(100, normalizedScore));

  const allIssues = Object.values(breakdown).reduce((acc, section) => acc.concat(section.issues), []);

  const grade = determineGrade(clampedScore);

  return {
    score: clampedScore,
    grade,
    issues: allIssues,
    breakdown,
    isPerfectScore: clampedScore === 100
  };
}

module.exports = { runFullAudit, determineGrade };
