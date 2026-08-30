# ぴたりサイズ リリース状況

最終確認日: 2026-08-30

## 現在の状態

- App Store Connect: iOS バージョン 1.0「提出準備中」
- 現在のTestFlight: 0.1.0 (Build 6)
- Build 6 はEASから提出済みだが、2026-08-23以降の動画UX・課金監査修正は未反映
- PR #3: 2026-08-29 mainへmerge済み（merge commit `6c933d369448351da05044cbce3c7578dec7e7b0`）
- GitHub Actions run #15〜#18: hosted runner割当前FAIL（runner_id=0 / steps=[] / logなし）
- 2026-08-29: GitHub Actions経路をM07 NO-PROGRESSで打ち切り、EAS Workflowsへ品質・配布ゲートを移行
- PR #4: `fix/eas-manual-dispatch-20260830`。EAS手動dispatchでもvalidation後にiOS build→TestFlightへ進める条件修正を保持。Evidence PASSまで未merge。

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

## 2026-08-30 EAS品質ループ

`mobile/.eas/workflows/release-ios.yml` のvalidationは:
1. `pnpm typecheck`
2. `pnpm test`
3. `pnpm doctor`

validation PASS後に:
4. EAS iOS production build
5. EAS TestFlight jobでApp Store Connectへupload

PR merge自体は品質PASSとみなさない。EAS validation/build/TestFlightの結果を正本Evidenceとする。

### 今回のFAILと根因

- 共有CLI Gateway: workflow validateはPASSしたが `eas workflow:run ... --ref main` が `git rev-parse main` exit 128。仮作業ディレクトリが実Git repositoryではないため起動前FAIL。
- 公式EAS Workflows REST `POST /v2/workflows/dispatch`: HTTP 404 `GITHUB_NOT_FOUND_ERROR` / `No repository found for appId d7480022-0db3-48dd-906e-43a12438ecdb.`
- Expo GraphQL read-only確認:
  - account `allsunday1122` の `githubAppInstallations=[]`
  - app `@allsunday1122/pitari-resize` の `githubRepository=null`
  - `githubRepositorySettings=null`
- GitHub側対象repository:
  - repository ID `1316099666`
  - node ID `R_kgDOTnIWUg`
  - default branch `main`
  - source rootはrepository直下ではなく `mobile/`

結論: EAS workflow YAMLやEXPO_TOKEN認証ではなく、ExpoアカウントにExpo GitHub App installationが未連携で、EAS ProjectとGitHub repositoryが未接続なのが実行阻害の根因。

### 次の解除条件

Expo Owner/Adminで一度だけ以下を完了する:
1. Expo GitHub AppをGitHubアカウントへInstall/Authorize
2. Expo account `allsunday1122` にinstallationをLink
3. EAS Project `pitari-resize` に `ALLSUNDAY1122/pitari-resize` をConnect
4. Base directoryを `mobile` に設定

接続後はREST dispatchを再実行し、validation→iOS production build→TestFlightをEvidenceとして確認する。PR #4はそれまでmergeしない。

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

Expo↔GitHubの一度きりのOwner/Admin連携を完了後、PR #4 branchをEAS REST dispatch。validation FAILなら修正ループ、PASSならiOS production build→TestFlightへ進める。
