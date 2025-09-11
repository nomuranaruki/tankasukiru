/**
 * 統合分析サービス
 * Why: LLMと市場データを組み合わせた高精度分析
 */

import { SkillAnalysisResponse, MarketValueAssessment, MarketDataSource } from '@/types'
import { enhancedLLMService } from './enhancedLLMService'
import { fetchRealMarketData, analyzeSkillDemandTrend } from './marketDataService'

/**
 * 高精度なスキル分析（LLM + 市場データ統合）
 */
export async function performAccurateSkillAnalysis(targetSalary: number): Promise<SkillAnalysisResponse> {
  try {
    // LLMによる基本分析
    const llmAnalysis = await enhancedLLMService.generateSkillAnalysis(targetSalary)
    
    // 市場データで補強
    const skillNames = llmAnalysis.skills.map(skill => skill.name)
    const marketData = await fetchRealMarketData(skillNames).catch(() => [])
    
    // 需要トレンド分析
    const demandTrends = await analyzeSkillDemandTrend(skillNames).catch(() => [])
    
    // データを統合して精度向上
    const enhancedSkills = llmAnalysis.skills.map(skill => {
      const marketInfo = marketData.find(data => 
        data.skillName.toLowerCase().includes(skill.name.toLowerCase()) ||
        skill.name.toLowerCase().includes(data.skillName.toLowerCase())
      )
      
      const demandInfo = demandTrends.find(trend => 
        trend.skill.toLowerCase().includes(skill.name.toLowerCase())
      )
      
      return {
        ...skill,
        // 市場データに基づく調整
        proficiencyRequired: marketInfo 
          ? Math.round((skill.proficiencyRequired + calculateRequiredProficiency(marketInfo.averageSalary, targetSalary)) / 2)
          : skill.proficiencyRequired,
        // 需要情報の追加
        demandScore: demandInfo?.demandScore || 50,
        marketSalary: marketInfo?.averageSalary || 0,
        jobCount: marketInfo?.jobCount || 0
      }
    })
    
    // 平均市場単価の精度向上
    const marketAverages = marketData.map(data => data.averageSalary).filter(salary => salary > 0)
    const refinedAverageMarketSalary = marketAverages.length > 0
      ? Math.round(marketAverages.reduce((sum, salary) => sum + salary, 0) / marketAverages.length)
      : llmAnalysis.averageMarketSalary
    
    // 信頼度の調整
    const hasMarketData = marketData.length > 0
    const hasRecentData = marketData.some(data => 
      new Date(data.lastUpdated).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000 // 30日以内
    )
    
    const adjustedConfidence = llmAnalysis.confidence * (hasMarketData ? 1.1 : 1.0) * (hasRecentData ? 1.1 : 1.0)
    
    return {
      ...llmAnalysis,
      skills: enhancedSkills,
      averageMarketSalary: refinedAverageMarketSalary,
      confidence: Math.min(0.95, adjustedConfidence),
      marketDataSources: marketData.map(data => data.source),
      lastAnalysisUpdate: new Date().toISOString()
    }
    
  } catch (error) {
    console.error('Accurate analysis error:', error)
    
    // フォールバック: LLM分析のみ
    return await enhancedLLMService.generateSkillAnalysis(targetSalary)
  }
}

/**
 * 高精度な市場価値査定（LLM + 市場データ統合）
 */
