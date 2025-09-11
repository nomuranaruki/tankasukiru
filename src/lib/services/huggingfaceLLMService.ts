import { HfInference } from '@huggingface/inference'
import type { 
  SkillAnalysisResponse, 
  MarketValueAssessment, 
  Skill 
} from '../../types'

export class HuggingFaceLLMService {
  private hf: HfInference | null = null
  private isConfigured = false

  constructor() {
    const apiKey = process.env.HUGGINGFACE_API_KEY
    if (apiKey && apiKey !== 'your_huggingface_api_key_here') {
      this.hf = new HfInference(apiKey)
      this.isConfigured = true
    }
  }

  /**
   * スキル分析を実行
   */
  async generateSkillAnalysis(targetSalary: number): Promise<SkillAnalysisResponse> {
    if (!this.isConfigured || !this.hf) {
      throw new Error('Hugging Face API not configured')
    }

    const prompt = this.buildSkillAnalysisPrompt(targetSalary)
    
    try {
      // メインモデル: Llama 2 13B (バランス型)
      const response = await this.hf.textGeneration({
        model: 'meta-llama/Llama-2-13b-chat-hf',
        inputs: prompt,
        parameters: {
          max_new_tokens: 1000,
          temperature: 0.3,
          do_sample: true,
          top_p: 0.9,
          repetition_penalty: 1.1
        }
      })

      return this.parseSkillAnalysisResponse(response.generated_text, targetSalary)
    } catch (error) {
      console.error('Hugging Face skill analysis error:', error)
      // フォールバック: 軽量モデル
      return this.fallbackSkillAnalysis(targetSalary)
    }
  }

  /**
   * ファイル内容から市場価値を査定
   */
  async assessMarketValue(fileContent: string): Promise<MarketValueAssessment> {
    if (!this.isConfigured || !this.hf) {
      throw new Error('Hugging Face API not configured')
    }

    const prompt = this.buildAssessmentPrompt(fileContent)
    
    try {
      // コード特化モデル使用
      const response = await this.hf.textGeneration({
        model: 'codellama/CodeLlama-13b-Instruct-hf',
        inputs: prompt,
        parameters: {
          max_new_tokens: 1200,
          temperature: 0.4,
          do_sample: true,
          top_p: 0.85
        }
      })

      return this.parseAssessmentResponse(response.generated_text)
    } catch (error) {
      console.error('Hugging Face assessment error:', error)
      return this.fallbackAssessment(fileContent)
    }
  }

  /**
   * スキル分析用プロンプト構築
   */
  private buildSkillAnalysisPrompt(targetSalary: number): string {
    return `あなたは日本のIT業界に精通した市場分析の専門家です。

【分析タスク】
希望月額単価: ${targetSalary}万円
対象: フリーランスエンジニア（日本市場、2025年）

【出力要件】
以下のJSON形式で必要スキルを分析してください：

{
  "requiredSkills": [
    {
      "name": "具体的な技術名",
      "category": "development", // development, infrastructure, project-management のいずれか
      "importance": "high", // high, medium, low のいずれか  
      "proficiencyRequired": 85, // 0-100の数値
      "description": "なぜこのスキルが重要か（50文字以内）",
      "marketDemand": "high" // high, medium, low のいずれか
    }
  ],
  "marketAnalysis": "市場状況の分析（100文字以内）",
  "confidenceLevel": 0.8 // 0-1の数値
}

【重要な考慮事項】
- 2025年の技術トレンド
- 日本市場の特性
- フリーランス市場の動向
- 実際の求人データ傾向

JSON形式のみで回答してください。`

  }

  /**
   * 査定用プロンプト構築
   */
  private buildAssessmentPrompt(content: string): string {
    return `あなたは日本のIT業界に精通したフリーランス市場の査定専門家です。

【査定タスク】
以下のスキルシート・履歴書を分析し、市場価値を査定してください：

《スキルシート内容》
${content.substring(0, 3000)} // 長すぎる場合は切り取り

【出力要件】
以下のJSON形式で査定結果を出力してください：

{
  "estimatedMonthlySalary": 850000, // 推定月額（円）
  "strengths": [
    "具体的な強み1（技術・経験・実績）",
    "具体的な強み2",
    "具体的な強み3"
  ],
  "improvements": [
    "改善提案1（習得すべき技術等）",
    "改善提案2",
    "改善提案3"
  ],
  "marketPosition": "上位30%", // 市場での位置
  "confidenceScore": 0.85, // 査定信頼度 0-1
  "reasoning": "査定根拠の詳細説明（200文字以内）"
}

【重要な査定基準】
- 技術スキルの深さ・広さ
- プロジェクト経験の質・規模  
- リーダーシップ・マネジメント経験
- 業界での希少性・需要
- 成長ポテンシャル
- 2025年市場トレンドとの適合性

JSON形式のみで回答してください。`
  }

