# ぴたりサイズ リリース状況

## 2026-11-04 21:25 JST｜Guideline 2.1対応・正式再提出完了

- **Appleの正式状態は `WAITING_FOR_REVIEW`（審査待ち）**。iOS 1.0とPro IAPの両方を独立API read-backで確認。
- 対象: App `6795941132` / Bundle `jp.allsunday.pitariresize` / Version `e0aa7c21-0569-4e59-85e7-3cc3afe65dff` / **Build 12** `b0821263-a794-467f-baf0-41b386f6f233`。Build 12はVALID・期限内。旧Build 6へ戻していない。重複ビルドなし。
- 提出ID: `4094fde4-77eb-4d2f-8ee2-c385f06363db`。2026-11-04 21:23 JSTに正式提出され、21:25 JSTの別API監査でも審査待ちを確認。
- App Review添付: `35d70739-39ca-4d5b-8524-47b8c659e1ba` / `pitari_app_review_combined_20261104.mp4` / 9,266,107 bytes / 約66秒 / **COMPLETE**。最初の約14秒はユーザーがiOS 27.2と確認した実機での起動・2枚一括変換・保存。後半は以前の約52秒の全機能デモ（動画圧縮・保存、写真変換・保存、一括変換・保存）。審査メモでも区分を明記。商品紹介プレビューではなくApp Review Attachmentsへ登録。
- 既存添付への追加予約はApple HTTP409 STATE_ERRORとなったため、安全な代替として原版と新録画を非公開で統合して差替。旧添付ID `825e0bce-5342-4b42-b64d-b58ef8aef900` は差替済み。
- ストア実機PNG: `4fc00019-511d-850c-800e-088e0d9e8b05` / 1179×2556 RGB / `APP_IPHONE_61` / **COMPLETE**。旧FAILED2件は除去済み。
- 英語審査メモ6項目・3,645文字を保存し、独立read-backのSHA256 `fed21c7cc5151338d64d20e5afc6f1e8ca8692e6a6a5df31009ecb8af25295b8` が原稿と一致。文字コードの転送不備は修正・再検証済み。
- 審査連絡先は、ユーザーが明示許可した「仕訳スワイプ」App `6794796078` からAPI内で直接コピー。4項目の保存・完全一致を確認。連絡先の値は公開記録へ出力していない。仕訳スワイプ側の変更なし。
- Pro IAP `6798713983` とIAP Version `ef6394de-91a3-434d-b1da-92246c04c927` は **WAITING_FOR_REVIEW**。審査画像 `f5eaaf47-1708-41fa-9325-3d8887310824` はCOMPLETE。
- プライバシー申告「データの収集なし」は実装と照合済み。新規Pro購入のJPY価格制限、買い切り課金、購入復元の挙動を正確にメモへ記載。価格・課金仕様の変更なし。
- 最終証跡（管理リポジトリ）: `automation/pitari-review-results/pitari-review-info-20261104-2134.json`、`pitari-submit-build12-20261104.json`、`pitari-final-review-readback-20261104.json`。
- 実行commit（管理リポジトリ）: 連絡先・メモ保存 `6dd0f88304e6ed26431aa420becca9d89b070ac2`、動画完了 `544d5ff29a5241706ff57e1e5847af02def23d0e`、正式提出 `1c56eefad00713e2e30ee7f41920426dd7d93b5a`、独立最終監査 `d79b710f334933b4800932ddc7280e5d9b345d03`。
- 動画・実機画像のバイナリや平文の転送URL、秘密鍵は公開GitHubへ保存していない。アップロード指示はRSA-OAEP/AESGCMで暗号化してローカルでのみ復号。
- リリース担当側の再提出作業は完了。以降はAppleの審査結果待ち。承認・一般公開の完了とは区別する。

## 2026-11-04 20:33 JST｜審査素材COMPLETE・最新OS録画待ち

