'use strict';

const path = require('path');
const chalk = require('chalk');
const { ISSUE_PREFIXES } = require('./constants');

const DIVIDER = '─'.repeat(60);

const GRADE_COLOR_MAP = {
  green: chalk.green.bold,
  yellow: chalk.yellow.bold,
  magenta: chalk.magenta.bold,
  red: chalk.red.bold
};

const CATEGORY_LABELS = {
  structural: 'Structural Integrity',
  coreFiles: 'Core Community Files',
  readmeContent: 'README Content Quality',
  ci: 'CI/CD Configuration',
  testSetup: 'Test Setup',
  securityGovernance: 'Security & Governance',
  packageMetadata: 'Package Metadata'
};

function printWelcomeHeader(targetDir, meta) {
  const folderName = path.basename(targetDir) || targetDir;
  console.log('');
  console.log(chalk.bold.cyan(DIVIDER));
  console.log(chalk.bold.cyan(' 🩺  Repo Health Scan'));
  console.log(chalk.bold.white(` Auditing: `) + chalk.bold.underline(folderName));

  if (meta && meta.source === 'remote') {
    console.log(chalk.dim(` Cloned from: ${meta.remoteUrl}`));
  } else {
    console.log(chalk.dim(` Full path: ${targetDir}`));
  }

  console.log(chalk.bold.cyan(DIVIDER));
  console.log('');
}

function printConfigNotice(configMeta) {
  if (!configMeta) {
    return;
  }
  if (configMeta.warning) {
    console.log(chalk.yellow(`⚠️  ${configMeta.warning}`));
    console.log('');
  } else if (configMeta.configPath) {
    console.log(chalk.dim(`Using custom settings from .reposcanrc.json`));
    console.log('');
  }
}

function printScoreSummary(result) {
  const colorFn = GRADE_COLOR_MAP[result.grade.colorKey] || chalk.white.bold;
  console.log(colorFn(`Score: ${result.score} / 100`));
  console.log(colorFn(`Grade: ${result.grade.letter}`));
  console.log('');
}

function printBreakdown(breakdown) {
  console.log(chalk.bold.white('Category Breakdown:'));

  for (const key of Object.keys(breakdown)) {
    const section = breakdown[key];
    if (section.maxPoints === 0) {
      continue;
    }
    const label = (CATEGORY_LABELS[key] || key).padEnd(24, ' ');
    console.log(chalk.white(`  ${label}`) + chalk.bold(`${section.points}/${section.maxPoints}`));
  }
  console.log('');
}

function colorizeIssuePrefix(prefix) {
  if (prefix === ISSUE_PREFIXES.CRITICAL) {
    return chalk.red.bold(prefix);
  }
  if (prefix === ISSUE_PREFIXES.WARNING) {
    return chalk.yellow.bold(prefix);
  }
  return chalk.blue.bold(prefix);
}

function printIssues(issues) {
  if (!issues || issues.length === 0) {
    return;
  }

  console.log(chalk.bold.white('Findings:'));
  issues.forEach((issue) => {
    console.log(`  ${colorizeIssuePrefix(issue.prefix)} ${issue.message}`);
  });
  console.log('');
}

function printPerfectScoreCelebration() {
  console.log(chalk.bgGreen.black.bold('  🎉  PERFECT SCORE!  🎉  '));
  console.log('');
  console.log(chalk.green.bold('Outstanding work! Your repository is in excellent shape.'));
  console.log(
    chalk.green(
      'Every core file is in place, your documentation is clear and complete, and your project follows strong community and CI practices.'
    )
  );
  console.log(chalk.green('Contributors and users alike will have a great first impression.'));
  console.log('');
}

function printEncouragingFooter(result) {
  if (result.isPerfectScore) {
    return;
  }

  if (result.score >= 80) {
    console.log(chalk.green('Great job! Just a few small tweaks away from a perfect score.'));
  } else if (result.score >= 50) {
    console.log(
      chalk.white(
        'You have a solid foundation. Addressing the items above will meaningfully improve your project health.'
      )
    );
  } else {
    console.log(
      chalk.white(
        'Every great open-source project starts somewhere. Tackle the critical items first, and your score will climb fast!'
      )
    );
  }
  console.log('');
}

function printFatalError(err) {
  console.log('');
  console.log(chalk.red.bold('🔴 [CRITICAL] Repo Health Scan could not complete.'));
  console.log(chalk.red(`  ${err.message}`));
  console.log('');
  console.log(chalk.dim('  Tip: double check the path or URL you provided and that you have permission to read it.'));
  console.log('');
}

function printCloningNotice(displayName) {
  console.log(chalk.cyan(`Cloning ${displayName} into a temporary directory...`));
}

function printReport(targetDir, result, meta, configMeta) {
  printWelcomeHeader(targetDir, meta);
  printConfigNotice(configMeta);
  printScoreSummary(result);
  printBreakdown(result.breakdown);
  printIssues(result.issues);

  if (result.isPerfectScore) {
    printPerfectScoreCelebration();
  } else {
    printEncouragingFooter(result);
  }

  console.log(chalk.bold.cyan(DIVIDER));
  console.log('');
}

module.exports = {
  printReport,
  printFatalError,
  printCloningNotice
};
