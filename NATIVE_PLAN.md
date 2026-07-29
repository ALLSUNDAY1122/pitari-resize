# ネイティブ製品化方針

決定日: 2026-07-29

## 採用方式

Expo SDK 57 / React Native / TypeScript / EAS Buildを採用する。

理由:

- WindowsからiOSのクラウドビルドとApp Store Connect送信が可能
- 複数画像選択、HEIC互換表現、画像変換、写真保存、共有をExpoの公式モジュールで実装できる
- 画像をサーバーへ送らず端末内処理を維持できる
- HTML試作のUIと中心価値を大きく変えずにネイティブ化できる

## 使用モジュール

- `expo-image-picker`: 最大30枚の画像選択とHEIC互換表現
- `expo-image-manipulator`: 寸法・品質・形式変換
- `expo-file-system`: 出力容量確認、ZIP作成、コピー用読込
- `expo-media-library`: 写真ライブラリ保存
- `expo-sharing`: 単体画像または複数画像ZIPの共有
- `expo-clipboard`: 単体画像コピー
- `fflate`: 外部通信なしのZIP生成

## 識別子

- Expo project: `@allsunday1122/pitari-resize`
- EAS project ID: `d7480022-0db3-48dd-906e-43a12438ecdb`
- Bundle ID: `jp.allsunday.pitariresize`
- Version / Build: `0.1.0` / `1`

## 実装済み

- 用途、容量、自由寸法
- JPEG、PNG、WebP
- 単体・最大30枚の一括変換
- 写真保存
- 単体共有、複数画像ZIP共有
- 単体画像コピー
- 入力検証、リセット、処理状況表示

## 次工程

1. 対話モードでApp Store Connectアプリを選び、`ascAppId`を保存する。
2. Build 2をApp Store Connect／TestFlightへ送信する。
3. iPhone 16へ導入し、写真選択・HEIC・保存・共有・ZIPを実機確認する。
4. アプリアイコン、Privacy Manifest、ストア情報を固定する。

## 既知の未完了

- HTML版の「サンプルで試す」はネイティブ版へ未移植
- 容量指定の実ファイル収束はiPhone実機未確認
- WebP出力、写真保存、クリップボード、複数ZIP共有はiPhone実機未確認
- アプリアイコンと起動画面は未作成
- EAS iOS production buildは成功。Build ID `e5c2f593-2c1f-4e77-8095-671e1e90f691`
- App Store Connect送信は`ascAppId`未設定のため、対話モードでのアプリ選択が必要
