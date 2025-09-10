'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/**
 * ページナビゲーションコンポーネント
 * Why: 統合アプリとして各機能間の移動を提供
 */
export function Navigation() {
  const pathname = usePathname()
  
  return (
    <nav className="fixed top-4 right-4 z-50">
      <div className="bg-[#1e1e1e] rounded-lg p-2 flex space-x-2">
        <Link 
          href="/"
          className={`px-3 py-2 rounded text-sm transition-colors ${
            pathname === '/' 
              ? 'bg-[#007bff] text-white' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          ホーム
        </Link>
        <Link 
          href="/skills-from-salary"
          className={`px-3 py-2 rounded text-sm transition-colors ${
            pathname === '/skills-from-salary' 
              ? 'bg-[#007bff] text-white' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          スキル提案
        </Link>
        <Link 
          href="/assessment"
          className={`px-3 py-2 rounded text-sm transition-colors ${
            pathname === '/assessment' 
              ? 'bg-[#007bff] text-white' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          スキル査定
        </Link>
      </div>
    </nav>
  )
}
