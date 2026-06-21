'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { GITHUB_URL_PATTERN } = require('./constants');

class GitNotInstalledError extends Error {
  constructor() {
    super('Git does not appear to be installed, or is not available on your PATH.');
    this.name = 'GitNotInstalledError';
  }
}

class InvalidGithubUrlError extends Error {
  constructor(rawInput) {
    super(`"${rawInput}" does not look like a valid GitHub repository URL.`);
    this.name = 'InvalidGithubUrlError';
    this.rawInput = rawInput;
  }
}

class CloneFailedError extends Error {
  constructor(rawInput, originalMessage) {
    super(`Failed to clone "${rawInput}". ${originalMessage}`);
    this.name = 'CloneFailedError';
    this.rawInput = rawInput;
  }
}

function isGithubUrl(input) {
  if (!input || typeof input !== 'string') {
    return false;
  }
  return GITHUB_URL_PATTERN.test(input.trim());
}

function normalizeGithubUrl(input) {
  const match = input.trim().match(GITHUB_URL_PATTERN);
  if (!match) {
    throw new InvalidGithubUrlError(input);
  }
  const owner = match[3];
  let repo = match[4];
  repo = repo.replace(/\.git$/i, '');
  return {
    cloneUrl: `https://github.com/${owner}/${repo}.git`,
    displayName: `${owner}/${repo}`
  };
}

function isGitInstalled() {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' });
    return true;
  } catch (err) {
    return false;
  }
}

function createTempCloneDir(displayName) {
  const safeSuffix = displayName.replace(/[^a-zA-Z0-9-_]/g, '-');
  const uniqueId = crypto.randomBytes(4).toString('hex');
  const dirName = `health-check-${safeSuffix}-${uniqueId}`;
  const fullPath = path.join(os.tmpdir(), dirName);
  fs.mkdirSync(fullPath, { recursive: true });
  return fullPath;
}

function cloneRepository(rawInput) {
  if (!isGitInstalled()) {
    throw new GitNotInstalledError();
  }

  const { cloneUrl, displayName } = normalizeGithubUrl(rawInput);
  const tempDir = createTempCloneDir(displayName);

  try {
    execFileSync('git', ['clone', '--depth', '1', '--quiet', cloneUrl, tempDir], {
      stdio: 'pipe',
      timeout: 60000
    });
  } catch (err) {
    cleanupTempDir(tempDir);
    const stderrText = err.stderr ? err.stderr.toString().trim() : err.message;
    throw new CloneFailedError(rawInput, stderrText);
  }

  return { path: tempDir, displayName, cloneUrl };
}

function cleanupTempDir(dirPath) {
  if (!dirPath) {
    return;
  }
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch (err) {
    return;
  }
}

module.exports = {
  GitNotInstalledError,
  InvalidGithubUrlError,
  CloneFailedError,
  isGithubUrl,
  normalizeGithubUrl,
  isGitInstalled,
  cloneRepository,
  cleanupTempDir
};
