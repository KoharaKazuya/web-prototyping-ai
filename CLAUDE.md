# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 基本ルール

- 回答、コメント、コミットメッセージは日本語を使用する
- docs/requirements/ 以下は**読み取り専用**（要件ドキュメント）
- prototype/ 以下にソースコードを実装
- 要件ドキュメントに従って段階的に機能を実装

## 注意点

### プロトタイプ実装の原則

prototype/ ディレクトリ以下に実装するものはプロダクトのプロトタイプです。以下の原則に従って実装してください：

1. **外部依存の排除**
   - API 通信、データベース接続などはすべてモックデータで代替
   - localStorage/sessionStorage を使用したローカル状態管理
   - 実際のサービスとの接続点は明確にインターフェースとして定義
2. **コード品質の維持**
   - TypeScript の厳格な型定義を徹底
   - コンポーネントの責務を明確に分離
   - エラーハンドリングの実装
3. **実装の優先順位**
   - UI の動作確認を最優先
   - ユーザー体験の検証に必要な機能から実装
   - パフォーマンスよりも機能の完全性を重視

## 開発コマンド

prototype/ ディレクトリで以下のコマンドを実行：

```bash
npm run dev        # 開発サーバー起動 (http://localhost:5173)
npm run build      # TypeScriptコンパイル + プロダクションビルド
npm run lint       # ESLintによる静的解析
npm run preview    # ビルド結果のプレビュー
```

Playwright MCP が必要な場合は、ホストマシンで以下を実行が必要：

```bash
npx @playwright/mcp@latest --browser chrome --host 0.0.0.0 --port 9222
```

## 技術スタック

### フロントエンド

- **React v19** - UI フレームワーク
- **TypeScript v5.8** - 型安全性（厳格な設定）
- **React Router v7** - SPA ルーティング
- **Tailwind CSS v4** - ユーティリティファースト CSS
- **Vite v7** - 高速ビルドツール

### 開発環境

- **ESLint** - 厳格な型チェックと推奨ルール適用
- **SWC** - 高速 JavaScript/TypeScript コンパイラ

## プロジェクト構造

```
prototype/
├── src/
│   ├── main.tsx         # エントリーポイント
│   ├── routes.tsx       # ルート設定
│   ├── routes/          # ページコンポーネント
│   │   └── _index.tsx  # ダッシュボード
│   ├── components/      # 共通コンポーネント
│   └── global.css       # グローバルスタイル
├── public/               # 静的ファイル
├── vite.config.ts        # Vite設定
├── tsconfig.json         # TypeScript設定（参照）
├── tsconfig.app.json     # アプリケーション用TypeScript設定
└── eslint.config.js      # ESLint設定
```
