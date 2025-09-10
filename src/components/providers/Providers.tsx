'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

/**
 * アプリケーション全体のプロバイダー統合
 * Why: プロバイダーの集約により、layout.tsxをクリーンに保つ
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Why: 5分間のキャッシュでパフォーマンス向上
            staleTime: 1000 * 60 * 5,
            // Why: バックグラウンド更新でUX向上
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
