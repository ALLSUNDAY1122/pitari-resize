# 2026-08-23 / 2026-08-29 ループエンジニアリング Evidence

## 適用ルール
- AIアプリ開発・公開フロー v2.7
- コード変更 → 実装検証ループを再起動
- UI変更 → UI品質ループを再起動
- 課金変更 → 課金専門監査を再起動
- 旧PASSは対象変更で失効

## 2026-08-23 検出・修正したFAIL
- 動画圧縮完了後に「写真へ保存できます」と表示される → 動画用文言へ修正
- 動画保存後も「写真へ保存しました」と表示される → 「写真アプリへ保存」に統一
- 公開候補画面に「ネイティブ試作 v0.1.0」が残る → 撤去
- ヘッダーが画像専用アプリに見える → 画像・動画対応へ修正
- 動画容量ロジックが App.tsx 内に埋まり回帰テスト不能 → videoTargets.ts へ分離
- 価格 `¥800` のコード内 fallback → 撤去し StoreKit `displayPrice` のみ使用
- 購入成功時に未検証でPro権利付与 → iOS `verifyPurchase` 成功後のみ finishTransaction / entitlement付与
- verifyPurchase 戻り値 union を直接 `isValid` 参照 → iOS型ガードを追加
- Privacy文言の「外部送信なし」絶対表現 → 写真・動画データの外部アップロードなし、に限定

## 成立済みEvidence
- `videoTargets.ts` strict TypeScript + noUncheckedIndexedAccess
- 動画容量ロジック境界値 9 assertions PASS
- expo-iap 5.0.1 実型に合わせた購入検証フロー targeted strict typecheck PASS
- expo-iap 5.0.1 sourceで以下を確認
  - `VerifyPurchaseAppleOptions.sku`
  - `VerifyPurchaseResultIOS.isValid`
  - `useIAP().getAvailablePurchases()` が iOS active-only を既定使用
  - StoreKit `Transaction.currentEntitlements` を `checkVerified` 後に返す

## GitHub Actions障害の切り分け
- run #15〜#18 は全てジョブ開始前に失敗
- run #18 job: `runner_id=0`, `runner_name=""`, `steps=[]`
- job log endpoint: BlobNotFound
- よってアプリの typecheck/test が実行されてFAILした事実はない
- 同一GitHub-hosted runner経路の再試行は M07 NO-PROGRESS により打ち切り

## 2026-08-29 代替品質・配布ゲート
`mobile/.eas/workflows/release-ios.yml` を追加。

PRイベント:
1. EAS workerで依存関係をinstall
2. `pnpm typecheck`
3. `pnpm test`
4. `pnpm doctor`

main pushイベント:
1. 上記full validation
2. validation PASS時のみ EAS iOS production build
3. build PASS時のみ EAS TestFlight jobでApp Store Connectへupload

PR merge自体を品質PASSとは扱わない。mainへのmergeはGitHub Actionsから独立したEAS品質ゲートを起動するためのtransport stepであり、EAS validation/build/TestFlightの結果が最終Evidenceとなる。

## 2026-08-29 transport gate
ユーザー目標「4回目の次までにTestFlight新ビルド」を満たすため、PR #3をmainへtransport mergeしてEAS main-push workflowを起動する。これは品質PASS宣言ではない。EAS validationがFAILした場合はbuild/testflight jobsが実行されないため、品質ゲートは保持される。

## 現在の完了条件
- EAS validation PASS
- iOS production build PASS
- TestFlight upload成立
- 新Buildを実機で動画選択状態・1MB〜1GB容量・圧縮結果・課金表示/復元について確認
