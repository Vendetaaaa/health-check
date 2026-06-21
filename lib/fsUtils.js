'use strict';

const fs = require('fs');
const path = require('path');

class TargetNotFoundError extends Error {
  constructor(targetPath) {
    super(`The path "${targetPath}" does not exist.`);
    this.name = 'TargetNotFoundError';
    this.targetPath = targetPath;
  }
}

class TargetNotADirectoryError extends Error {
  constructor(targetPath) {
    super(`The path "${targetPath}" exists but is not a directory.`);
    this.name = 'TargetNotADirectoryError';
    this.targetPath = targetPath;
  }
}

class TargetNotReadableError extends Error {
  constructor(targetPath, originalMessage) {
    super(`The path "${targetPath}" could not be read: ${originalMessage}`);
    this.name = 'TargetNotReadableError';
    this.targetPath = targetPath;
  }
}

function resolveTargetDirectory(inputPath) {
  const resolved = path.resolve(inputPath || process.cwd());

  let stats;
  try {
    stats = fs.statSync(resolved);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      throw new TargetNotFoundError(resolved);
    }
    throw new TargetNotReadableError(resolved, err.message);
  }

  if (!stats.isDirectory()) {
    throw new TargetNotADirectoryError(resolved);
  }

  try {
    fs.accessSync(resolved, fs.constants.R_OK);
  } catch (err) {
    throw new TargetNotReadableError(resolved, err.message);
  }

  return resolved;
}

function safeListDir(dirPath) {
  try {
    return fs.readdirSync(dirPath);
  } catch (err) {
    return [];
  }
}

function findExistingFile(baseDir, candidates) {
  for (const candidate of candidates) {
    const fullPath = path.join(baseDir, candidate);
    try {
      const stats = fs.statSync(fullPath);
      if (stats.isFile()) {
        return fullPath;
      }
    } catch (err) {
      continue;
    }
  }
  return null;
}

function safeReadFile(filePath) {
  if (!filePath) {
    return null;
  }
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    return null;
  }
}

function pathExists(targetPath) {
  try {
    fs.statSync(targetPath);
    return true;
  } catch (err) {
    return false;
  }
}

function isDirectory(targetPath) {
  try {
    return fs.statSync(targetPath).isDirectory();
  } catch (err) {
    return false;
  }
}

function isNonEmptyDirectory(targetPath) {
  try {
    const stats = fs.statSync(targetPath);
    if (!stats.isDirectory()) {
      return false;
    }
    const entries = fs.readdirSync(targetPath);
    return entries.length > 0;
  } catch (err) {
    return false;
  }
}

function findExistingPath(baseDir, candidates) {
  for (const candidate of candidates) {
    const fullPath = path.join(baseDir, candidate);
    try {
      const stats = fs.statSync(fullPath);
      if (stats.isFile()) {
        return fullPath;
      }
      if (stats.isDirectory() && isNonEmptyDirectory(fullPath)) {
        return fullPath;
      }
    } catch (err) {
      continue;
    }
  }
  return null;
}

function safeReadJson(filePath) {
  const content = safeReadFile(filePath);
  if (content === null) {
    return null;
  }
  try {
    return JSON.parse(content);
  } catch (err) {
    return null;
  }
}

module.exports = {
  TargetNotFoundError,
  TargetNotADirectoryError,
  TargetNotReadableError,
  resolveTargetDirectory,
  safeListDir,
  findExistingFile,
  findExistingPath,
  safeReadFile,
  safeReadJson,
  pathExists,
  isDirectory,
  isNonEmptyDirectory
};
