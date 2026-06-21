'use strict';

const SCORING = {
  STRUCTURAL_BASE: 15,
  README_PRESENCE: 12,
  LICENSE_PRESENCE: 8,
  CONTRIBUTING_PRESENCE: 6,
  GITIGNORE_PRESENCE: 4,
  README_LENGTH_BONUS: 5,
  README_INSTALLATION_BONUS: 5,
  README_USAGE_BONUS: 5,
  CI_CONFIG_PRESENCE: 8,
  TEST_SETUP_PRESENCE: 7,
  SECURITY_POLICY_PRESENCE: 5,
  CODE_OF_CONDUCT_PRESENCE: 5,
  PACKAGE_DESCRIPTION_PRESENT: 3,
  PACKAGE_REPOSITORY_FIELD: 3,
  PACKAGE_HAS_SCRIPTS: 3,
  ISSUE_TEMPLATE_PRESENCE: 3,
  PR_TEMPLATE_PRESENCE: 3,
  MAX_SCORE: 100
};

const THRESHOLDS = {
  README_MIN_LENGTH: 200
};

const CORE_FILES = {
  README: {
    candidates: ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'README'],
    label: 'README.md'
  },
  LICENSE: {
    candidates: ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license', 'License.md', 'COPYING'],
    label: 'LICENSE'
  },
  CONTRIBUTING: {
    candidates: ['CONTRIBUTING.md', 'contributing.md', '.github/CONTRIBUTING.md', 'CONTRIBUTING'],
    label: 'CONTRIBUTING.md'
  },
  GITIGNORE: {
    candidates: ['.gitignore'],
    label: '.gitignore'
  },
  SECURITY: {
    candidates: ['SECURITY.md', '.github/SECURITY.md', 'security.md'],
    label: 'SECURITY.md'
  },
  CODE_OF_CONDUCT: {
    candidates: ['CODE_OF_CONDUCT.md', '.github/CODE_OF_CONDUCT.md', 'code_of_conduct.md'],
    label: 'CODE_OF_CONDUCT.md'
  }
};

const CI_CONFIG_PATHS = [
  '.github/workflows',
  '.gitlab-ci.yml',
  '.travis.yml',
  'azure-pipelines.yml',
  '.circleci/config.yml',
  'Jenkinsfile',
  '.appveyor.yml',
  'bitbucket-pipelines.yml'
];

const TEST_INDICATOR_PATHS = [
  'test',
  'tests',
  '__tests__',
  'spec',
  'jest.config.js',
  'jest.config.json',
  'vitest.config.js',
  'vitest.config.ts',
  'karma.conf.js',
  '.mocharc.json',
  '.mocharc.js'
];

const ISSUE_TEMPLATE_PATHS = [
  '.github/ISSUE_TEMPLATE',
  '.github/ISSUE_TEMPLATE.md',
  '.github/issue_template.md'
];

const PR_TEMPLATE_PATHS = [
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/pull_request_template.md',
  'PULL_REQUEST_TEMPLATE.md'
];

const GRADE_BANDS = [
  { min: 90, letter: 'A', colorKey: 'green' },
  { min: 80, letter: 'B', colorKey: 'green' },
  { min: 70, letter: 'C', colorKey: 'yellow' },
  { min: 50, letter: 'D', colorKey: 'magenta' },
  { min: 0, letter: 'F', colorKey: 'red' }
];

const README_SECTION_PATTERNS = {
  installation: /#{1,6}\s*(installation|install|getting started|setup)\b/i,
  usage: /#{1,6}\s*(usage|how to use|examples?|quick start)\b/i
};

const ISSUE_PREFIXES = {
  CRITICAL: '🔴 [CRITICAL]',
  WARNING: '⚠️  [WARNING]',
  ADVICE: '💡 [ADVICE]'
};

const CONFIG_FILE_NAME = '.reposcanrc.json';

const GITHUB_URL_PATTERN = /^(https?:\/\/)?(www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+)/i;

module.exports = {
  SCORING,
  THRESHOLDS,
  CORE_FILES,
  CI_CONFIG_PATHS,
  TEST_INDICATOR_PATHS,
  ISSUE_TEMPLATE_PATHS,
  PR_TEMPLATE_PATHS,
  GRADE_BANDS,
  README_SECTION_PATTERNS,
  ISSUE_PREFIXES,
  CONFIG_FILE_NAME,
  GITHUB_URL_PATTERN
};
