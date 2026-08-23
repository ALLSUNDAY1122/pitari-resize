# 2026-08-23 Loop Engineering Evidence

## Trigger
User correction: 「アプリ開発の標準手順を再確認。ループエンジニアができていない」

Canonical procedure: AIアプリ開発・公開フロー v2.7.
Code/UI changes invalidate previous PASS and must restart the relevant quality loops.

## Loop 1 — UI / behavior audit
Detected FAILs:

1. Video compression completion said 「写真へ保存できます」.
2. Video save completion said 「写真へ保存しました」.
3. Release candidate UI still displayed 「ネイティブ試作 v0.1.0」.
4. Header described the product as image-only even though video compression is a paid feature.
5. Video target-selection logic lived inside `App.tsx` and had no regression tests.

Fixes:

- Separate image/video completion copy.
- Use 「写真アプリへ保存」 for the destination-neutral save result.
- Remove prototype wording from the product UI.
- Make the header cover both images and video.
- Extract video target logic to `mobile/src/videoTargets.ts`.
- Add `mobile/src/videoTargets.test.ts`.

## Loop 2 — billing / privacy specialist audit
Detected FAILs:

1. `¥800` fallback price was hardcoded in application code despite the billing specialist rule requiring StoreKit `displayPrice` as the source of truth.
2. `onPurchaseSuccess` granted Pro immediately without an explicit purchase verification call.
3. Footer claimed absolute 「外部送信なし」 even though StoreKit necessarily communicates with Apple; the intended privacy property is that user media is not uploaded.

Fixes:

- Removed hardcoded price fallback. While StoreKit product data is unavailable the UI displays 「価格を取得中」 and purchase remains disabled.
- Added expo-iap 5.0.1 `verifyPurchase({ apple: { sku } })` before `finishTransaction` and entitlement grant.
- Narrowed the cross-platform verification-result union with `'isValid' in verification` before reading the iOS result.
- Footer now says 「写真・動画は端末内で処理・外部アップロードなし」.

## Library-source verification
Checked the exact `expo-iap-5.0.1` source:

- `useIAP` exposes `verifyPurchase: (VerifyPurchaseProps) => Promise<VerifyPurchaseResult>`.
- `VerifyPurchaseAppleOptions` accepts `sku: string`.
- `VerifyPurchaseResultIOS` contains `isValid: boolean`.
- `useIAP().getAvailablePurchases()` passes `onlyIncludeActiveItemsIOS: true` by default.
- The iOS native implementation reads `Transaction.currentEntitlements` and applies `checkVerified` before returning purchases.

This supports current restore/launch entitlement recovery for the non-consumable Product ID.

## Targeted machine verification
PASS:

- `videoTargets.ts`: strict TypeScript + `noUncheckedIndexedAccess`.
- 9 boundary assertions:
  - min 1 MB
  - max 1 GB
  - 1 MB / 250 MB / 1 GB labels
  - unknown source -> 100 MB
  - 20 MiB source -> 10 MB
  - 220 MiB source -> 100 MB
  - 1200 MiB source -> 500 MB
- IAP verification-flow targeted strict TypeScript check using the exact expo-iap 5.0.1 union shape: PASS.

## GitHub Actions infrastructure state
NOT PASS / not treated as a code failure:

- PR #3 run #15: failed before any workflow step was created.
- run #16: failed before any workflow step was created.
- run #17: failed before any workflow step was created.
- Each run ended in roughly four seconds; job `mobile` exposes `steps: null` and no executable test evidence.

Repeated reruns are not considered progress. This is tracked as an infrastructure validation gap, not as evidence that the code passed.

## Current gate state
- Video target logic: PASS.
- Purchase API/type compatibility: targeted PASS.
- Billing source-of-truth audit: PASS at source-review level.
- Privacy wording/source review: PASS at source-review level.
- Full repository CI (`typecheck`, `test`, `expo-doctor`): PENDING — runner fails before steps.
- UI quality loop: PENDING final rendered/TestFlight verification; source-level critical issues found in this loop are fixed.
- TestFlight build with these changes: PENDING.

Therefore this change is **not yet declared complete** and PR #3 must remain unmerged until the remaining validation gate is resolved or an equivalent executable validation path produces evidence.
