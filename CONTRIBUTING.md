# Contributing to Repo Health Scan

Thanks for considering a contribution! This project stays small and dependency-light on purpose, so even modest changes go a long way.

## Getting started

1. Fork the repository and clone your fork locally.
2. Install dependencies with `npm install`.
3. Make your changes inside `lib/` or `scan.js`.
4. Test your changes by running the tool against a few real repositories:
   ```bash
   node scan.js /path/to/some/repo
   ```

## Guidelines

- Keep the source code comment-free, in line with the project's existing style. Clarity should come from naming and structure, not inline notes.
- Favor small, focused modules. If you're adding a new check, give it its own file under `lib/checks/` and wire it into `lib/scorer.js`.
- Every new filesystem operation should fail gracefully. This tool is meant to run safely against any folder a user points it at, including empty, broken, or permission-restricted ones.
- Keep terminal output friendly and encouraging, even when reporting problems. The goal is to help people improve their projects, not to scold them.

## Reporting issues

If you find a bug or have an idea for a new check, please open an issue describing:

- What you expected to happen
- What actually happened
- The repository structure or README content that triggered the issue, if relevant

## Submitting changes

Open a pull request with a clear description of what changed and why. Small, single-purpose PRs are easier to review and merge quickly.
