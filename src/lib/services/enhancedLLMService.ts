/**
 * Enhanced LLM Service with Hugging Face Priority
 * Hugging Face Models > OpenAI > Anthropic > Fallback
 */

import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { huggingfaceLLMService } from './huggingfaceLLMService'
import { alphaVantageService } from './alphaVantageService'
import type { 
  SkillAnalysisResponse, 
  MarketValueAssessment, 
  Skill 
} from '../../types'

interface LLMProvider {
  name: string
  available: boolean
  priority: number
}

export class EnhancedLLMService {
  private openai: OpenAI | null = null
  private anthropic: Anthropic | null = null
  private providers: LLMProvider[] = []

  constructor() {
    this.initializeProviders()
  }

  /**
   * プロバイダーを初期化
   */
  private initializeProviders() {
    // Hugging Face (最優先)
    this.providers.push({
      name: 'huggingface',
      available: huggingfaceLLMService.isAvailable(),
      priority: 1
    })

    // OpenAI (2番目)
    const openaiKey = process.env.OPENAI_API_KEY
    if (openaiKey && openaiKey !== 'your_openai_api_key_here' && openaiKey.trim() !== '') {
      this.openai = new OpenAI({ apiKey: openaiKey })
      this.providers.push({
        name: 'openai',
        available: true,
        priority: 2
      })
    }

    // Anthropic (3番目)
    const anthropicKey = process.env.ANTHROPIC_API_KEY
    if (anthropicKey && anthropicKey !== 'your_anthropic_api_key_here' && anthropicKey.trim() !== '') {
      this.anthropic = new Anthropic({ apiKey: anthropicKey })
      this.providers.push({
        name: 'anthropic',
        available: true,
        priority: 3
      })
    }

    // フォールバック (最後)
    this.providers.push({
      name: 'fallback',
      available: true,
      priority: 99
    })

    // 優先順位でソート
    this.providers.sort((a, b) => a.priority - b.priority)
  }

  /**
   * スキル分析（プロバイダー自動選択）
   */
  async generateSkillAnalysis(targetSalary: number): Promise<SkillAnalysisResponse> {
    for (const provider of this.providers.filter(p => p.available)) {
      try {
        switch (provider.name) {
          case 'huggingface':
            console.log('🤗 Using Hugging Face for skill analysis')
            const hfResult = await huggingfaceLLMService.generateSkillAnalysis(targetSalary)
            return await this.enhanceWithMarketData(hfResult)

          case 'openai':
            console.log('🤖 Using OpenAI for skill analysis')
            const openaiResult = await this.analyzeWithOpenAI(targetSalary)
            return await this.enhanceWithMarketData(openaiResult)

          case 'anthropic':
            console.log('🧠 Using Anthropic for skill analysis')
            const anthropicResult = await this.analyzeWithAnthropic(targetSalary)
            return await this.enhanceWithMarketData(anthropicResult)

          case 'fallback':
            console.log('🔄 Using fallback analysis')
            return await this.enhanceWithMarketData(this.getFallbackSkillAnalysis(targetSalary))
        }
      } catch (error) {
        console.error(`${provider.name} analysis failed:`, error)
        continue // 次のプロバイダーを試行
      }
    }

    // すべて失敗した場合のフォールバック
    return this.getFallbackSkillAnalysis(targetSalary)
  }

  /**
   * 市場価値査定（プロバイダー自動選択）
   */
  async assessMarketValue(fileContent: string): Promise<MarketValueAssessment> {
    for (const provider of this.providers.filter(p => p.available)) {
      try {
        switch (provider.name) {
          case 'huggingface':
            console.log('🤗 Using Hugging Face for assessment')
            return await huggingfaceLLMService.assessMarketValue(fileContent)

          case 'openai':
            console.log('🤖 Using OpenAI for assessment')
            return await this.assessWithOpenAI(fileContent)

          case 'anthropic':
            console.log('🧠 Using Anthropic for assessment')
            return await this.assessWithAnthropic(fileContent)

          case 'fallback':
            console.log('🔄 Using fallback assessment')
            return this.getFallbackAssessment(fileContent)
        }
      } catch (error) {
        console.error(`${provider.name} assessment failed:`, error)
        continue
      }
    }

    return this.getFallbackAssessment(fileContent)
  }

  /**
   * OpenAI でスキル分析
   */
  private async analyzeWithOpenAI(targetSalary: number): Promise<SkillAnalysisResponse> {
    if (!this.openai) throw new Error('OpenAI not configured')

    const prompt = this.buildSkillAnalysisPrompt(targetSalary)
    
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'あなたは日本のIT業界に精通したキャリアアドバイザーです。2025年の最新市場動向に基づいて分析してください。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    })

    const response = completion.choices[0]?.message?.content || ''
    return this.parseSkillAnalysisResponse(response, targetSalary)
  }

