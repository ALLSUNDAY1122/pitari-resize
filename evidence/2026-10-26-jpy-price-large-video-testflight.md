# 2026-10-26 ぴたりサイズ: 日本円課金表示・744MB動画圧縮・TestFlight

## 要求
- 課金画面でUSDではなく日本円を表示
- 744MBの動画の圧縮中に「変換に失敗しました」で終了する問題を軽減
- 修正版をTestFlightに配布

## 実装
- PR #5: https://github.com/ALLSUNDAY1122/pitari-resize/pull/5
- mainへのsquash merge: `0eeeaa22cd39bcaa68945f0ffad9bec3c6c27cb8`
- `mobile/src/storePrice.ts`: StoreKitがJPYで返した正規価格だけを円表示。USDの場合は偽の円表示をせず購入を停止し原因を案内。
- `mobile/src/videoCompressionPlan.ts`: 500MiB以上の動画で1080pまで、1GiB以上で720pまで抑え、最大3段階で画質・ビットレート調整。
- `mobile/src/videoProcessing.ts`: 空き容量の事前チェック、native圧縮失敗時のリトライ、一時出力の削除、処理中のバックグラウンド猶予取得を追加。
- `mobile/App.tsx`: 動画容量ヒントを連携し、表示とユーザー向けエラーを改善。
- Expo SDK 57関連パッケージ9件を互換版に合わせ、pnpm-lock.yamlを更新。

## 検証
- PR最新CI: https://github.com/ALLSUNDAY1122/pitari-resize/actions/runs/40289512625 PASS
- main統合後CI: https://github.com/ALLSUNDAY1122/pitari-resize/actions/runs/40289600787 PASS
- mainのrelease-command更新後CI: https://github.com/ALLSUNDAY1122/pitari-resize/actions/runs/40289627625 PASS
- TypeScript / pnpm test / Expo DoctorはPASS。
- **iPhone上の744MB実動画圧縮は未実施**。コードとモック可能な計画テストのPASSは実機成功を保証しない。

## TestFlight作成の試行と阻害要因
- 2026-10-26: mainの`release/eas-direct-command.json` を更新し新buildを要求。
- command commit: `071b9b92127cce1d72a275f3e5720dab73488d77`
- GitHub Actions: https://github.com/ALLSUNDAY1122/pitari-resize/actions/runs/40289627495 **FAIL**
- Evidence: `release/eas-direct-results/pitari-jpy-video-testflight-20261026-01.json`
- `failed_at: expo_token`, `error_class: EXPO_TOKEN_missing`
- ビルド開始前に停止。新IPA、TestFlight upload、Apple側処理は成立していない。

## 解除操作
Expo account `allsunday1122` のAccess Tokenを新規作成し、**秘密の値をチャットへ貼らず**、GitHub private repo `ALLSUNDAY1122/pitari-resize` の Settings > Secrets and variables > Actions > New repository secret で Name=`EXPO_TOKEN`、Value=発行トークンとして登録する。
その後、`release/eas-direct-command.json`のrequest_idを新しい値にしてmainへcommit。GitHub Actions `Pitari Direct EAS TestFlight` が validation→EAS production build→auto-submit を実行する。EAS送信後もApp Store ConnectでUpload/processing/TestFlight可用状態のread-backが必要。
既存Expo GitHub App連携の問題を経由しないCLI方式だが、Apple/EAS認証が他に必要な場合はそこで個別診断する。

## IAP注意
iOSのStoreKitはストア国・地域に基づくlocalized priceを返す。アプリからUSDの請求額を円額に書き換えることはできない。TestFlight sandboxの購入ダイアログがUSDとなる事象が報告されており、iPhone・Apple ID・Sandbox国設定・ASC側の日本価格を実機で照合すること。
