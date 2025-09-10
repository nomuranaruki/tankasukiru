// Why: 型定義の集約により、型安全性とコードの一貫性を確保

export interface Skill {
  id: string
  name: string
  category: 'development' | 'infrastructure' | 'project-management'
  importance: 'high' | 'medium' | 'low'
  proficiencyRequired: number // 0-100のパーセンテージ
  description: string
  // 拡張フィールド（市場データ統合用）
  demandScore?: number
  marketSalary?: number
  jobCount?: number
}

export interface SkillAnalysisResponse {
  skills: Skill[]
  targetSalary: number
  averageMarketSalary: number
  confidence: number
  // 拡張フィールド（統合分析用）
  marketDataSources?: string[]
  lastAnalysisUpdate?: string
}

export interface MarketValueAssessment {
  estimatedSalary: number
  strengths: string[]
  improvements: string[]
  confidence: number
  reasoning: string
  // 拡張フィールド（市場比較用）
  marketComparison?: {
    marketAverage: number | null
    yourPosition: string | null
    demandLevel: 'high' | 'medium' | 'low'
  }
  lastAssessmentUpdate?: string
}

export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

export type UploadStatus = 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error'

// 市場データ関連の型
export interface MarketDataSource {
  skillName: string
  averageSalary: number
  medianSalary: number
  demandLevel: 'high' | 'medium' | 'low'
  experienceRequired: number
  jobCount: number
  salaryRange: {
    min: number
    max: number
  }
  lastUpdated: string
  source: string
}

export interface SkillDemandData {
  skill: string
  demandScore: number
  averageSalary: number
  jobPostings: number
  growthTrend: 'increasing' | 'stable' | 'decreasing'
}
