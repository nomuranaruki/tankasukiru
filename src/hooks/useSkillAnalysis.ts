import { useQuery } from '@tanstack/react-query'
import { SkillAnalysisResponse, ApiResponse } from '@/types'

/**
 * スキル分析データ取得カスタムフック
 * Why: データ取得ロジックの分離とReact Queryによる最適化
 */
export function useSkillAnalysis(targetSalary: number | null) {
  return useQuery<SkillAnalysisResponse>({
    queryKey: ['skill-analysis', targetSalary],
    queryFn: async () => {
      if (!targetSalary) throw new Error('Target salary is required')
      
      const response = await fetch(
        `/api/skills?salary=${targetSalary}`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }
      )
      
      if (!response.ok) {
        throw new Error('スキル分析の取得に失敗しました')
      }
      
      const result: ApiResponse<SkillAnalysisResponse> = await response.json()
      
      if (!result.success) {
        throw new Error(result.message || 'APIエラーが発生しました')
      }
      
      return result.data
    },
    enabled: !!targetSalary && targetSalary > 0,
    staleTime: 1000 * 60 * 10, // Why: 10分間キャッシュでAPI呼び出し最適化
  })
}
