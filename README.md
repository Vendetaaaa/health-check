# Repo Health Scan

A command-line tool that audits a repository's structural health, community readiness, CI/CD setup, security posture, and documentation quality and gives you a clear, with a score so you can make it better.

You feed the tool a local file or a link to the repo and the magic starts.

## Why use this?

If you maintain an open-source project, the basics matter more than people think: a README that explains itself, a LICENSE that sets expectations, a CONTRIBUTING guide that welcomes help, CI that catches problems early, and a clear security policy. This tool checks all of that automatically and tells you exactly what's missing, with zero guesswork.

## Features

- 100-point scoring system across seven categories: structure, core community files, README quality, CI/CD, tests, security & governance, and package metadata
- Letter grades (A through F) with color-coded terminal output
- Issues categorized by severity: 
1. critical, 
2. warning, 
3. advice;
- Works on local folders **or** remote GitHub repository URLs (auto-clones, audits, then cleans up automatically)
- Optional `--json` output for CI pipelines and scripting
- Customizable via an optional `.reposcanrc.json` config file (disable checks, reweight categories)
- Handles missing folders, bad permissions, empty repos, broken configs, and failed clones without ever crashing
- Zero external runtime dependencies beyond `chalk`

## Installation

Clone or download this repository, then install dependencies:

```bash
git clone https://github.com/Vendetaaaa/health-check
cd Health-check
npm install
```

> Node.js 14 or later is required. To scan remote GitHub URLs, `git` must also be installed and available on your PATH.
> You can also install it globally so the `health-check` command is available anywhere on your machine:

```bash
npm install -g .
```

## Usage

Run it against any local repository by passing the path:

```bash
node scan.js /path/to/your/repo (e.g. C:\Users\User\...)
```

Or point it directly at a public GitHub repository:

```bash
node scan.js https://github.com/username/name_of_repo
```

If you omit the path, it scans your current working directory:

```bash
cd my-project
node scan.js
```

If you installed it globally, you can drop the `node` prefix:

```bash
health-check /path/to/your/repo
```

### CLI options

```
Usage:
  health-check [path-or-github-url] [options]

Arguments:
  path-or-github-url   A local folder path, or a GitHub repository URL.
                        Defaults to the current working directory.

Options:
  --json                Output the full report as JSON instead of formatted text.
  --no-color            Disable colored output.
  -h, --help            Show the help message.
  -v, --version         Show the installed version.
```

### Example output

```
────────────────────────────────────────────────────────────
 🩺  Repo Health Scan
 Auditing: my-project
 Full path: /home/user/projects/my-project
────────────────────────────────────────────────────────────

Score: 78 / 100
Grade: C

Category Breakdown:
  Structural Integrity   15/15
  Core Community Files   24/30
  README Content Quality 10/15
  CI/CD Configuration    8/8
  Test Setup             0/7
  Security & Governance  10/10
  Package Metadata       11/15

Findings:
  🔴 [CRITICAL] No CONTRIBUTING.md was found. Adding one helps new contributors know how to get involved.
  💡 [ADVICE] No test directory or test script was detected. Even a small test suite builds confidence for contributors and users.
  💡 [ADVICE] No "Usage" or "Examples" section was detected. Showing how to use your project helps it click for newcomers.

You have a solid foundation. Addressing the items above will meaningfully improve your project health.
────────────────────────────────────────────────────────────
```

### JSON output

Pass `--json` to get a machine-readable report, useful for CI pipelines or further scripting:

```bash
node scan.js ./my-project --json > report.json
```

```json
{
  "tool": "health-check",
  "generatedAt": "2026-06-21T15:31:01.059Z",
  "target": { "path": "/home/user/my-project", "source": "local", "remoteUrl": null },
  "score": 78,
  "grade": "C",
  "isPerfectScore": false,
  "breakdown": {
    "structural": { "points": 15, "maxPoints": 15 },
    "coreFiles": { "points": 24, "maxPoints": 30 }
  },
  "issues": [
    { "severity": "critical", "message": "No CONTRIBUTING.md was found..." }
  ]
}
```

When scanning a GitHub URL, `target.source` is `"remote"` and `target.remoteUrl` reflects the cloned repository.

## How scoring works

| Category | Points |
| --- | --- |
| Structural Integrity (Git repo, sensible layout) | 15 |
| README.md present | 12 |
| LICENSE present | 8 |
| CONTRIBUTING.md present | 6 |
| .gitignore present | 4 |
| README length > 200 characters | 5 |
| README has an Installation section | 5 |
| README has a Usage section | 5 |
| CI/CD configuration detected | 8 |
| Test setup detected | 7 |
| SECURITY.md present | 5 |
| CODE_OF_CONDUCT.md present | 5 |
| package.json has a description | 3 |
| package.json has a repository field | 3 |
| package.json defines scripts | 3 |
| GitHub issue template present | 3 |
| GitHub pull request template present | 3 |

| Score | Grade |
| --- | --- |
| 90–100 | A |
| 80–89 | B |
| 70–79 | C |
| 50–69 | D |
| Below 50 | F |

## Customizing checks with `.reposcanrc.json`

Drop a `.reposcanrc.json` file in the root of the repository being scanned to disable specific checks or change their point values. Both fields are optional.

```json
{
  "disabledChecks": ["ci-cd", "test-setup"],
  "weights": {
    "README_PRESENCE": 20,
    "LICENSE_PRESENCE": 5
  }
}
```

Available check identifiers for `disabledChecks`:

`structural-integrity`, `readme-presence`, `license-presence`, `contributing-presence`, `gitignore-presence`, `readme-length`, `readme-installation-section`, `readme-usage-section`, `ci-cd`, `test-setup`, `security-policy`, `code-of-conduct`, `package-description`, `package-repository-field`, `package-scripts`, `issue-template`, `pr-template`

When checks are disabled, the score is normalized against the remaining enabled checks, so a perfect score is still achievable. If the config file is missing or malformed, the tool falls back to default settings and prints a warning rather than failing.

## Exit codes

`health-check` exits with code `0` when the audited repository scores 50 or higher, and code `1` otherwise. This makes it easy to wire into CI pipelines as a basic health gate.

## Contributing

Contributions are welcome. Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on getting started.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
