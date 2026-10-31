# ぴたりサイズ 本番申請チェックリスト

## 2026-10-31 Apple API監査で判明した追加ゲート（最新）

- [x] Apple側Build 11処理 `VALID`、有効期限内
- [x] IAP審査用スクリーンショット `COMPLETE`
- [ ] ストア画像 `APP_IPHONE_65` 2枚の `ASSET_PREPROCESSING_INCOMPLETE` / `FAILED` を解消し、Apple側 `COMPLETE` を確認
- [ ] 日本語 `ja` または `ja-JP` ローカライズの必要性を判断し、必要なら掲載情報・画像を整備
- [ ] 中央リリース台帳 `automation/app-release-registry.json` にApple ID `6795941132` / Bundle ID `jp.allsunday.pitariresize` を正規登録
- [ ] App Store 1.0の選択ビルドをBuild 6→Build 11に変更してApple APIで読戻し
- [ ] Pro IAPの審査対象Version／本体との同時提出の整合性を確認
- [ ] Build 11の744MB動画・円価格・復元の実機確認
- [ ] 審査提出の最終明示承認、正式提出、Apple状態読戻し

**現状の事前審査結果はPREFLIGHT_BLOCKED。Apple本番審査への提出は未実施。**


## 最新：2026-10-31 / iOS 1.0.0 Build 11

- [x] 日本円StoreKit表示と大容量動画圧縮のコード修正をmainへ統合
- [x] 2026-10-31 EAS実行でtypecheck / unit tests 17/17 / Expo Doctor 21/21 PASS
- [x] 2026-10-31 iOS production Build 11 FINISHED（Build ID: `c17fd11d-e7db-41b0-930b-597e119ebdff`）
- [x] EAS Submit FINISHED（Submission ID: `bad3ea81-4903-4d63-8240-965d9cd11012`）
- [x] EAS結果のread-backを `release/eas-status-results/41206772465-1.json` へ保存
- [ ] App Store ConnectでBuild 11の処理完了・TestFlight配布可否のread-back
- [ ] Build 11のiPhone実機テスト（特に744MB動画、JPY価格表示、購入・復元）
- [ ] 6.5インチスクリーンショット、概要・キーワード・著作権、IAP審査スクリーンショット
- [ ] App Store 1.0本番審査用にBuild 11を選択
- [ ] Add for Review
- [ ] Submit for Review（正式提出）
- [ ] App Store Connectで正式な審査状態をread-back

**注意**: EAS Submit FINISHED はApp Review提出ではない。旧チェックリストのBuild 6選択・TestFlight未完了記載は過去時点の履歴。

## 旧チェックリスト（履歴・2026-08-30まで）

- [x] App Store ConnectにBuild 6を選択（旧ビルド。新build反映後に選び直す）
- [x] App Reviewのサインイン不要を設定
- [x] 公開HTTPSのプライバシーポリシーURL
- [x] 公開HTTPSのサポートURL
- [x] アプリプライバシー回答
- [x] 年齢制限指定（4+）
- [x] 無料価格の設定
- [x] プライマリカテゴリ（写真／ビデオ）
- [x] コンテンツ配信権の回答
- [x] EAS validation → iOS production build → TestFlight upload workflowを追加
- [ ] EAS full validation（typecheck / test / expo-doctor）PASS
- [ ] 新iOS production build PASS
- [ ] 新buildのTestFlight upload・processing完了
- [ ] 新build TestFlight実機確認
- [ ] 6.5インチ iPhone スクリーンショット
- [ ] 概要・キーワード・著作権の最終read-back
- [ ] IAP（買い切り）の審査用スクリーンショットと提出設定
- [ ] 新buildをApp Store本審査用に選択
- [ ] Add for Review
- [ ] Submit for Review
