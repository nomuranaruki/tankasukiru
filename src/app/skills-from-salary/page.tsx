'use client'

import { useState } from 'react'
import { SalaryInput } from '@/components/features/SalaryInput'
import { SkillTabs } from '@/components/features/SkillTabs'
import { useSkillAnalysis } from '@/hooks/useSkillAnalysis'
import { Navigation } from '@/components/layout/Navigation'

/**
 * 単価からスキル提案ページ
 * Why: 機能別コンポーネント分割で保守性向上
 */
export default function SkillsFromSalaryPage() {
  const [targetSalary, setTargetSalary] = useState<number | null>(null)
  const { data: skillAnalysis, isLoading, error } = useSkillAnalysis(targetSalary)

  return (
    <div className="flex flex-col min-h-screen bg-[#121212] text-white p-8">
      <Navigation />
      {/* ページタイトル */}
      <h2 className="text-3xl font-bold mb-8">
        希望単価を入力して、未来のスキルマップを作成しよう
      </h2>
      
      <SalaryInput 
        onSalarySubmit={setTargetSalary}
        isLoading={isLoading}
      />
      
      {skillAnalysis && (
        <SkillTabs 
          skills={skillAnalysis.skills}
          targetSalary={skillAnalysis.targetSalary}
          averageMarketSalary={skillAnalysis.averageMarketSalary}
        />
      )}
      
      {error && (
        <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded mt-4">
          エラーが発生しました: {error.message}
        </div>
      )}
    </div>
  )
}