  /**
   * Anthropic でスキル分析
   */
  private async analyzeWithAnthropic(targetSalary: number): Promise<SkillAnalysisResponse> {
    if (!this.anthropic) throw new Error('Anthropic not configured')

    const prompt = this.buildSkillAnalysisPrompt(targetSalary)
    
    const completion = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const response = completion.content[0]?.type === 'text' ? completion.content[0].text : ''
    return this.parseSkillAnalysisResponse(response, targetSalary)
  }

  /**
   * OpenAI で査定
   */
  private async assessWithOpenAI(fileContent: string): Promise<MarketValueAssessment> {
    if (!this.openai) throw new Error('OpenAI not configured')

    const prompt = this.buildAssessmentPrompt(fileContent)
    
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: '2025年の日本のIT業界の最新市場動向を考慮して、正確で建設的な査定を行ってください。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    })

    const response = completion.choices[0]?.message?.content || ''
    return this.parseAssessmentResponse(response)
  }

  /**
   * Anthropic で査定
   */
  private async assessWithAnthropic(fileContent: string): Promise<MarketValueAssessment> {
    if (!this.anthropic) throw new Error('Anthropic not configured')

    const prompt = this.buildAssessmentPrompt(fileContent)
    
    const completion = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const response = completion.content[0]?.type === 'text' ? completion.content[0].text : ''
    return this.parseAssessmentResponse(response)
  }

  /**
   * Alpha Vantage市場データで結果を強化
   */
  private async enhanceWithMarketData(result: SkillAnalysisResponse): Promise<SkillAnalysisResponse> {
    try {
      if (alphaVantageService.isAvailable()) {
        const marketInsights = await alphaVantageService.getITMarketInsights()
        const skillNames = result.skills.map(s => s.name)
        const marketMultiplier = await alphaVantageService.getSalaryMultiplier(skillNames)

        // 市場調整を適用
        const adjustedSalary = Math.round(result.averageMarketSalary * marketMultiplier)
        
        return {
          ...result,
          averageMarketSalary: adjustedSalary,
          confidence: Math.min(0.95, result.confidence + 0.1),
          marketDataSources: [...(result.marketDataSources || []), 'Alpha Vantage'],
          skills: result.skills.map(skill => ({
            ...skill,
            demandScore: this.adjustDemandScore(skill.demandScore, marketInsights.hotSkills, skill.name)
          }))
        }
      }
    } catch (error) {
      console.error('Market data enhancement failed:', error)
    }

    return result
  }

  /**
   * 需要スコアを市場データで調整
   */
  private adjustDemandScore(currentScore: number, hotSkills: string[], skillName: string): number {
    const isHotSkill = hotSkills.some(hot => 
      hot.toLowerCase().includes(skillName.toLowerCase()) ||
      skillName.toLowerCase().includes(hot.toLowerCase())
    )
    
    return isHotSkill ? Math.min(90, currentScore + 15) : currentScore
  }

  /**
   * スキル分析プロンプト構築
   */
  private buildSkillAnalysisPrompt(targetSalary: number): string {
    return `日本のIT業界の専門家として、以下の希望単価に必要なスキルを分析してください。

希望月額単価: ${targetSalary}万円
分析年月: 2025年1月

以下のJSON形式で回答してください：
{
  "skills": [
    {
      "id": "1",
      "name": "具体的技術名",
      "category": "development|infrastructure|project-management",
      "importance": "high|medium|low",
      "proficiencyRequired": 数値(1-100),
      "description": "なぜ重要か（50文字以内）"
    }
  ],
  "targetSalary": ${targetSalary},
  "averageMarketSalary": 推定市場平均,
  "confidence": 信頼度(0-1)
}`
  }

  /**
   * 査定プロンプト構築
   */
  private buildAssessmentPrompt(fileContent: string): string {
    return `以下のスキルシートから市場価値を査定してください（2025年1月基準）：

${fileContent.substring(0, 3000)}

以下のJSON形式で回答してください：
{
  "estimatedSalary": 推定月額,
  "strengths": ["強み1", "強み2", "強み3"],
  "improvements": ["改善点1", "改善点2", "改善点3"],
  "confidence": 信頼度(0-1),
  "reasoning": "査定根拠"
}`
  }