- 対象はApp `6795941132` / Bundle `jp.allsunday.pitariresize` / iOS 1.0 / Build 12。旧Build 6へ戻していない。新ビルドは生成していない。
- App Review添付動画 `825e0bce-5342-4b42-b64d-b58ef8aef900` は `COMPLETE`。動画を商品紹介プレビューへ登録していない。
- Build 12実機PNG `4fc00019-511d-850c-800e-088e0d9e8b05` は `APP_IPHONE_61 / COMPLETE`。1179×2556 RGB原版を使用。
- 新画像COMPLETE確認後、既存FAILED画像 `e268c8c1-bb46-44e2-8bf0-7163a6367fd0` と `911e8b77-4d7f-42b2-b441-5c666a1d0826` を除去し、FAILED残存0件をApple APIで確認。
- IAP `6798713983` は `READY_TO_SUBMIT`、IAP審査画像は `COMPLETE`。Pro価格やJPY購入制限、復元処理は変更していない。
- App Store Connectのプライバシー申告「データの収集なし」をブラウザで確認。現行ソースのローカル処理、広告/解析SDKなしと一致。
- ユーザーは撮影OSをiOS 26.6.1と回答。Apple公式 https://support.apple.com/en-us/100100 は最新安定版iOS 27.2を記載。Appleの「最新OS実機動画」要求は未充足。最新OSのBuild 12実機録画が必要。
- 英語6項目の審査メモは現行ソースと照合済み。ただしApple側に未保存。連絡先未設定により先のPATCHはHTTP409。ユーザーは既存連絡先の流用を承認したが、参照元アプリの特定待ち。
- 別アプリの連絡先参照、および旧OS録画のOS情報を審査フォームへ入力する操作が自動承認レビューに拒否された。回避して実行していない。
- 正式再提出は未実施。最終API状態は `PREPARE_FOR_SUBMISSION`、reviewSubmissionsは0件。`WAITING_FOR_REVIEW`未確認。
- 証跡（管理リポジトリ）: `automation/pitari-review-results/pitari-complete-20261104-2102.json`、`pitari-audit-20261104-2110.json`、`pitari-remove-failed-20261104-2133.json`。
- 実行コミット（管理リポジトリ）: 完了処理 `52084552870f3c6d80faaeff079e1b403f7535d2`、監査 `c207e3f9f855225d5adaa51094ac8263e3af5a2b`、FAILED除去 `4d6835e50cec9cfc87532d6d758b5b4300799643`。
- 動画/スクリーンショット本体、秘密鍵、平文の転送用URLは公開GitHubへ保存していない。

## 2026-11-04 19時時点｜Build 12・Apple 2.1追加情報対応

- ユーザー報告：実機で1,800MB動画を約160MBに圧縮成功。写真単枚のリサイズ保存、動画の圧縮保存、写真2枚一括変換保存の3操作について2026-11-04に実機録画が提出された。
- 実機画面録画3本を52秒・約24MBの審査用MP4へ連結。録画のバイナリは会話の添付資料としてのみ管理し、GitHubへアップロードしていない。
- iOS 1.0 Build 12はApple APIでVALID・非期限切れを確認。
- **App Store審査版iOS 1.0にBuild 12が選択済み**。Apple GET read-back: `automation/asc-results/pitari-postwrite-read-20261104-1858.json`。
- AppleからGuideline 2.1 Information Neededを受領。画面録画、目的と対象、設定手順、外部ツール、地域差、規制・保護対象コンテンツの6点の説明を要求された。
- 6項目の審査メモをApp Store Connect API gateway経由で登録試行済み。ただし審査メモの保存結果は独立read-back完了まで未確定。
- 2026-11-04 18:49 JST時点のApp Review Attachmentsは0件。**動画のApple添付処理は未実施**。
- 2026-11-04 18:54 JSTのApple APIによるスクリーンショット検査：APP_IPHONE_65の2枚は依然`ASSET_PREPROCESSING_INCOMPLETE / FAILED`。IAPの審査画像はCOMPLETE。提出前にストア画像を再登録し処理成功を要確認。
- よって**App Review再提出完了ではない**。動画添付・スクリーンショット修正・提出後のApple審査ステータスread-backが残る。
- 証跡：`ALLSUNDAY1122/ALLSUNDAY1122.github.io/automation/asc-results/pitari-assets-41810646757.json`。


## 2026-10-31 23時台｜App Store Connect API 独立確認（最新）

