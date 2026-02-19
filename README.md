# Universal Template System (万能アプリテンプレート)

誰でも簡単に、堅牢なWebアプリケーションを開発・デプロイできるテンプレートシステムです。「カップラーメン方式」のシンプルさを追求し、複雑な設定なしに即座に開発を開始できます。

現在はサンプルとして「万歩計日々記録アプリ」が実装されています。

## 🚀 特徴

*   **即座に開発開始**: 面倒な初期設定は不要。`npm install` だけで環境が整います。
*   **堅牢なアーキテクチャ**: アプリロジック(`CREATE`)とコアシステム(`PROTECT`)を明確に分離し、破壊的な変更を防ぎます。
*   **Firebase完全統合**: 認証(Google Auth)、データベース(Realtime Database)の設定が組み込み済み。
*   **開発者フレンドリー**:
    *   画面上のデバッグパネル・ログ表示機能。
    *   デザイン調整用のグリッド表示機能。
    *   強力なテスト環境 (Vitest, Playwright)。
*   **モダンなツールチェーン**: Viteによる高速なビルドと開発サーバー。

## 📂 アーキテクチャ (ディレクトリ構成)

このプロジェクトは独自の4層構造を採用しています。

### 1. `CREATE/` (創造)
**あなたが作業する場所です。**
*   アプリケーションのHTML、CSS、JavaScriptロジックをここに配置します。
*   現在: `CREATE/web/app/index.html` (万歩計アプリのエントリーポイント)

### 2. `CHANGE/` (変更)
**プロジェクトの設定やツールを管理する場所です。**
*   `configs/`: Vite, TypeScript, Testingなどの設定ファイル。
*   `tools/`: 開発支援スクリプト。

### 3. `PROTECT/` (保護)
**コアシステムが格納されている場所です。** (原則変更禁止)
*   `core-system/`: 認証ロジック、Firebase連携、共通ユーティリティ。
*   `deployment/`: デプロイ用スクリプト。

### 4. `VIEW/` (閲覧)
**ドキュメントや分析結果を格納する場所です。**
*   開発ログ、仕様書、調査レポートなど。

## 🛠 技術スタック

*   **Frontend**: HTML5, CSS3, JavaScript (ES Modules)
    *   ※ React, TypeScript の環境設定済み（`vite.config.ts`, `package.json`参照）
*   **Build Tool**: Vite
*   **Backend / BaaS**: Firebase (Authentication, Realtime Database)
*   **Testing**:
    *   Unit Test: Vitest
    *   E2E Test: Playwright
*   **Code Quality**: ESLint, Prettier

## 📦 セットアップ手順

### 前提条件
*   Node.js (v14.0.0 以上推奨)

### インストール
1.  リポジトリをクローンします。
2.  依存関係をインストールします。

```bash
npm install
```

## 💻 使い方

### 開発サーバーの起動
ローカルサーバーを立ち上げ、開発を開始します。

```bash
npm run dev
```
ブラウザで `http://localhost:3000` にアクセスしてください。

### ビルド
本番環境用のファイルを生成します（`PROTECT/deployment/dist` に出力）。

```bash
npm run build
```

### プレビュー
ビルドされたアプリケーションをローカルで確認します。

```bash
npm run preview
```

### テストの実行

**ユニットテスト:**
```bash
npm test
```

**E2Eテスト:**
```bash
npm run test:e2e
```

### コード品質チェック

**Lint (静的解析):**
```bash
# ※ ESLint v9環境では以下のように実行が必要な場合があります
ESLINT_USE_FLAT_CONFIG=false npm run lint
```

**Format (コード整形):**
```bash
npm run format
```

## 📝 ライセンス

MIT License