export async function performAccurateMarketAssessment(skillSheetContent: string): Promise<MarketValueAssessment> {
  try {
    // LLMによる基本査定
    const llmAssessment = await enhancedLLMService.assessMarketValue(skillSheetContent)
    
    // スキルシートからキーワード抽出
    const extractedSkills = extractSkillKeywords(skillSheetContent)
    
    // 市場データで補強
    const marketData = await fetchRealMarketData(extractedSkills).catch(() => [])
    
    // 市場データに基づく査定調整
    let adjustedSalary = llmAssessment.estimatedSalary
    
    if (marketData.length > 0) {
      const marketSalaries = marketData.map(data => data.averageSalary).filter(salary => salary > 0)
      
      if (marketSalaries.length > 0) {
        const marketAverage = marketSalaries.reduce((sum, salary) => sum + salary, 0) / marketSalaries.length
        
        // LLM査定と市場データの加重平均（70% LLM, 30% 市場データ）
        adjustedSalary = Math.round(llmAssessment.estimatedSalary * 0.7 + marketAverage * 0.3)
      }
    }
    
    // 強みの補強
    const enhancedStrengths = [...llmAssessment.strengths]
    marketData.forEach(data => {
      if (data.demandLevel === 'high' && data.averageSalary > 800000) {
        enhancedStrengths.push(`${data.skillName}は現在市場で非常に高い需要があり、高単価案件に直結します`)
      }
    })
    
    // 改善提案の補強
    const enhancedImprovements = [...llmAssessment.improvements]
    
    // 高需要スキルの提案
    const highDemandSkills = marketData
      .filter(data => data.demandLevel === 'high' && data.averageSalary > adjustedSalary)
      .map(data => data.skillName)
    
    if (highDemandSkills.length > 0) {
      enhancedImprovements.push(`${highDemandSkills.slice(0, 2).join('、')}などの習得により、さらなる単価向上が期待できます`)
    }
    
    // 信頼度の調整
    const hasMarketData = marketData.length > 0
    const adjustedConfidence = llmAssessment.confidence * (hasMarketData ? 1.15 : 1.0)
    
    // 市場比較情報
    const marketComparison = hasMarketData ? {
      marketAverage: Math.round(marketData.reduce((sum, data) => sum + data.averageSalary, 0) / marketData.length),
      yourPosition: calculateMarketPosition(adjustedSalary, marketData),
      demandLevel: calculateOverallDemand(marketData)
    } : undefined
    
    // 詳細な根拠の生成
    const enhancedReasoning = `${llmAssessment.reasoning} 
    
市場データ分析結果：
- 対象スキル ${extractedSkills.length} 件を分析
- 市場データソース ${marketData.length} 件から情報取得
- ${hasMarketData ? `実際の市場単価平均: ${Math.round(marketData.reduce((sum, data) => sum + data.averageSalary, 0) / marketData.length / 10000)}万円` : '市場データ取得なし（LLM分析ベース）'}
    
査定精度: ${Math.round(adjustedConfidence * 100)}%`
    
    return {
      estimatedSalary: adjustedSalary,
      strengths: [...new Set(enhancedStrengths)], // 重複除去
      improvements: [...new Set(enhancedImprovements)], // 重複除去
      confidence: Math.min(0.95, adjustedConfidence),
      reasoning: enhancedReasoning,
      marketComparison,
      lastAssessmentUpdate: new Date().toISOString()
    }
    
  } catch (error) {
    console.error('Accurate assessment error:', error)
    
    // フォールバック: LLM査定のみ
    return await enhancedLLMService.assessMarketValue(skillSheetContent)
  }
}

/**
 * スキルシートからキーワード抽出
 */
function extractSkillKeywords(content: string): string[] {
  const keywords = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP', 'Ruby',
    'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte',
    'Node.js', 'Express', 'Django', 'FastAPI', 'Spring', 'Rails',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform',
    'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch',
    'Git', 'GitHub', 'GitLab', 'CI/CD', 'Jenkins',
    'Machine Learning', 'AI', 'Deep Learning', 'TensorFlow', 'PyTorch',
    'Blockchain', 'Web3', 'Solidity', 'DeFi', 'NFT',
    'Mobile', 'iOS', 'Android', 'Flutter', 'React Native',
    'DevOps', 'SRE', 'Monitoring', 'Prometheus', 'Grafana',
    'Security', 'Penetration Testing', 'OWASP', 'CISSP',
    'Project Management', 'Scrum', 'Agile', 'Kanban', 'PMP'
  ]
  
  const lowerContent = content.toLowerCase()
  return keywords.filter(keyword => 
    lowerContent.includes(keyword.toLowerCase())
  )
}

/**
 * 必要習熟度を計算
 */
function calculateRequiredProficiency(marketSalary: number, targetSalary: number): number {
  const ratio = targetSalary / marketSalary
  
  if (ratio > 1.5) return 95
  if (ratio > 1.3) return 85
  if (ratio > 1.1) return 75
  if (ratio > 0.9) return 65
  return 55
}

/**
 * 市場での位置を計算
 */
function calculateMarketPosition(salary: number, marketData: MarketDataSource[]): string {
  const salaries = marketData.map(data => data.averageSalary).sort((a, b) => a - b)
  const position = salaries.findIndex(s => s >= salary)
  
  if (position === -1) return '市場トップクラス (上位5%)'
  
  const percentage = (position / salaries.length) * 100
  
  if (percentage <= 10) return '上位10%'
  if (percentage <= 25) return '上位25%'
  if (percentage <= 50) return '平均的'
  if (percentage <= 75) return '下位25%'
  return '下位レベル'
}

/**
 * 全体的な需要レベルを計算
 */
function calculateOverallDemand(marketData: MarketDataSource[]): 'high' | 'medium' | 'low' {
  if (marketData.length === 0) return 'medium'
  
  const highDemandCount = marketData.filter(data => data.demandLevel === 'high').length
  const ratio = highDemandCount / marketData.length
  
  if (ratio > 0.6) return 'high'
  if (ratio > 0.3) return 'medium'
  return 'low'
}