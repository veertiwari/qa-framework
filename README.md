# qa-framework

Shared Playwright and API test utilities, published to GitHub Packages.
Common framework for library and utility files.

## Setup

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
```

Commit the generated `package-lock.json`. The CI workflow uses `npm ci`, which requires it.

Replace `@yourorg` in `package.json` and `.github/workflows/release.yml` with your organization name.

## Release

1. Open a PR to `main`. The `validate` job runs lint, typecheck, tests, and build.
2. Bump `version` in `package.json` in the PR.
3. Merge. The workflow publishes the new version and creates a GitHub release.
