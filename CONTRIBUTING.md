# Contributing to AI Skill Assessment & Salary Assistant

## 🚀 貢献方法

このプロジェクトへの貢献を歓迎します！以下のガイドラインに従ってください。

## 📋 開発環境のセットアップ

1. フォークしてクローン
```bash
git clone https://github.com/your-username/tankasukiru.git
cd tankasukiru
```

2. 依存関係をインストール
```bash
npm install
```

3. 環境変数を設定
```bash
cp .env.example .env.local
# .env.localを編集してAPIキーを設定
```

4. 開発サーバーを起動
```bash
npm run dev
```

## 🔧 開発フロー

### ブランチ戦略
- `main`: プロダクション用ブランチ
- `develop`: 開発用ブランチ
- `feature/*`: 機能開発ブランチ
- `fix/*`: バグ修正ブランチ

### プルリクエスト手順

1. developブランチから新しいブランチを作成
```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

2. 変更を実装
3. テストを実行
```bash
npm run test
npm run build
```

4. コミット
```bash
git add .
git commit -m "feat: add your feature description"
```

5. プッシュしてプルリクエスト作成
```bash
git push origin feature/your-feature-name
```

## 📝 コミットメッセージ規約

[Conventional Commits](https://www.conventionalcommits.org/)に従ってください：

- `feat:` 新機能
- `fix:` バグ修正
- `docs:` ドキュメント更新
- `style:` コードフォーマット
- `refactor:` リファクタリング
- `test:` テスト追加・修正
- `chore:` その他のタスク

例：
```
feat: add new skill analysis algorithm
fix: resolve file upload memory leak
docs: update API documentation
```

## 🧪 テスト

新機能やバグ修正には適切なテストを含めてください：

```bash
# ユニットテスト
npm run test

# ビルドテスト
npm run build

# リンティング
npm run lint

# 型チェック
npm run type-check
```

## 📚 ドキュメント

- 新機能にはREADME更新を含める
- API変更がある場合はAPIドキュメントを更新
- 重要な設計決定はコメントで説明

## 🐛 バグレポート

GitHubのIssueを使用してバグを報告してください：

**テンプレート：**
- 環境情報（OS、Node.js バージョン等）
- 再現手順
- 期待される動作
- 実際の動作
- スクリーンショット（該当する場合）

## 💡 機能リクエスト

新機能の提案は歓迎です！Issue で以下を含めてください：

- 機能の説明
- 使用ケース
- 期待される利益
- 実装の提案（あれば）

## 📞 質問・サポート

- 質問：GitHub Discussions を使用
- バグ：GitHub Issues を使用
- セキュリティ問題：非公開で contact@example.com に連絡

## 🙏 謝辞

このプロジェクトに貢献してくれるすべての方に感謝します！

## 📄 ライセンス

このプロジェクトへの貢献は [MIT License](LICENSE) の下でライセンスされます。
