'use strict';

function buildJsonReport(targetDir, result, meta) {
  const simplifiedBreakdown = {};

  for (const key of Object.keys(result.breakdown)) {
    const section = result.breakdown[key];
    simplifiedBreakdown[key] = {
      points: section.points,
      maxPoints: section.maxPoints
    };
  }

  return {
    tool: 'health-check',
    generatedAt: new Date().toISOString(),
    target: {
      path: targetDir,
      source: meta && meta.source ? meta.source : 'local',
      remoteUrl: meta && meta.remoteUrl ? meta.remoteUrl : null
    },
    score: result.score,
    grade: result.grade.letter,
    isPerfectScore: result.isPerfectScore,
    breakdown: simplifiedBreakdown,
    issues: result.issues.map((issue) => ({
      severity: issue.prefix.includes('CRITICAL') ? 'critical' : issue.prefix.includes('WARNING') ? 'warning' : 'advice',
      message: issue.message
    }))
  };
}

function printJsonReport(targetDir, result, meta) {
  const report = buildJsonReport(targetDir, result, meta);
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
}

module.exports = { buildJsonReport, printJsonReport };
