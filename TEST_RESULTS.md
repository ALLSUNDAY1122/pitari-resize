# テスト結果

実施日: 2026-07-29  
対象: `prototype.html`（v0.10）

## Codex確認

| 項目 | 結果 | 備考 |
| --- | --- | --- |
| 初回表示 | 合格 | 外部依存なしで表示 |
| iPhone相当表示 | 合格 | 393 × 852、横スクロールなし |
| サンプル読込 | 合格 | 1800 × 1200 |
| 用途プリセット変換 | 合格 | フリマ、1200 × 800、23.2 KB |
| 容量指定変換 | 合格 | 500KB以下、48.2 KB |
| 複数画像読込 | 合格 | 2枚 |
| 複数画像一括変換 | 合格 | 2枚成功 |
| ZIP生成開始 | 合格 | 成功メッセージを確認 |
| リセット | 合格 | 選択・出力を初期状態へ復帰 |
| 異常入力 | 合格 | 幅0で32〜8000のエラー表示 |
| コンソールエラー | 合格 | error / warning 0件 |

## 未確認

- iPhone Safariでのv0.10実機確認
- 実写真、HEIC読込
- iPhone Safariでの複数共有、ZIPの実保存・展開
- Web Share API経由の写真保存、LINE、Gmail
- TestFlight

## 判定

PCブラウザ上のP0・P1は検出なし。v0.10はiPhone Safari実機確認待ちであり、製品化承認済みとは扱わない。

## ネイティブ版 v0.1.0

実施日: 2026-07-29

| 項目 | 結果 |
| --- | --- |
| TypeScript `tsc --noEmit` | 合格 |
| 寸法・入力検証テスト | 5件合格 |
| Expo Doctor | 20 / 20合格 |
| iOS JavaScript bundle | 合格、635 modules |
| GitHub Actions | push / PRの2系統とも合格 |
| EASプロジェクト接続 | 合格 |
| EAS iOS production build | 合格、Version 0.1.0 / Build 2 |

未確認:

- App Store Connect送信（`ascAppId`の選択・保存待ち）
- iPhone 16実機
- HEIC、WebP、写真保存、共有、ZIP、コピー

EAS Build ID: `e5c2f593-2c1f-4e77-8095-671e1e90f691`
