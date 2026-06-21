'use strict';

const VERSION = require('../package.json').version;

const HELP_TEXT = `
health-check v${VERSION}

Audit a repository's structural health, community readiness, CI/CD setup,
security posture, and documentation quality.

Usage:
  health-check [path-or-github-url] [options]

Arguments:
  path-or-github-url   A local folder path, or a GitHub repository URL.
                        Defaults to the current working directory.

Options:
  --json                Output the full report as JSON instead of formatted text.
  --no-color            Disable colored output.
  -h, --help            Show this help message.
  -v, --version         Show the installed version.

Examples:
  health-check
  health-check ./my-project
  health-check https://github.com/owner/repo
  health-check ./my-project --json > report.json
`;

function parseArgs(argv) {
  const args = argv.slice(2);
  const result = {
    target: null,
    json: false,
    noColor: false,
    help: false,
    version: false
  };

  for (const arg of args) {
    if (arg === '-h' || arg === '--help') {
      result.help = true;
    } else if (arg === '-v' || arg === '--version') {
      result.version = true;
    } else if (arg === '--json') {
      result.json = true;
    } else if (arg === '--no-color') {
      result.noColor = true;
    } else if (arg.startsWith('-')) {
      result.unknownFlag = arg;
    } else if (result.target === null) {
      result.target = arg;
    }
  }

  return result;
}

module.exports = { parseArgs, HELP_TEXT, VERSION };
