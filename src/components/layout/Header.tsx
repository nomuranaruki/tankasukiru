import Link from 'next/link'
import { Lightning } from '@/components/icons/Lightning'

/**
 * アプリケーション共通ヘッダー
 * Why: 固定ヘッダーでナビゲーションの一貫性を保つ
 */
export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#121212] bg-opacity-80 backdrop-blur-md p-4 flex justify-between items-center border-b border-gray-700">
      <Link href="/" className="flex items-center space-x-2">
        <Lightning className="h-8 w-8 text-[#007bff]" />
        <span className="text-xl font-bold tracking-tight">
          AIスキル査定&単価アシスタント
        </span>
      </Link>
      
      <nav className="hidden md:flex items-center space-x-6">
        <Link 
          href="/api-setup" 
          className="text-sm text-slate-300 hover:text-white transition-colors duration-200"
        >
          🤗 API設定
        </Link>
        <Link 
          href="/api-test" 
          className="text-sm text-slate-300 hover:text-white transition-colors duration-200"
        >
          🧪 テスト
        </Link>
      </nav>
    </header>
  )
}
