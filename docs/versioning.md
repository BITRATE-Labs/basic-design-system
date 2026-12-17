# Versions and upgrades

An app chooses a major once. When its routine dependency update includes the design system, the package manager can pick up the latest stable minor and patch in that major. Commit the reviewed lockfile with the product change. A library release alone does not change a deployed app or open a product pull request.

## Choosing a version

Use the [Git dependency](../README.md#use-it-in-a-product) in the package that imports the UI. The suffix `#semver:0.x` accepts stable `0.y.z` tags, including `v0.2.0`, and excludes `v1.0.0` and prereleases. An app moving to major 1 opts in with `#semver:1.x`. Avoid version-shaped branch names because [npm also resolves matching Git refs](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#git-urls-as-dependencies).

[Semantic Versioning](https://semver.org/) allows breaking changes before 1.0. This project makes a stronger promise for the 0.x line. We reserve breaking changes for the next major. A [caret range](https://github.com/npm/node-semver#caret-ranges-123-025-004) such as `^0.1.0` would stop before the next minor.

| Change                                                    | Version | Example                                                                                                         |
| --------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| Fix existing behaviour within the current contract        | Patch   | Restore focus after removing a filter                                                                           |
| Add an opt-in capability that keeps existing uses working | Minor   | Add a button variant                                                                                            |
| Require action by existing consumers                      | Major   | Remove a prop, change default interaction, narrow supported peers, rename a token or require a layout migration |

## Updating an app

Use the product's normal dependency refresh or run the middle command in the package that declares the dependency. An ordinary install can reuse the same lockfile indefinitely.

| Product tool                                                    | Refresh on the working branch              | Reproduce the reviewed revision  |
| --------------------------------------------------------------- | ------------------------------------------ | -------------------------------- |
| [npm](https://docs.npmjs.com/cli/v11/commands/npm-update/)      | `npm update @bitrate-labs/design-system`   | `npm ci`                         |
| [pnpm](https://pnpm.io/10.x/cli/update)                         | `pnpm update @bitrate-labs/design-system`  | `pnpm install --frozen-lockfile` |
| [Yarn Classic](https://classic.yarnpkg.com/en/docs/cli/upgrade) | `yarn upgrade @bitrate-labs/design-system` | `yarn install --frozen-lockfile` |

Review the whole lockfile diff. Even a named update can change unrelated packages. Keep the major range in the manifest and the resolved Git revision in the lockfile. Include any dependency changes the new release requires. Review unrelated updates separately.

For an annotated tag, pnpm can lock its tag object ID while npm and Yarn record the commit. Use `git rev-parse 'vX.Y.Z^{commit}'` to check which commit the tag names.

Reinstall from the reviewed lockfile with the command in the last column. Run the product's type checks and affected browser and visual checks before merging. Keep deployment installs frozen. If a refresh fails, revert the refresh and reinstall from the previous lockfile. To hold a release through other refreshes, use its full Git commit after `#` until the fix lands.

A direct import from `@bitrate-labs/design-system/ui/*` follows this policy. A shadcn registry copy or a local excerpt needs a one-time migration to a package import to participate. Keep intentionally customised copies on an exact tag and review the [registry diff](../README.md#product-owned-copies) before updating. The UI SDK beta keeps its own exact pins.

## Preparing a library release

1. Choose the smallest compatible change above. For a later release, run `npm version patch`, `npm version minor` or `npm version major` in the library. The version script aligns the package, lockfile and nested registry refs. Project settings leave commits and tags to the maintainer.
2. Run `npm run build:package` and commit the generated `dist/` with its sources. CI rebuilds it and rejects drift. Run `npm run check:compat` in a full checkout with tags. It compares published entry points, registry items, token names, CSS variable names declared on the default root of the shared scales and palettes, per-control dependencies, exported types and component props with the highest stable tag of this major. The first tag establishes the baseline.
3. Review interaction, accessibility, appearance and performance in the affected product examples. Static type compatibility cannot catch a new default, a shifted layout or a keyboard regression. Run the [full checks](../README.md) and verify a clean consumer install.
4. After review and green CI on the exact commit, tag it `vX.Y.Z` and push that tag. The maintainer can do this without another approval request. Verify the tag resolves to the tested commit, then install from GitHub in a clean consumer. Keep tags immutable and ship a new patch for a regression.
