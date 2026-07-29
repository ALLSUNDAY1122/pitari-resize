# Codex引継ぎ

## 受領状況

- Notion「AIアプリ開発 標準手順 v2.1」を確認済み。
- Notion「ぴたりサイズ｜画像リサイズアプリ Safari価値検証 v0.2」を確認済み。
- ClaudeのZIPと実行可能なv0.10を受領済み。
- Windows固定ローカルフォルダを本フォルダに設定。

## 現在地

2026-07-29にユーザーが製品化を継続承認。PCブラウザ回帰試験は合格済み。専用Gitリポジトリ、CI、製品化方式の構築へ進む。

## 次の作業

1. 対話モードでApp Store Connectアプリを選び、`ascAppId`を保存する。
2. EAS Build 2をApp Store Connect／TestFlightへ送信する。
3. Appleのビルド処理完了を確認する。
4. iPhone 16へTestFlight版を導入して実機確認する。
5. 必要に応じてSafari版v0.10との回帰差分を確認する。

## 制約

- 承認なしに機能追加や大幅なUI変更をしない。
- ZIP内の `.dc.html` を配布正本として使わない。
