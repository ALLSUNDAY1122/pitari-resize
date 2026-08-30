# ぴたりサイズ リリース状況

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
