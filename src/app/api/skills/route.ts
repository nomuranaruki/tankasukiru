import { NextRequest, NextResponse } from 'next/server'
import { SkillAnalysisResponse, ApiResponse } from '@/types'
import { performAccurateSkillAnalysis } from '@/lib/services/accurateAnalysisService'

/**
 * スキル分析APIエンドポイント
 * Why: LLMと市場データを統合した高精度な分析
 */
export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<SkillAnalysisResponse>>> {
  try {
    const { searchParams } = new URL(request.url)
    const salaryParam = searchParams.get('salary')
    
    if (!salaryParam) {
      return NextResponse.json({
        success: false,
        message: '単価パラメータが必要です',
        data: {} as SkillAnalysisResponse
      }, { status: 400 })
    }
    
    const targetSalary = parseInt(salaryParam, 10)
    
    if (isNaN(targetSalary) || targetSalary <= 0) {
      return NextResponse.json({
        success: false,
        message: '有効な単価を入力してください',
        data: {} as SkillAnalysisResponse
      }, { status: 400 })
    }
    
    // 統合分析サービスを使用した高精度分析
    const skillAnalysis = await performAccurateSkillAnalysis(targetSalary)
    
    return NextResponse.json({
      success: true,
      data: skillAnalysis
    })
    
  } catch (error) {
    console.error('Skill analysis error:', error)
    
    return NextResponse.json({
      success: false,
      message: 'スキル分析中にエラーが発生しました',
      data: {} as SkillAnalysisResponse
    }, { status: 500 })
  }
}

