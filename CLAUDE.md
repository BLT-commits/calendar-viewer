# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

ShowCrew の **SC案件管理** Googleカレンダーからイベントを取得して月別一覧表示するReact Webアプリ。

## コマンド

```bash
npm install        # 依存関係インストール
npm run dev        # 開発サーバー起動 (http://localhost:5173)
npm run build      # 本番ビルド (dist/ に出力)
npm run preview    # ビルド結果をローカルで確認
```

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
├── App.jsx                    # ルートコンポーネント。月タブ・フィルター・リスト描画
├── hooks/useGoogleCalendar.js # Google Identity Services + gapi でOAuth2認証・イベント取得
├── components/
│   ├── EventCard.jsx          # 1件分のイベント表示カード
│   └── Badge.jsx              # ステータスバッジ（確定/仮/キャンセル/進行中）
└── utils/eventUtils.js        # カレンダーID定数・ステータス判定・日付フォーマット・正規化
```

## カレンダーID

SC案件管理カレンダーのIDは `eventUtils.js` の `CALENDAR_ID` 定数に直書きしてある:

```
c_4ab57b6e48fab1a7a6c947d57beee5c3fb8400bb6a6dba0c90119b872cfe6dfa@group.calendar.google.com
```

## ステータス判定ロジック（`getStatus`）

タイトルの先頭文字・Google Calendar の `status` フィールドで判定:

| 優先順 | 条件 | ステータス |
|--------|------|-----------|
| 1 | タイトルが「キャンセル」で始まる / ❌ / gcStatus=cancelled | cancelled |
| 2 | タイトルが「（仮）」「(仮)」「[仮]」/ gcStatus=tentative | tentative |
| 3 | タイトルが「【」または「[」で始まる | active（進行中） |
| 4 | それ以外 | confirmed（確定） |

## Google認証フロー（`useGoogleCalendar`）

1. `gapi.js` と `gsi/client` を動的ロード
2. `gapi.client.init` で API キーと Discovery Doc を設定
3. `google.accounts.oauth2.initTokenClient` でトークンクライアントを初期化
4. ユーザーが「Googleでログイン」をクリック → `requestAccessToken` → コールバックでイベント取得
5. `gapi.client.getToken()` でキャッシュ済みトークンがあれば自動ログイン

## NAMES マッピング

`eventUtils.js` の `NAMES` オブジェクトでメールアドレスを表示名に変換。新しいスタッフを追加する場合はここに追記。
