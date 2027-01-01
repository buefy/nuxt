# Contributing to @buefy/nuxt

Thank you for helping! This guide replaces the [guide for all Buefy repositories](https://github.com/buefy/.github/blob/main/CONTRIBUTING.md) where they differ, mainly on releases. The [Code of Conduct](https://github.com/buefy/.github/blob/main/CODE_OF_CONDUCT.md) and [security policy](https://github.com/buefy/.github/blob/main/SECURITY.md) apply here too.

## What belongs here

The module only connects Buefy to Nuxt. Report a problem that also happens without Nuxt to [Buefy](https://github.com/buefy/buefy/issues). Please open an issue before you add an option, because every option has to be supported for a long time.

## Set up

You need Node.js 22 or later.

```sh
npm install
npx playwright-core install chromium
npm run dev:prepare
npm run dev # the test app, in test/fixtures/basic
```

## Before you open a pull request

```sh
npm run dev:prepare
npm run format
npm run test:types
npm test
npm pack
```

To use a Chromium that is already installed, set `CHROMIUM_PATH` for `npm test`. `BROWSER=firefox npm test` uses Firefox, after `npx playwright-core install firefox`. `webkit`, the engine of Safari, works the same way. CI also runs the tests with the oldest supported versions, with Buefy's newest release candidate, and `node test/package.mjs`, which installs the packed module in a new app.

- Add a test for a change in behavior, and update the README if users will notice it.
- Don't silence a hydration warning to make a test pass. If the cause is in Buefy, mark the test with `fails` for the versions that have the bug, as in `test/utils.ts`, and link to the Buefy issue.
- The release candidate job isn't required for merging. If only that job fails, find out if the cause is in the module or in Buefy, and report it before Buefy's release.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for the pull request's title, such as `fix: load the CSS first`. It becomes the commit message.
- Don't change the version. Maintainers do that for a release.
- Say in the pull request if it contains AI-generated code. You are responsible for that code, so read and test it first.

## Releasing (maintainers)

Merging a pull request does **not** publish anything. The module has its own version, separate from Buefy's.

1. Run `npm version <version> --no-git-tag-version`, and merge the change in a pull request called `release: v<version>`.
2. [Create a GitHub release](https://github.com/buefy/nuxt/releases/new) from `main` with the tag `v<version>`, and generate its notes. They are the changelog.
3. Approve the run of [`npm_deploy.yml`](.github/workflows/npm_deploy.yml), which tests the module and publishes it.

| Version                          | npm tag                                           |
| -------------------------------- | ------------------------------------------------- |
| Full release, such as `0.2.0`    | `latest`                                          |
| Prerelease, such as `0.2.0-rc.0` | Named after the prerelease (`rc`), never `latest` |

If a run fails, fix the cause and run it again. It skips a version that is already on npm.

npm trusts the workflow through [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token. That depends on the name of the workflow file and on the `npm-publish` environment, so don't rename them.