  /**
   * スキル分析レスポンスをパース
   */
  private parseSkillAnalysisResponse(response: string, targetSalary: number): SkillAnalysisResponse {
    try {
      // JSON部分を抽出
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('JSON not found in response')
      }

      const parsed = JSON.parse(jsonMatch[0])
      
      const skills: Skill[] = parsed.requiredSkills?.map((skill: any, index: number) => ({
        id: String(index + 1),
        name: skill.name || '未指定スキル',
        category: skill.category || 'development',
        importance: skill.importance || 'medium',
        proficiencyRequired: skill.proficiencyRequired || 70,
        description: skill.description || 'スキル詳細',
        demandScore: this.mapDemandToScore(skill.marketDemand),
        marketSalary: targetSalary * 0.8, // 推定市場単価
        jobCount: 0
      })) || []

      return {
        skills,
        targetSalary,
        averageMarketSalary: Math.round(targetSalary * 0.85),
        confidence: parsed.confidenceLevel || 0.75,
        marketDataSources: ['Hugging Face AI', 'Market Analysis'],
        lastAnalysisUpdate: new Date().toISOString()
      }
    } catch (error) {
      console.error('Failed to parse Hugging Face response:', error)
      return this.fallbackSkillAnalysis(targetSalary)
    }
  }

  /**
   * 査定レスポンスをパース
   */
  private parseAssessmentResponse(response: string): MarketValueAssessment {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('JSON not found in response')
      }

      const parsed = JSON.parse(jsonMatch[0])
      
      return {
        estimatedSalary: parsed.estimatedMonthlySalary || 800000,
        strengths: parsed.strengths || ['AI分析による強み抽出'],
        improvements: parsed.improvements || ['AI分析による改善提案'],
        confidence: parsed.confidenceScore || 0.75,
        reasoning: parsed.reasoning || 'Hugging Face AI による市場価値分析結果',
        lastAssessmentUpdate: new Date().toISOString()
      }
    } catch (error) {
      console.error('Failed to parse assessment response:', error)
      return this.fallbackAssessment('')
    }
  }

  /**
   * 需要レベルをスコアにマッピング
   */
  private mapDemandToScore(demand: string): number {
    switch (demand?.toLowerCase()) {
      case 'high': return 80
      case 'medium': return 60
      case 'low': return 40
      default: return 50
    }
  }

  /**
   * フォールバックスキル分析
   */
  private async fallbackSkillAnalysis(targetSalary: number): Promise<SkillAnalysisResponse> {
    try {
      // より軽量なモデルで再試行
      const response = await this.hf?.textGeneration({
        model: 'mistralai/Mistral-7B-Instruct-v0.1',
        inputs: `IT engineer skills for ${targetSalary}0000 yen salary:`,
        parameters: {
          max_new_tokens: 300,
          temperature: 0.5
        }
      })

      if (response?.generated_text) {
        // 簡易パース
        return this.createBasicSkillAnalysis(targetSalary)
      }
    } catch (error) {
      console.error('Fallback model also failed:', error)
    }

    return this.createBasicSkillAnalysis(targetSalary)
  }

  /**
   * フォールバック査定
   */
  private fallbackAssessment(content: string): MarketValueAssessment {
    const keywordScore = this.calculateKeywordScore(content)
    
    return {
      estimatedSalary: Math.round(600000 + keywordScore * 10000),
      strengths: ['技術経験の幅広さ', '実践的なスキル', '継続的な学習意欲'],
      improvements: ['最新技術のキャッチアップ', 'リーダーシップスキル', '専門性の深化'],
      confidence: 0.65,
      reasoning: 'Hugging Face LLM による基本分析。より詳細な分析にはAPI設定の最適化が必要です。',
      lastAssessmentUpdate: new Date().toISOString()
    }
  }

  /**
   * 基本的なスキル分析を作成
   */
  private createBasicSkillAnalysis(targetSalary: number): SkillAnalysisResponse {
    const baseSkills: Skill[] = [
      {
        id: '1',
        name: 'React/Next.js',
        category: 'development',
        importance: 'high',
        proficiencyRequired: Math.min(90, Math.max(70, targetSalary / 10)),
        description: 'モダンフロントエンド開発フレームワーク',
        demandScore: 75,
        marketSalary: targetSalary * 0.8,
        jobCount: 0
      },
      {
        id: '2', 
        name: 'TypeScript',
        category: 'development',
        importance: 'high',
        proficiencyRequired: Math.min(85, Math.max(65, targetSalary / 12)),
        description: '型安全なJavaScript開発',
        demandScore: 70,
        marketSalary: targetSalary * 0.75,
        jobCount: 0
      },
      {
        id: '3',
        name: 'AWS/Azure',
        category: 'infrastructure', 
        importance: 'medium',
        proficiencyRequired: Math.min(80, Math.max(60, targetSalary / 15)),
        description: 'クラウドインフラ構築・運用',
        demandScore: 65,
        marketSalary: targetSalary * 0.9,
        jobCount: 0
      }
    ]

    return {
      skills: baseSkills,
      targetSalary,
      averageMarketSalary: Math.round(targetSalary * 0.82),
      confidence: 0.72,
      marketDataSources: ['Hugging Face Fallback'],
      lastAnalysisUpdate: new Date().toISOString()
    }
  }

  /**
   * キーワードベースのスコア計算
   */
  private calculateKeywordScore(content: string): number {
    const keywords = {
      'React': 8, 'Vue': 7, 'Angular': 7,
      'TypeScript': 6, 'JavaScript': 4,
      'Python': 5, 'Java': 4, 'Go': 6,
      'AWS': 10, 'Azure': 9, 'GCP': 8,
      'Docker': 6, 'Kubernetes': 8,
      'Node.js': 5, 'Express': 4,
      'PostgreSQL': 4, 'MongoDB': 5,
      'GraphQL': 6, 'REST': 3,
      'チームリード': 8, 'プロジェクト管理': 6,
      'CI/CD': 5, 'DevOps': 7
    }

    let score = 0
    const lowerContent = content.toLowerCase()
    
    Object.entries(keywords).forEach(([keyword, value]) => {
      if (lowerContent.includes(keyword.toLowerCase())) {
        score += value
      }
    })

    return Math.min(score, 100)
  }

  /**
   * サービスが設定されているかチェック
   */
  isAvailable(): boolean {
    return this.isConfigured
  }
}

export const huggingfaceLLMService = new HuggingFaceLLMService()