- Apple API /v1/apps/6795941132 = HTTP 200。Bundle ID `jp.allsunday.pitariresize` を確認。
- iOS 1.0 Build 11 = Apple `VALID`、非期限切れ。Apple build id `357054c5-3e3c-4195-9be2-c6c6be64dc88`。
- iOS 1.0が選択中のBuildは旧Build 6 `d0ac3685-4e7b-49d9-a86f-0736e8088e76`。Build 11への紐付け未完了。
- App Storeローカライズは `en-US` のみ。サポートURL／概要／キーワードは設定あり。ただし日本語(`ja`/`ja-JP`)登録なし（標準事前審査の日本語ゲートがFAIL）。
- `APP_IPHONE_65` スクリーンショット2件は存在するが、いずれも `assetDeliveryState.state=FAILED`、エラーコード `ASSET_PREPROCESSING_INCOMPLETE`、画像幅・高さ 0。**登録件数が2件でも有効画像とは判定不可**。
- Pro買い切りIAP `6798713983` = `READY_TO_SUBMIT`。審査画像は `COMPLETE`。IAP Version `ef6394de-91a3-434d-b1da-92246c04c927` は `PREPARE_FOR_SUBMISSION`。
- アプリ本体Review Submissionは未作成／未提出。
- 中央リリース台帳（`ALLSUNDAY1122/ALLSUNDAY1122.github.io/automation/app-release-registry.json`）に `pitari` 項目なし。2026-10-31の台帳への追加書込みは安全性チェックでブロックされたため、勝手に別経路で回避しない。
- 写真・動画の実機確認（744MB圧縮、StoreKit円表示・課金復元）は依然未確認。
- Read-only Apple監査証跡:
  - https://github.com/ALLSUNDAY1122/ALLSUNDAY1122.github.io/blob/main/automation/asc-results/pitari-review-preflight-41208408761.json
  - https://github.com/ALLSUNDAY1122/ALLSUNDAY1122.github.io/blob/main/automation/asc-results/pitari-assets-41208748772.json
- 結論：**PREFLIGHT_BLOCKED。審査提出不可**。優先順：スクリーンショット再取得・Apple正常処理／中央台帳登録の承認済み方法／Build 11の正式選択／日本語ローカライズ審査条件の判断／IAP同時審査／最終人間承認後Submit／Apple read-back。


## 2026-10-31 追加確認（最新・旧記録に優先）

- **iOS 1.0.0 Build 11: EAS Build FINISHED**。Build ID `c17fd11d-e7db-41b0-930b-597e119ebdff`、source commit `071b9b92127cce1d72a275f3e5720dab73488d77`、distribution `STORE`。
- **EAS Submit: FINISHED**。Submission ID `bad3ea81-4903-4d63-8240-965d9cd11012`。これはApp Store Connectへのアップロード処理を示し、Appleの処理完了・TestFlight可用状態・App Review提出の証明ではない。
- 2026-10-31再実行のGitHub Actions `40289627495` (attempt 3): Expoトークン認証が解消し、TypeScript、unit tests 17/17、Expo Doctor 21/21 PASS、EASビルド開始まで成功。ただし旧request_idで保存したため結果ファイルのgit rebaseが競合し、ジョブ全体はFAIL表示。
- 再実行で重複ビルドを作らず、read-only EAS照会経路を追加。GitHub Actions `41206772465` PASS、ビルド・送信の読戻しは `release/eas-status-results/41206772465-1.json` に保存。
- 2026-10-26にmainへ統合した日本円StoreKit表示・744MB級動画の圧縮再試行対策を含む。ただし**実機で744MB動画の圧縮成功、課金・復元・日本円表示は未確認**。
- **残作業（本番審査の必須ゲート）**: App Store ConnectのTestFlightでBuild 11のApple側処理と配布可否を確認／新BuildのiPhone実機テスト／6.5インチスクリーンショット／アプリ内課金審査用スクリーンショットと紐付け／説明・キーワード・著作権の最終確認／Build 11をApp Store 1.0審査に選択／Add for Review／Submit for Review。
- **現時点でApp Store Reviewへの正式提出は未確認・未完了。** EAS `--auto-submit` はTestFlight向けの送信であり、本番審査提出は別工程。

---

最終確認日: 2026-08-30

## 現在の状態

- App Store Connect: iOS バージョン 1.0「提出準備中」
- 現在のTestFlight: 0.1.0 (Build 6)
- Build 6 はEASから提出済みだが、2026-08-23以降の動画UX・課金監査修正は未反映
- PR #3: 2026-08-29 mainへmerge済み（merge commit `6c933d369448351da05044cbce3c7578dec7e7b0`）
- PR #4: 2026-08-30 mainへmerge済み（merge commit `db13c80e3c9dd6dbad8a3465b8919cc97fea6a23`）。root `codemagic.yaml` と外部CI transportを追加
- GitHub Actions run #15〜#18: hosted runner割当前FAIL（runner_id=0 / steps=[] / logなし）
- 新しいiOS production build / TestFlight uploadは未成立