  /**
   * スキル分析レスポンスをパース
   */
  private parseSkillAnalysisResponse(response: string, targetSalary: number): SkillAnalysisResponse {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error('JSON not found')

      const parsed = JSON.parse(jsonMatch[0])
      
      const skills: Skill[] = parsed.skills?.map((skill: any, index: number) => ({
        id: skill.id || String(index + 1),
        name: skill.name || '未指定スキル',
        category: skill.category || 'development',
        importance: skill.importance || 'medium',
        proficiencyRequired: skill.proficiencyRequired || 70,
        description: skill.description || 'スキル説明',
        demandScore: 60,
        marketSalary: targetSalary * 0.8,
        jobCount: 0
      })) || []

      return {
        skills,
        targetSalary: parsed.targetSalary || targetSalary,
        averageMarketSalary: parsed.averageMarketSalary || Math.round(targetSalary * 0.85),
        confidence: parsed.confidence || 0.8,
        marketDataSources: ['LLM Analysis'],
        lastAnalysisUpdate: new Date().toISOString()
      }
    } catch (error) {
      console.error('Parse error:', error)
      return this.getFallbackSkillAnalysis(targetSalary)
    }
  }

  /**
   * 査定レスポンスをパース
   */
  private parseAssessmentResponse(response: string): MarketValueAssessment {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error('JSON not found')

      const parsed = JSON.parse(jsonMatch[0])
      
      return {
        estimatedSalary: parsed.estimatedSalary || 800000,
        strengths: parsed.strengths || ['AI分析による強み'],
        improvements: parsed.improvements || ['AI分析による改善提案'],
        confidence: parsed.confidence || 0.8,
        reasoning: parsed.reasoning || 'LLM による詳細分析結果',
        lastAssessmentUpdate: new Date().toISOString()
      }
    } catch (error) {
      console.error('Assessment parse error:', error)
      return this.getFallbackAssessment('')
    }
  }

  /**
   * フォールバックスキル分析
   */
  private getFallbackSkillAnalysis(targetSalary: number): SkillAnalysisResponse {
    const baseSkills: Skill[] = [
      {
        id: '1',
        name: 'React/Next.js',
        category: 'development',
        importance: 'high',
        proficiencyRequired: Math.min(90, 60 + targetSalary / 10),
        description: 'モダンフロントエンド開発',
        demandScore: 75,
        marketSalary: targetSalary * 0.8,
        jobCount: 0
      },
      {
        id: '2',
        name: 'TypeScript',
        category: 'development',
        importance: 'high',
        proficiencyRequired: Math.min(85, 55 + targetSalary / 12),
        description: '型安全な開発',
        demandScore: 70,
        marketSalary: targetSalary * 0.75,
        jobCount: 0
      },
      {
        id: '3',
        name: 'AWS/Azure',
        category: 'infrastructure',
        importance: 'medium',
        proficiencyRequired: Math.min(80, 50 + targetSalary / 15),
        description: 'クラウドインフラ',
        demandScore: 65,
        marketSalary: targetSalary * 0.9,
        jobCount: 0
      }
    ]

    return {
      skills: baseSkills,
      targetSalary,
      averageMarketSalary: Math.round(targetSalary * 0.85),
      confidence: 0.7,
      marketDataSources: ['Fallback Analysis'],
      lastAnalysisUpdate: new Date().toISOString()
    }
  }

  /**
   * フォールバック査定
   */
  private getFallbackAssessment(content: string): MarketValueAssessment {
    const keywordScore = this.calculateKeywordScore(content)
    
    return {
      estimatedSalary: Math.round(600000 + keywordScore * 8000),
      strengths: ['技術経験の幅広さ', '実践的開発スキル', '継続学習意欲'],
      improvements: ['最新技術習得', 'リーダーシップ向上', '専門性深化'],
      confidence: 0.7,
      reasoning: '基本分析による査定結果。より高精度な分析にはAPI設定が必要です。',
      lastAssessmentUpdate: new Date().toISOString()
    }
  }

  /**
   * キーワードスコア計算
   */
  private calculateKeywordScore(content: string): number {
    const keywords = {
      'react': 8, 'vue': 7, 'angular': 6,
      'typescript': 6, 'javascript': 4,
      'python': 5, 'go': 6, 'java': 4,
      'aws': 10, 'azure': 9, 'gcp': 8,
      'docker': 6, 'kubernetes': 8,
      'nodejs': 5, 'graphql': 6,
      'postgresql': 4, 'mongodb': 5,
      'lead': 8, 'manager': 6, 'architect': 9
    }

    let score = 0
    const lowerContent = content.toLowerCase()
    
    Object.entries(keywords).forEach(([keyword, value]) => {
      if (lowerContent.includes(keyword)) {
        score += value
      }
    })

    return Math.min(score, 100)
  }

  /**
   * 利用可能なプロバイダー一覧を取得
   */
  getAvailableProviders(): LLMProvider[] {
    return this.providers.filter(p => p.available)
  }

  /**
   * サービス状態を取得
   */
  getServiceStatus() {
    return {
      huggingface: huggingfaceLLMService.isAvailable(),
      openai: this.openai !== null,
      anthropic: this.anthropic !== null,
      alphaVantage: alphaVantageService.isAvailable(),
      primaryProvider: this.providers.find(p => p.available)?.name || 'fallback'
    }
  }
}

// シングルトンインスタンス
export const enhancedLLMService = new EnhancedLLMService()

// 後方互換性のためのエクスポート
export const analyzeSkillsFromSalaryWithLLM = (targetSalary: number) => 
  enhancedLLMService.generateSkillAnalysis(targetSalary)

export const assessMarketValueWithLLM = (fileContent: string) => 
  enhancedLLMService.assessMarketValue(fileContent)
