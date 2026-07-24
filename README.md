# 付箋メモ

一画面で完結する、シンプルな付箋メモアプリです。

## 主な機能

- 付箋の追加（右下の FAB ＝ フローティングアクションボタン）
- ドラッグ＆ドロップによる自由な位置移動
- 5色（yellow / pink / blue / green / purple）からの色選択
- ブラウザリロード後も内容・位置・色を保持（`localStorage` による永続化、バックエンド・DBなし）
- レスポンシブデザイン、ドラッグ・追加削除時のスムーズなアニメーション

## デザイン

Google の Material Design 3 に準拠したスタイルを採用しています。

- カラー: Material Design 3 ベースラインカラー（Primary: 紫 `#6750a4` 系）。付箋自体の配色は Google Keep 風のパステルトーン
- タイポグラフィ: Noto Sans JP（可変フォント）。UI が全て日本語のため、CJK非対応の Roboto ではなく Material が非ラテン言語向けに推奨する Noto を採用
- Elevation: Material の影の階層（`md-elevation-0`〜`4`）で付箋やポップオーバーの浮き上がりを表現
- インタラクション: ボタン・スウォッチ・FAB にリップル（波紋）エフェクト
- 付箋の追加は Material の定石である FAB（画面右下固定）に統一し、上部の Top App Bar はタイトルのみ表示

## 使用技術

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4（`@tailwindcss/vite`）
- shadcn/ui（Radix UI ベース）
- Noto Sans JP（`@fontsource-variable/noto-sans-jp`）
- Vitest 4 + React Testing Library（テスト）
- oxlint（Lint）

## セットアップ

```bash
npm install
```

## コマンド

```bash
npm run dev        # 開発サーバーを起動
npm run build      # 型チェック（tsc -b）＋ 本番ビルド
npm run lint        # oxlint によるLint
npm run preview     # ビルド成果物のプレビュー
npm run test        # Vitest（ウォッチモード）
npm run test:run    # Vitest（1回実行、CI向け）
```

## データの永続化について

付箋のテキスト・色・位置は、変更のたびにブラウザの `localStorage`（キー: `sticky-notes:v1`）へ保存されます。サーバーやデータベースは使用していません。保存データが存在しない場合や壊れている場合は、空の状態から始まります。

## 操作方法

- 右下の FAB（＋ボタン）で新しい付箋を追加します。
- 付箋上部のヘッダー（色スウォッチと削除ボタンの間の余白）をドラッグすると、付箋を自由な位置に移動できます。
- 色スウォッチをクリックすると、色の選択肢が表示されます。
- 削除ボタン（×）で付箋を削除します。

## 既知の制約

- ダークモードには対応していません（意図的な仕様です）。
- データベース・サーバーは使用せず、`localStorage` のみでデータを保持します。そのため、ブラウザやデバイスをまたいだデータの同期はできません。