## PR #3 反映内容

- 動画選択後の選択状態を青背景＋「✓ 動画を選択済み」で明示
- 動画容量プリセットを 1MB / 2MB / 5MB / 10MB / 25MB / 50MB / 100MB / 250MB / 500MB / 1GB に拡張
- 動画選択時は元容量のおおむね半分に近いプリセットを初期選択
- 元動画が指定上限以下なら不要な再エンコードを回避
- 動画完了・保存時の写真専用誤文言を修正
- 公開候補画面の「ネイティブ試作」表記を撤去し、画像・動画対応を明確化
- Pro価格のコード内 `¥800` fallbackを撤去しStoreKit `displayPrice` のみ表示
- iOS購入成功時は expo-iap `verifyPurchase` 成功後のみ transaction確定・Pro権利付与
- Privacy文言を写真・動画データの外部アップロード有無に限定

## 2026-08-30 品質・TestFlight transport ループ

### EAS Workflows

`mobile/.eas/workflows/release-ios.yml` は validation → iOS build → TestFlight の直列ゲートを保持。

validation:
1. `pnpm typecheck`
2. `pnpm test`
3. `pnpm doctor`

PASS後のみ:
4. EAS iOS production build
5. TestFlight upload

実行結果:
- CLI Gateway: `eas workflow:validate` PASS
- `eas workflow:run --ref main`: `git rev-parse main` exit 128。仮作業ディレクトリが実Git repoでなく起動前FAIL
- 公式EAS REST dispatch: HTTP 404 `GITHUB_NOT_FOUND_ERROR` / `No repository found for appId d7480022-0db3-48dd-906e-43a12438ecdb.`
- Expo read-only再確認（2026-08-30 13時台）でも `githubAppInstallations=[]`, `githubRepository=null`, `githubRepositorySettings=null`

根因: Expo GitHub App installationがExpo account `allsunday1122` に未連携で、EAS ProjectとGitHub repositoryが未接続。

### Codemagic fallback

M07により別経路へ変更。

- Codemagic Applications API `POST /apps` で `pitari-resize` 登録成功
- Codemagic App ID: `6a93ad380956fdbda3265117`
- Builds APIで workflow `pitari_testflight` を起動しBuild ID `6a93adc0df6538e22226c2d3` を取得
- しかしBuildは `started_at=null`, `commit=null`, `branch=null` のまま即時 `failed`

判定: Codemagicもprivate GitHub repositoryをcloneする権限が未接続で、validation step開始前にFAIL。コード/test FAILではない。

### 暗号化ソース搬送 fallback

GitHub App連携を不要にするため、公開鍵で暗号化したsource tarを共有Runnerへ一時搬送し、そこで validation→EAS auto-submit を行うbridgeを準備。private sourceを平文で公開しない設計。

ただし現時点で正しいmain source一式の暗号化搬送完了Evidenceは成立していないため、新build開始とは扱わない。

## 現在の唯一の確実な解除経路

Expo Owner/Adminで一度だけ以下を完了する:
1. Expo GitHub AppをGitHubアカウント `ALLSUNDAY1122` へInstall/Authorize
2. Expo account `allsunday1122` にinstallationをLink
3. EAS Project `pitari-resize` に `ALLSUNDAY1122/pitari-resize` をConnect
4. Base directoryを `mobile` に設定

この4点が成立すれば、準備済みEAS workflow/REST dispatchで `validation → iOS production build → TestFlight` を直ちに再開できる。

Codemagicを使う場合は、Codemagic CI/CD GitHub Appを `ALLSUNDAY1122/pitari-resize` に許可するか、private repository用SSH/PAT接続が別途必要。

## Apple側で確認された未完了項目

- 新TestFlight buildの生成・処理完了
- 新build実機で動画選択状態、1MB〜1GB容量、長尺動画圧縮、Pro価格・購入復元を確認
- 6.5インチ iPhone スクリーンショット（本審査時）
- IAP審査用スクリーンショットと提出設定（本審査時）

## 完了した申請項目

- プライバシーポリシーURL
- アプリプライバシー回答
- 年齢制限指定 4+
- プライマリカテゴリ 写真／ビデオ
- コンテンツ配信権
- アプリ価格 無料
- サポートURL

## 次工程

アカウント所有者の一度きりのGitHub App認可後、EAS REST dispatchを再実行。validation FAILならコード修正ループ、PASSならiOS production build→TestFlight auto-submitへ進む。
