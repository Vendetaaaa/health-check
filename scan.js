#!/usr/bin/env node

'use strict';

const { parseArgs, HELP_TEXT, VERSION } = require('./lib/cliArgs');

const earlyCliOptions = parseArgs(process.argv);

if (earlyCliOptions.noColor) {
  process.env.FORCE_COLOR = '0';
}

const {
  resolveTargetDirectory,
  TargetNotFoundError,
  TargetNotADirectoryError,
  TargetNotReadableError
} = require('./lib/fsUtils');
const { runFullAudit } = require('./lib/scorer');
const { printReport, printFatalError, printCloningNotice } = require('./lib/reporter');
const { loadConfig } = require('./lib/config');
const { printJsonReport } = require('./lib/jsonExporter');
const {
  isGithubUrl,
  cloneRepository,
  cleanupTempDir,
  GitNotInstalledError,
  InvalidGithubUrlError,
  CloneFailedError
} = require('./lib/remoteRepo');

function handleResolutionError(err, asJson) {
  if (asJson) {
    process.stdout.write(JSON.stringify({ error: err.name, message: err.message }, null, 2) + '\n');
  } else {
    printFatalError(err);
  }
  process.exitCode = 1;
}

function main() {
  const cliOptions = earlyCliOptions;

  if (cliOptions.help) {
    console.log(HELP_TEXT);
    return;
  }

  if (cliOptions.version) {
    console.log(VERSION);
    return;
  }

  if (cliOptions.unknownFlag) {
    console.log(`Unknown option: ${cliOptions.unknownFlag}`);
    console.log('Run with --help to see available options.');
    process.exitCode = 1;
    return;
  }

  const rawTarget = cliOptions.target;
  let tempDirToCleanup = null;

  let meta = { source: 'local', remoteUrl: null };

  if (rawTarget && isGithubUrl(rawTarget)) {
    if (!cliOptions.json) {
      printCloningNotice(rawTarget);
    }
    try {
      const cloneResult = cloneRepository(rawTarget);
      tempDirToCleanup = cloneResult.path;
      meta = { source: 'remote', remoteUrl: cloneResult.cloneUrl };
    } catch (err) {
      if (
        err instanceof GitNotInstalledError ||
        err instanceof InvalidGithubUrlError ||
        err instanceof CloneFailedError
      ) {
        handleResolutionError(err, cliOptions.json);
        return;
      }
      throw err;
    }
  }

  const pathToScan = tempDirToCleanup || rawTarget;

  let targetDir;
  try {
    targetDir = resolveTargetDirectory(pathToScan);
  } catch (err) {
    cleanupTempDir(tempDirToCleanup);
    if (
      err instanceof TargetNotFoundError ||
      err instanceof TargetNotADirectoryError ||
      err instanceof TargetNotReadableError
    ) {
      handleResolutionError(err, cliOptions.json);
      return;
    }
    throw err;
  }

  let configResult;
  try {
    configResult = loadConfig(targetDir);
  } catch (err) {
    cleanupTempDir(tempDirToCleanup);
    handleResolutionError(err, cliOptions.json);
    return;
  }

  let result;
  try {
    result = runFullAudit(targetDir, configResult.config);
  } catch (err) {
    cleanupTempDir(tempDirToCleanup);
    handleResolutionError(err, cliOptions.json);
    return;
  }

  if (cliOptions.json) {
    printJsonReport(targetDir, result, meta);
  } else {
    printReport(targetDir, result, meta, configResult);
  }

  cleanupTempDir(tempDirToCleanup);

  process.exitCode = result.isPerfectScore || result.score >= 50 ? 0 : 1;
}

process.on('uncaughtException', (err) => {
  printFatalError(err);
  process.exitCode = 1;
});

main();
