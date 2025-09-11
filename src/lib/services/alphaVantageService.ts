/**
 * Alpha Vantage API Integration Service
 * 金融市場データとIT業界分析を提供
 */

export interface AlphaVantageMarketData {
  techStockTrend: 'bullish' | 'bearish' | 'neutral'
  marketConfidence: number // 0-1
  techSectorGrowth: number // percentage
  economicIndicators: {
    gdpGrowth: number
    inflationRate: number
    techJobGrowth: number
  }
}

export interface ITMarketInsight {
  demandLevel: 'high' | 'medium' | 'low'
  salaryTrend: 'increasing' | 'stable' | 'decreasing'
  hotSkills: string[]
  marketMultiplier: number // 給与調整係数
}

export class AlphaVantageService {
  private apiKey: string
  private baseUrl = 'https://www.alphavantage.co/query'
  private isConfigured = false

  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || ''
    this.isConfigured = this.apiKey !== '' && this.apiKey !== 'your_alpha_vantage_api_key_here'
  }

  /**
   * IT業界の市場インサイトを取得
   */
  async getITMarketInsights(): Promise<ITMarketInsight> {
    if (!this.isConfigured) {
      return this.getFallbackMarketInsight()
    }

    try {
      // テック株指数の取得
      const techData = await this.getTechStockData()
      
      // 経済指標の取得
      const economicData = await this.getEconomicIndicators()

      // GDP成長率の取得
      const gdpData = await this.getGDPData()

      // データを統合してIT市場インサイトを生成
      return this.analyzeMarketData(techData, economicData, gdpData)
    } catch (error) {
      console.error('Alpha Vantage API error:', error)
      return this.getFallbackMarketInsight()
    }
  }

  /**
   * スキル需要に基づく給与調整係数を取得
   */
  async getSalaryMultiplier(skills: string[]): Promise<number> {
    if (!this.isConfigured) {
      return 1.0 // 基準値
    }

    try {
      const marketInsight = await this.getITMarketInsights()
      
      // スキルと市場トレンドをマッチング
      const skillDemandScore = this.calculateSkillDemandScore(skills, marketInsight.hotSkills)
      
      // 市場状況を考慮した調整係数
      let multiplier = marketInsight.marketMultiplier
      
      // 高需要スキルボーナス
      if (skillDemandScore > 0.8) {
        multiplier *= 1.15 // 15%アップ
      } else if (skillDemandScore > 0.6) {
        multiplier *= 1.08 // 8%アップ
      }

      return Math.min(multiplier, 1.3) // 最大30%まで
    } catch (error) {
      console.error('Salary multiplier calculation error:', error)
      return 1.0
    }
  }

  /**
   * テック株データを取得
   */
  private async getTechStockData(): Promise<AlphaVantageMarketData> {
    const symbols = ['QQQ', 'XLK', 'FTEC'] // Tech ETFs
    
    try {
      // NASDAQ-100 ETF (QQQ) のデータを取得
      const response = await fetch(
        `${this.baseUrl}?function=TIME_SERIES_DAILY&symbol=QQQ&apikey=${this.apiKey}`
      )
      
      const data = await response.json()
      
      if (data['Error Message'] || data['Note']) {
        throw new Error('API limit exceeded or invalid request')
      }

      const timeSeries = data['Time Series (Daily)']
      if (!timeSeries) {
        throw new Error('No time series data available')
      }

      const dates = Object.keys(timeSeries).sort().reverse()
      const recentData = dates.slice(0, 5).map(date => ({
        date,
        close: parseFloat(timeSeries[date]['4. close'])
      }))

      // トレンド分析
      const trend = this.analyzeTrend(recentData.map(d => d.close))
      
      return {
        techStockTrend: trend,
        marketConfidence: this.calculateMarketConfidence(recentData),
        techSectorGrowth: this.calculateGrowthRate(recentData),
        economicIndicators: {
          gdpGrowth: 2.1, // デフォルト値
          inflationRate: 3.2,
          techJobGrowth: 5.8
        }
      }
    } catch (error) {
      console.error('Tech stock data error:', error)
      return this.getDefaultMarketData()
    }
  }

  /**
   * 経済指標を取得
   */
  private async getEconomicIndicators() {
    try {
      // 実質GDP成長率
      const gdpResponse = await fetch(
        `${this.baseUrl}?function=REAL_GDP&interval=annual&apikey=${this.apiKey}`
      )
      
      const gdpData = await gdpResponse.json()
      
      // 失業率
      const unemploymentResponse = await fetch(
        `${this.baseUrl}?function=UNEMPLOYMENT&apikey=${this.apiKey}`
      )
      
      const unemploymentData = await unemploymentResponse.json()

      return {
        gdp: this.parseEconomicData(gdpData),
        unemployment: this.parseEconomicData(unemploymentData)
      }
    } catch (error) {
      console.error('Economic indicators error:', error)
      return null
    }
  }

  /**
   * GDP データを取得
   */
  private async getGDPData() {
    try {
      const response = await fetch(
        `${this.baseUrl}?function=REAL_GDP&interval=quarterly&apikey=${this.apiKey}`
      )
      
      const data = await response.json()
      return this.parseGDPData(data)
    } catch (error) {
      console.error('GDP data error:', error)
      return { growth: 2.1, trend: 'stable' }
    }
  }

  /**
   * 市場データを分析してIT市場インサイトを生成
   */
  private analyzeMarketData(
    techData: AlphaVantageMarketData,
    economicData: any,
    gdpData: any
  ): ITMarketInsight {
    // テック株のトレンドに基づく需要判定
    let demandLevel: 'high' | 'medium' | 'low' = 'medium'
    let salaryTrend: 'increasing' | 'stable' | 'decreasing' = 'stable'
    
    if (techData.techStockTrend === 'bullish' && techData.marketConfidence > 0.7) {
      demandLevel = 'high'
      salaryTrend = 'increasing'
    } else if (techData.techStockTrend === 'bearish' || techData.marketConfidence < 0.4) {
      demandLevel = 'low'
      salaryTrend = 'decreasing'
    }

    // 2025年のホットスキル（市場データに基づく）
    const hotSkills = this.generateHotSkills(techData, economicData)
    
    // 市場調整係数の計算
    const marketMultiplier = this.calculateMarketMultiplier(techData, economicData, gdpData)

    return {
      demandLevel,
      salaryTrend,
      hotSkills,
      marketMultiplier
    }
  }

  /**
   * トレンド分析
   */
  private analyzeTrend(prices: number[]): 'bullish' | 'bearish' | 'neutral' {
    if (prices.length < 3) return 'neutral'
    
    const recent = prices.slice(0, 3)
    const older = prices.slice(-3)
    
    const recentAvg = recent.reduce((a, b) => a + b) / recent.length
    const olderAvg = older.reduce((a, b) => a + b) / older.length
    
    const change = (recentAvg - olderAvg) / olderAvg
    
    if (change > 0.02) return 'bullish'
    if (change < -0.02) return 'bearish'
    return 'neutral'
  }

  /**
   * 市場信頼度を計算
   */
  private calculateMarketConfidence(data: Array<{date: string, close: number}>): number {
    if (data.length < 2) return 0.5
    
    const volatility = this.calculateVolatility(data.map(d => d.close))
    const trend = this.calculateTrendStrength(data.map(d => d.close))
    
    // 低ボラティリティ + 強いトレンド = 高信頼度
    return Math.max(0, Math.min(1, (1 - volatility) * trend))
  }

  /**
   * 成長率を計算
   */
  private calculateGrowthRate(data: Array<{date: string, close: number}>): number {
    if (data.length < 2) return 0
    
    const firstPrice = data[data.length - 1].close
    const lastPrice = data[0].close
    
    return ((lastPrice - firstPrice) / firstPrice) * 100
  }

  /**
   * ボラティリティ計算
   */
  private calculateVolatility(prices: number[]): number {
    if (prices.length < 2) return 0
    
    const returns = []
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i-1]) / prices[i-1])
    }
    
    const mean = returns.reduce((a, b) => a + b) / returns.length
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length
    
    return Math.sqrt(variance)
  }

  /**
   * トレンド強度計算
   */
  private calculateTrendStrength(prices: number[]): number {
    if (prices.length < 3) return 0.5
    
    // 単純移動平均との偏差で強度を計算
    const sma = prices.reduce((a, b) => a + b) / prices.length
    const deviations = prices.map(price => Math.abs(price - sma) / sma)
    const avgDeviation = deviations.reduce((a, b) => a + b) / deviations.length
    
    return Math.max(0, Math.min(1, 1 - avgDeviation))
  }

  /**
   * ホットスキルを生成
   */
  private generateHotSkills(techData: AlphaVantageMarketData, economicData: any): string[] {
    const baseHotSkills = ['React', 'TypeScript', 'AWS', 'Kubernetes', 'Python']
    
    // 市場状況に応じてスキルを調整
    if (techData.techStockTrend === 'bullish') {
      return [...baseHotSkills, 'AI/ML', 'Blockchain', 'Microservices', 'GraphQL']
    } else if (techData.techStockTrend === 'bearish') {
      return [...baseHotSkills, 'Cost Optimization', 'Legacy Modernization', 'Security']
    }
    
    return baseHotSkills
  }

  /**
   * 市場調整係数を計算
   */
  private calculateMarketMultiplier(techData: AlphaVantageMarketData, economicData: any, gdpData: any): number {
    let multiplier = 1.0
    
    // テック株トレンドの影響
    if (techData.techStockTrend === 'bullish') {
      multiplier += 0.08
    } else if (techData.techStockTrend === 'bearish') {
      multiplier -= 0.05
    }
    
    // 市場信頼度の影響
    multiplier += (techData.marketConfidence - 0.5) * 0.1
    
    // GDP成長率の影響
    if (gdpData?.growth > 2.5) {
      multiplier += 0.03
    } else if (gdpData?.growth < 1.0) {
      multiplier -= 0.03
    }
    
    return Math.max(0.85, Math.min(1.25, multiplier))
  }

  /**
   * スキル需要スコアを計算
   */
  private calculateSkillDemandScore(userSkills: string[], hotSkills: string[]): number {
    if (userSkills.length === 0) return 0
    
    const matchingSkills = userSkills.filter(skill => 
      hotSkills.some(hot => hot.toLowerCase().includes(skill.toLowerCase()))
    )
    
    return matchingSkills.length / userSkills.length
  }

  /**
   * 経済データをパース
   */
  private parseEconomicData(data: any) {
    try {
      if (data.data) {
        const latest = data.data[0]
        return {
          value: parseFloat(latest.value),
          date: latest.date
        }
      }
    } catch (error) {
      console.error('Economic data parsing error:', error)
    }
    return null
  }

  /**
   * GDPデータをパース
   */
  private parseGDPData(data: any) {
    try {
      if (data.data && data.data.length >= 2) {
        const latest = parseFloat(data.data[0].value)
        const previous = parseFloat(data.data[1].value)
        const growth = ((latest - previous) / previous) * 100
        
        return {
          growth,
          trend: growth > 0 ? 'positive' : 'negative'
        }
      }
    } catch (error) {
      console.error('GDP data parsing error:', error)
    }
    return { growth: 2.1, trend: 'stable' }
  }

  /**
   * デフォルト市場データ
   */
  private getDefaultMarketData(): AlphaVantageMarketData {
    return {
      techStockTrend: 'neutral',
      marketConfidence: 0.6,
      techSectorGrowth: 3.5,
      economicIndicators: {
        gdpGrowth: 2.1,
        inflationRate: 3.2,
        techJobGrowth: 5.8
      }
    }
  }

  /**
   * フォールバック市場インサイト
   */
  private getFallbackMarketInsight(): ITMarketInsight {
    return {
      demandLevel: 'medium',
      salaryTrend: 'stable',
      hotSkills: ['React', 'TypeScript', 'AWS', 'Python', 'Kubernetes'],
      marketMultiplier: 1.0
    }
  }

  /**
   * サービスが利用可能かチェック
   */
  isAvailable(): boolean {
    return this.isConfigured
  }

  /**
   * API使用状況を取得
   */
  async getApiStatus(): Promise<{available: boolean, remainingCalls?: number}> {
    if (!this.isConfigured) {
      return { available: false }
    }

    // Alpha Vantageは無料プランで1日500コール、1分5コール制限
    return { 
      available: true, 
      remainingCalls: 500 // 実際の残り回数は取得不可
    }
  }
}

export const alphaVantageService = new AlphaVantageService()
