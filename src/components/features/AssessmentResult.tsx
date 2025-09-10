import { MarketValueAssessment } from '@/types'

interface AssessmentResultProps {
  assessment: MarketValueAssessment
}

/**
 * 査定結果表示コンポーネント
 * Why: 結果表示の責務を分離し、再利用性を向上
 */
export function AssessmentResult({ assessment }: AssessmentResultProps) {

  return (
    <div className="mt-12 bg-[#1e1e1e] rounded-lg p-8 text-center">
      <p className="text-xl text-gray-400 mb-4">あなたの市場価値は...</p>
      <h3 className="text-6xl md:text-7xl font-extrabold text-[#28a745] mb-6 animate-pulse">
        ¥{assessment.estimatedSalary.toLocaleString()} / 月
      </h3>
      <div className="text-left space-y-4">
        <div className="bg-[#2a2a2a] p-4 rounded-lg">
          <h4 className="text-xl font-bold mb-2">算出根拠 (強み)</h4>
          <p className="text-gray-300">
            **プラス要因**: {assessment.strengths.join('、')}
          </p>
        </div>
        <div className="bg-[#2a2a2a] p-4 rounded-lg">
          <h4 className="text-xl font-bold mb-2">キャリアアップアドバイス</h4>
          <p className="text-gray-300">
            **スキル面**: {assessment.improvements.join('、')}
          </p>
        </div>
      </div>
    </div>
  )
}
