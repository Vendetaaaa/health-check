'use strict';

const path = require('path');
const { safeReadJson, pathExists } = require('./fsUtils');
const { CONFIG_FILE_NAME, SCORING } = require('./constants');

class InvalidConfigError extends Error {
  constructor(configPath, reason) {
    super(`The config file at "${configPath}" is invalid: ${reason}`);
    this.name = 'InvalidConfigError';
    this.configPath = configPath;
  }
}

function getDefaultConfig() {
  return {
    disabledChecks: [],
    weights: Object.assign({}, SCORING)
  };
}

function validateConfigShape(rawConfig, configPath) {
  if (typeof rawConfig !== 'object' || rawConfig === null || Array.isArray(rawConfig)) {
    throw new InvalidConfigError(configPath, 'expected a JSON object at the top level.');
  }

  if (rawConfig.disabledChecks !== undefined && !Array.isArray(rawConfig.disabledChecks)) {
    throw new InvalidConfigError(configPath, '"disabledChecks" must be an array of strings.');
  }

  if (rawConfig.weights !== undefined) {
    if (typeof rawConfig.weights !== 'object' || rawConfig.weights === null) {
      throw new InvalidConfigError(configPath, '"weights" must be an object.');
    }
    for (const key of Object.keys(rawConfig.weights)) {
      if (typeof rawConfig.weights[key] !== 'number' || rawConfig.weights[key] < 0) {
        throw new InvalidConfigError(configPath, `weight "${key}" must be a non-negative number.`);
      }
    }
  }
}

function loadConfig(targetDir) {
  const configPath = path.join(targetDir, CONFIG_FILE_NAME);

  if (!pathExists(configPath)) {
    return { config: getDefaultConfig(), configPath: null, warning: null };
  }

  const rawConfig = safeReadJson(configPath);

  if (rawConfig === null) {
    return {
      config: getDefaultConfig(),
      configPath,
      warning: `Found ${CONFIG_FILE_NAME} but it could not be parsed as valid JSON. Using default settings instead.`
    };
  }

  try {
    validateConfigShape(rawConfig, configPath);
  } catch (err) {
    return {
      config: getDefaultConfig(),
      configPath,
      warning: `${err.message} Using default settings instead.`
    };
  }

  const mergedWeights = Object.assign({}, SCORING, rawConfig.weights || {});
  const disabledChecks = rawConfig.disabledChecks || [];

  return {
    config: { disabledChecks, weights: mergedWeights },
    configPath,
    warning: null
  };
}

module.exports = {
  loadConfig,
  getDefaultConfig,
  InvalidConfigError
};
