# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

ShowCrew の **SC案件管理** Googleカレンダーからイベントを取得して月別一覧表示するReact Webアプリ（Vite + React 18、単一ページ、ルーターなし）。

## コマンド

```bash
npm install        # 依存関係インストール
npm run dev        # 開発サーバー起動 (http://localhost:5173)
npm run build      # 本番ビルド (dist/ に出力)
npm run preview    # ビルド結果をローカルで確認
```

テスト・リンターは未導入。動作確認は `npm run dev` をブラウザで開いて行う（Google認証が必要なため `.env` がないとログイン画面から先に進めない）。

## 環境変数

`.env` ファイル（`.env.example` をコピーして作成）:

```
VITE_GOOGLE_CLIENT_ID=...apps.googleusercontent.com
VITE_GOOGLE_API_KEY=...
```

Google Cloud Console で取得する:
1. APIとサービス → 認証情報 → OAuth 2.0 クライアントID（種類: ウェブアプリケーション）
2. 承認済みのJavaScriptオリジンに `http://localhost:5173`（開発用）と本番URLを追加
3. APIキーを作成し、Google Calendar API に制限

## アーキテクチャ

```
src/
├── main.jsx                   # エントリポイント（StrictMode で App をマウント）
├── App.jsx                    # ルートコンポーネント。ログイン画面・月タブ・ステータスフィルター・リスト描画
├── hooks/useGoogleCalendar.js # Google Identity Services + gapi でOAuth2認証・イベント取得
├── components/
│   ├── EventCard.jsx          # 1件分のイベント表示カード
│   └── Badge.jsx              # ステータスバッジ。ST 定数がステータス別の表示名・色の唯一の定義元
└── utils/eventUtils.js        # カレンダーID定数・NAMES・ステータス判定・タイトル整形・日付フォーマット・正規化・月別グループ化
```

データフロー: `App` が `useGoogleCalendar` からイベント配列を受け取り、`groupByMonth`（`YYYY-MM` キー）でグループ化 → 月タブとフィルターで絞り込み → `EventCard` で描画。gapi の生イベントはフック内で `normalizeEvent` により `{ title, start, end, location, description, attendees, gcStatus }` に変換され、日付は `YYYY-MM-DD` 文字列で保持される。

スタイルはすべて JSX の inline style（CSSファイル・フレームワークなし）。ダークテーマ（背景 `#070c19`、アクセントは indigo/violet グラデーション）で統一されている。

## カレンダーID

SC案件管理カレンダーのIDは `eventUtils.js` の `CALENDAR_ID` 定数に直書きしてある:

```
c_4ab57b6e48fab1a7a6c947d57beee5c3fb8400bb6a6dba0c90119b872cfe6dfa@group.calendar.google.com
```

## ステータス判定ロジック（`getStatus`）

タイトルの先頭文字・Google Calendar の `status` フィールドで判定:

| 優先順 | 条件 | ステータス |
|--------|------|-----------|
| 1 | タイトルが「キャンセル」で始まる / ❌ を含む / gcStatus=cancelled | cancelled |
| 2 | タイトルが「（仮）」「(仮)」「[仮]」で始まる / gcStatus=tentative | tentative |
| 3 | タイトルが「【」または「[」で始まる | active（進行中） |
| 4 | それ以外 | confirmed（確定） |

タイトルが空の場合は `other`。表示時は `cleanTitle` がこれらの接頭辞（キャンセル/（仮）/【…】/[…]/※）を取り除く。ステータスを追加・変更する場合は `getStatus`・`cleanTitle`（eventUtils.js）、`ST`（Badge.jsx）、`FILTERS`（App.jsx）をセットで更新する。

## Google認証フロー（`useGoogleCalendar`）

1. `gapi.js` と `gsi/client` を動的ロード
2. `gapi.client.init` で API キーと Discovery Doc を設定
3. `google.accounts.oauth2.initTokenClient` でトークンクライアントを初期化（スコープは `calendar.readonly`）
4. ユーザーが「Googleでログイン」をクリック → `requestAccessToken` → コールバックでイベント取得
5. `gapi.client.getToken()` でキャッシュ済みトークンがあれば自動ログイン

取得範囲は「1年前の月初〜翌年12月末」、`singleEvents: true`（繰り返しイベントを展開）、最大1000件。

## 日付の扱い

Google Calendar の終日イベントの `end` は exclusive（終了翌日）なので、表示時は `fmtRange` が1日引いて調整する。日付計算はこの前提を崩さないこと。

## NAMES マッピング

`eventUtils.js` の `NAMES` オブジェクトでメールアドレスを表示名に変換（未登録のアドレスはそのまま表示）。新しいスタッフを追加する場合はここに追記。
