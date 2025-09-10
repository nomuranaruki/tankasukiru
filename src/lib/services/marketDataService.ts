/**
 * 外部統計データAPIとの連携サービス
 * Why: 正確で最新の市場データを取得
 */

// 実際の求人サイトAPIエンドポイント (例)
const DATA_SOURCES = {
  // レバテックフリーランス公開API（仮想例）
  LEVTECH: 'https://freelance.levtech.jp/api/v1/market-data',
  // 求人ボックス API（仮想例）
  KYUJIN_BOX: 'https://xn--pckua2a7gp15o89zb.com/api/search',
  // Indeed API（実際には存在）
  INDEED: 'https://api.indeed.com/ads/apisearch',
  // 厚生労働省統計API（仮想例）
  MHLW: 'https://api.mhlw.go.jp/salary-statistics'
}

interface MarketDataSource {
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

interface SkillDemandData {
  skill: string
  demandScore: number
  averageSalary: number
  jobPostings: number
  growthTrend: 'increasing' | 'stable' | 'decreasing'
}

/**
 * 実際の市場データを複数ソースから取得
 */
export async function fetchRealMarketData(skillKeywords: string[]): Promise<MarketDataSource[]> {
  try {
    const marketData: MarketDataSource[] = []
    
    for (const skill of skillKeywords) {
      // 複数のデータソースから並行取得
      const promises = [
        fetchIndeedData(skill),
        fetchLevtechData(skill),
        fetchGovernmentData(skill),
        fetchKyujinBoxData(skill)
      ]
      
      const results = await Promise.allSettled(promises)
      const successfulResults = results
        .filter((result): result is PromiseFulfilledResult<MarketDataSource> => 
          result.status === 'fulfilled' && result.value !== null
        )
        .map(result => result.value)
      
      if (successfulResults.length > 0) {
        // 複数ソースのデータを統合
        const aggregatedData = aggregateMarketData(successfulResults, skill)
        marketData.push(aggregatedData)
      }
    }
    
    return marketData
  } catch (error) {
    console.error('Market data fetch error:', error)
    throw new Error('市場データの取得に失敗しました')
  }
}

/**
 * Indeed APIからデータを取得（実際のAPI呼び出し例）
 */
async function fetchIndeedData(skill: string): Promise<MarketDataSource | null> {
  try {
    // 注意: 実際のIndeed APIキーが必要
    const apiKey = process.env.INDEED_API_KEY
    if (!apiKey) return null
    
    const response = await fetch(
      `${DATA_SOURCES.INDEED}?publisher=${apiKey}&q=${encodeURIComponent(skill)}&l=japan&format=json&limit=100`,
      {
        headers: {
          'User-Agent': 'AI-Skill-Assistant/1.0'
        }
      }
    )
    
    if (!response.ok) return null
    
    const data = await response.json()
    
    // Indeed レスポンスから単価情報を抽出
    const jobs = data.results || []
    const salaries = jobs
      .map((job: { formattedSalary?: string; snippet?: string }) => extractSalaryFromText(job.formattedSalary || job.snippet || ''))
      .filter((salary: number) => salary > 0)
    
    if (salaries.length === 0) return null
    
    const averageSalary = salaries.reduce((sum: number, salary: number) => sum + salary, 0) / salaries.length
    const medianSalary = salaries.sort((a: number, b: number) => a - b)[Math.floor(salaries.length / 2)]
    
    return {
      skillName: skill,
      averageSalary,
      medianSalary,
      demandLevel: jobs.length > 50 ? 'high' : jobs.length > 20 ? 'medium' : 'low',
      experienceRequired: 3, // デフォルト値
      jobCount: jobs.length,
      salaryRange: {
        min: Math.min(...salaries),
        max: Math.max(...salaries)
      },
      lastUpdated: new Date().toISOString(),
      source: 'Indeed'
    }
  } catch (error) {
    console.error('Indeed API error:', error)
    return null
  }
}

/**
 * レバテックフリーランスのデータを取得（仮想API例）
 */
async function fetchLevtechData(skill: string): Promise<MarketDataSource | null> {
  try {
    // 注意: 実際のAPI実装は各サービスの利用規約に従ってください
    const apiKey = process.env.LEVTECH_API_KEY
    if (!apiKey) return null
    
    const response = await fetch(
      `${DATA_SOURCES.LEVTECH}/skills/${encodeURIComponent(skill)}/salary-stats`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (!response.ok) return null
    
    const data = await response.json()
    
    return {
      skillName: skill,
      averageSalary: data.averageMonthlySalary || 0,
      medianSalary: data.medianMonthlySalary || 0,
      demandLevel: data.demandLevel || 'medium',
      experienceRequired: data.typicalExperience || 3,
      jobCount: data.activeJobCount || 0,
      salaryRange: {
        min: data.salaryRange?.min || 0,
        max: data.salaryRange?.max || 0
      },
      lastUpdated: data.lastUpdated || new Date().toISOString(),
      source: 'Levtech'
    }
  } catch (error) {
    console.error('Levtech API error:', error)
    return null
  }
}

/**
 * 政府統計データを取得
 */
async function fetchGovernmentData(_skill: string): Promise<MarketDataSource | null> {
  try {
    // 厚生労働省やe-Stat APIとの連携例
    const response = await fetch(
      `https://api.e-stat.go.jp/rest/3.0/app/json/getStatsData?appId=${process.env.ESTAT_API_KEY}&statsDataId=...`,
      {
        headers: {
          'Accept': 'application/json'
        }
      }
    )
    
    if (!response.ok) return null
    
    // 政府統計データの処理は複雑なため、簡略化
    return null
  } catch (error) {
    console.error('Government data error:', error)
    return null
  }
}

/**
 * 求人ボックスデータを取得
 */
async function fetchKyujinBoxData(_skill: string): Promise<MarketDataSource | null> {
  // 実装は各サービスのAPI仕様に従って
  return null
}

/**
 * 複数ソースからのデータを統合・平均化
 */
function aggregateMarketData(sources: MarketDataSource[], skill: string): MarketDataSource {
  const validSources = sources.filter(source => source.averageSalary > 0)
  
  if (validSources.length === 0) {
    // フォールバック値
    return {
      skillName: skill,
      averageSalary: 700000,
      medianSalary: 650000,
      demandLevel: 'medium',
      experienceRequired: 3,
      jobCount: 0,
      salaryRange: { min: 500000, max: 1000000 },
      lastUpdated: new Date().toISOString(),
      source: 'fallback'
    }
  }
  
  const weightedAverage = validSources.reduce((sum, source) => {
    // ジョブ数に基づく重み付け
    const weight = Math.log(source.jobCount + 1)
    return sum + (source.averageSalary * weight)
  }, 0) / validSources.reduce((sum, source) => sum + Math.log(source.jobCount + 1), 0)
  
  const aggregatedJobCount = validSources.reduce((sum, source) => sum + source.jobCount, 0)
  
  return {
    skillName: skill,
    averageSalary: Math.round(weightedAverage),
    medianSalary: Math.round(validSources.reduce((sum, s) => sum + s.medianSalary, 0) / validSources.length),
    demandLevel: aggregatedJobCount > 100 ? 'high' : aggregatedJobCount > 30 ? 'medium' : 'low',
    experienceRequired: Math.round(validSources.reduce((sum, s) => sum + s.experienceRequired, 0) / validSources.length),
    jobCount: aggregatedJobCount,
    salaryRange: {
      min: Math.min(...validSources.map(s => s.salaryRange.min)),
      max: Math.max(...validSources.map(s => s.salaryRange.max))
    },
    lastUpdated: new Date().toISOString(),
    source: `aggregated from ${validSources.map(s => s.source).join(', ')}`
  }
}

/**
 * テキストから単価情報を抽出
 */
function extractSalaryFromText(text: string): number {
  if (!text) return 0
  
  // 日本の単価パターンを検索
  const patterns = [
    /(\d+)万円\/月/g,
    /月額(\d+)万円/g,
    /(\d+)万円\/月額/g,
    /単価：(\d+)万円/g,
    /(\d+)万円\/month/gi
  ]
  
  for (const pattern of patterns) {
    const match = pattern.exec(text)
    if (match) {
      const amount = parseInt(match[1])
      if (amount > 20 && amount < 300) { // 妥当な範囲チェック
        return amount * 10000 // 万円を円に変換
      }
    }
  }
  
  return 0
}

/**
 * スキル需要トレンドを分析
 */
export async function analyzeSkillDemandTrend(skills: string[], _timeRange: 'monthly' | 'quarterly' | 'yearly' = 'quarterly'): Promise<SkillDemandData[]> {
  const demandData: SkillDemandData[] = []
  
  for (const skill of skills) {
    try {
      const marketData = await fetchRealMarketData([skill])
      
      if (marketData.length > 0) {
        const data = marketData[0]
        demandData.push({
          skill,
          demandScore: calculateDemandScore(data),
          averageSalary: data.averageSalary,
          jobPostings: data.jobCount,
          growthTrend: 'stable' // 実際には過去データとの比較が必要
        })
      }
    } catch (error) {
      console.error(`Demand analysis error for ${skill}:`, error)
    }
  }
  
  return demandData
}

/**
 * 需要スコアを計算
 */
function calculateDemandScore(data: MarketDataSource): number {
  // ジョブ数、単価、需要レベルを総合して0-100のスコアを算出
  let score = 0
  
  // ジョブ数による加点 (0-40点)
  score += Math.min(40, data.jobCount / 10)
  
  // 単価による加点 (0-40点)
  score += Math.min(40, (data.averageSalary - 400000) / 20000)
  
  // 需要レベルによる加点 (0-20点)
  switch (data.demandLevel) {
    case 'high': score += 20; break
    case 'medium': score += 10; break
    case 'low': score += 5; break
  }
  
  return Math.min(100, Math.max(0, score))
}
