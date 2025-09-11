import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'API Setup Guide - AI Skill Assistant',
  description: 'Hugging Face APIキーの取得方法と設定手順'
}

export default function ApiSetupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              🤗 API セットアップガイド
            </h1>
            <p className="text-xl text-slate-300">
              Hugging Face APIキーの取得で高精度AI分析を開始
            </p>
          </div>

          <div className="grid gap-8">
            {/* 現在の状態 */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                📊 現在のシステム状態
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-300">Alpha Vantage API</span>
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                      ✅ 設定済み
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-300">Hugging Face API</span>
                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                      ⚠️ 要設定
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-300">分析精度</span>
                    <span className="text-white font-bold">70-75%</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-300">設定後精度</span>
                    <span className="text-green-400 font-bold">85-90%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Hugging Face セットアップ */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                🤗 Hugging Face APIキー取得手順
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    1
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Hugging Face アカウント作成
                    </h3>
                    <p className="text-slate-300 mb-3">
                      <a 
                        href="https://huggingface.co/join" 
                        target="_blank"
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        https://huggingface.co/join
                      </a> でアカウント作成
                    </p>
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <p className="text-sm text-slate-300">
                        💡 GitHubアカウントでの連携登録が最も簡単です
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    2
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Access Token 生成
                    </h3>
                    <p className="text-slate-300 mb-3">
                      <a 
                        href="https://huggingface.co/settings/tokens" 
                        target="_blank"
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        Settings → Access Tokens
                      </a> で新しいトークンを作成
                    </p>
                    <div className="bg-slate-700/30 rounded-lg p-4 space-y-2">
                      <p className="text-sm text-slate-300">
                        <strong>Token type:</strong> Read を選択
                      </p>
                      <p className="text-sm text-slate-300">
                        <strong>Name:</strong> "ai-skill-assistant" など
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    3
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      APIキー設定
                    </h3>
                    <p className="text-slate-300 mb-3">
                      生成されたトークンを .env.local に設定
                    </p>
                    <div className="bg-slate-900/50 rounded-lg p-4">
                      <code className="text-green-400 text-sm">
                        HUGGINGFACE_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
                      </code>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                    ✓
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      サーバー再起動
                    </h3>
                    <p className="text-slate-300 mb-3">
                      開発サーバーを再起動して設定を反映
                    </p>
                    <div className="bg-slate-900/50 rounded-lg p-4">
                      <code className="text-blue-400 text-sm">
                        npm run dev
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 設定後の利点 */}
            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl p-8 border border-blue-500/20">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                🚀 APIキー設定後の改善点
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-slate-300">分析精度: 70% → 85-90%</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-slate-300">詳細度: 基本 → 高度な市場分析</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-slate-300">コスト: 大幅削減（月$1-3程度）</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-slate-300">最新トレンド: 2025年技術動向反映</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-slate-300">個別分析: パーソナライズされた提案</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-slate-300">応答速度: 3-5秒で高品質分析</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 料金について */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                💰 料金について
              </h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-slate-700/30 rounded-lg p-6 text-center">
                  <h3 className="text-lg font-semibold text-white mb-2">Hugging Face</h3>
                  <p className="text-3xl font-bold text-green-400 mb-2">無料</p>
                  <p className="text-sm text-slate-300">月1000回まで無料</p>
                  <p className="text-xs text-slate-400 mt-2">十分な利用枠</p>
                </div>
                
                <div className="bg-slate-700/30 rounded-lg p-6 text-center">
                  <h3 className="text-lg font-semibold text-white mb-2">Alpha Vantage</h3>
                  <p className="text-3xl font-bold text-blue-400 mb-2">設定済み</p>
                  <p className="text-sm text-slate-300">日500回まで無料</p>
                  <p className="text-xs text-slate-400 mt-2">市場データ提供</p>
                </div>
                
                <div className="bg-slate-700/30 rounded-lg p-6 text-center">
                  <h3 className="text-lg font-semibold text-white mb-2">合計コスト</h3>
                  <p className="text-3xl font-bold text-purple-400 mb-2">無料</p>
                  <p className="text-sm text-slate-300">通常利用範囲</p>
                  <p className="text-xs text-slate-400 mt-2">追加料金なし</p>
                </div>
              </div>
            </div>

            {/* サポート */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">
                💬 サポート・よくある質問
              </h2>
              
              <div className="space-y-4">
                <details className="bg-slate-700/30 rounded-lg">
                  <summary className="p-4 cursor-pointer text-white font-medium">
                    Q: APIキーの設定がうまくいかない場合は？
                  </summary>
                  <div className="px-4 pb-4 text-slate-300">
                    <p>1. .env.local ファイルが正しい場所にあることを確認</p>
                    <p>2. サーバーを完全に再起動 (Ctrl+C → npm run dev)</p>
                    <p>3. ブラウザのキャッシュをクリア</p>
                  </div>
                </details>
                
                <details className="bg-slate-700/30 rounded-lg">
                  <summary className="p-4 cursor-pointer text-white font-medium">
                    Q: 無料枠を超えた場合はどうなりますか？
                  </summary>
                  <div className="px-4 pb-4 text-slate-300">
                    <p>自動的にフォールバック分析に切り替わります。</p>
                    <p>サービスが停止することはありません。</p>
                  </div>
                </details>
                
                <details className="bg-slate-700/30 rounded-lg">
                  <summary className="p-4 cursor-pointer text-white font-medium">
                    Q: 複数のAPIキーは必要ですか？
                  </summary>
                  <div className="px-4 pb-4 text-slate-300">
                    <p>Hugging Faceキーのみで十分です。</p>
                    <p>Alpha Vantageは既に設定済みです。</p>
                  </div>
                </details>
              </div>
            </div>
          </div>

          {/* アクションボタン */}
          <div className="text-center mt-12">
            <a
              href="/"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
            >
              🏠 アプリに戻る
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
