# 2026-08-30 EAS GitHub linkage evidence

## Trigger

Standard procedure v2.7 quality loop continuation after PR #3 merge. Goal: obtain executable validation evidence and a new TestFlight build instead of treating merge as PASS.

## Actual state read-back

- `main`: `6c933d369448351da05044cbce3c7578dec7e7b0`
- TestFlight latest observed: `0.1.0 (Build 6)` from 2026-08-06
- EAS Project: `@allsunday1122/pitari-resize`
- EAS Project ID: `d7480022-0db3-48dd-906e-43a12438ecdb`
- Bundle ID: `jp.allsunday.pitariresize`

## Loop attempt A — CLI Gateway

Result: FAIL before workflow creation.

- `eas workflow:validate`: exit 0
- `eas workflow:run .eas/workflows/release-ios.yml --ref main --non-interactive --json`: exit 1
- stderr: `git rev-parse main exited with non-zero code: 128`

Interpretation: the shared Gateway temporary directory is not the actual Git repository, so `--ref main` cannot resolve locally.

## M07 method change — official EAS REST workflow dispatch

Request:

- endpoint: `POST https://api.expo.dev/v2/workflows/dispatch`
- appId: `d7480022-0db3-48dd-906e-43a12438ecdb`
- gitRef: `fix/eas-manual-dispatch-20260830`
- fileName: `release-ios.yml`

Result: FAIL / HTTP 404.

Expo response:

- code: `GITHUB_NOT_FOUND_ERROR`
- message: `No repository found for appId d7480022-0db3-48dd-906e-43a12438ecdb.`
- transient: false

## Read-only Expo linkage inspection

Expo GraphQL result:

- account `allsunday1122`
  - `githubAppInstallations = []`
- app `@allsunday1122/pitari-resize`
  - `githubRepository = null`
  - `githubRepositorySettings = null`

GitHub repository read-back:

- full name: `ALLSUNDAY1122/pitari-resize`
- repository ID: `1316099666`
- node ID: `R_kgDOTnIWUg`
- visibility: private
- permissions: admin=true / push=true
- default branch: `main`

## Root cause

The EAS Project has no linked Expo GitHub App installation and no linked GitHub repository. Therefore server-side workflow dispatch by Git ref cannot resolve source. This is distinct from code/test failure.

## Prepared fix

PR #4 (`fix/eas-manual-dispatch-20260830`) changes the EAS workflow so:

- PR event => validation only
- manual/push event => validation PASS then iOS production build then TestFlight

PR #4 remains unmerged until executable EAS evidence is obtained.

## Required one-time external account gate

An Expo Owner/Admin must:

1. Install/Authorize the Expo GitHub App on the GitHub account that owns `ALLSUNDAY1122/pitari-resize`.
2. Link the installation to Expo account `allsunday1122`.
3. Connect `ALLSUNDAY1122/pitari-resize` to EAS Project `pitari-resize`.
4. Set repository Base directory to `mobile`.

After that, rerun the prepared REST dispatch and continue `validation -> build -> TestFlight -> real-device UI/IAP verification`.

## Gate status

- source/UI/billing fixes: merged in main
- targeted local logic/type validation: prior PASS
- EAS executable validation: BLOCKED by Expo↔GitHub account linkage
- new iOS production build: NOT STARTED
- new TestFlight upload: NOT STARTED
- release complete: NO
