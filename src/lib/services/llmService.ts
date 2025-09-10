/**
 * LLM APIとの連携サービス
 * Why: 最新の知識と高度な分析能力を活用
 */

import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { SkillAnalysisResponse, MarketValueAssessment } from '@/types'

interface LLMAnalysisConfig {
  provider: 'openai' | 'anthropic'
  model: string
  temperature: number
}

const DEFAULT_CONFIG: LLMAnalysisConfig = {
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
  temperature: 0.3
}

// OpenAI初期化
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null

// Anthropic初期化
const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
}) : null

const LLM_PROMPTS = {
  SKILL_ANALYSIS: `あなたは日本のIT業界の市場動向に詳しいキャリアアドバイザーです。
以下の希望単価に基づいて、現在の市場で求められるスキルセットを分析してください。

希望単価: {targetSalary}万円/月

以下の観点で分析してください：
1. この単価レンジで求められる技術スキル（development/infrastructure/project-managementで分類）
2. 各スキルの重要度（high/medium/low）
3. 必要な習熟度（1-100%）
4. 市場での需要動向
5. 現在の平均単価との比較

必ず以下のJSON形式で返してください（コードブロックは不要）：
{
  "skills": [
    {
      "id": "unique_id",
      "name": "スキル名",
      "category": "development|infrastructure|project-management",
      "importance": "high|medium|low",
      "proficiencyRequired": 数値(1-100),
      "description": "詳細説明"
    }
  ],
  "targetSalary": 数値,
  "averageMarketSalary": 数値,
  "confidence": 数値(0.0-1.0)
}`,

  VALUE_ASSESSMENT: `あなたは日本のIT業界のキャリアアドバイザーです。
以下のスキルシート内容から、現在の市場価値を査定してください。

スキルシート内容:
{skillSheetContent}

2025年9月現在の最新市場動向を考慮して以下を分析し、必ずJSON形式で返してください（コードブロックは不要）：

{
  "estimatedSalary": 数値(推定月額単価),
  "strengths": ["強み1", "強み2", "強み3"],
  "improvements": ["改善提案1", "改善提案2", "改善提案3"],
  "confidence": 数値(0.0-1.0),
  "reasoning": "査定の詳細な根拠説明"
}`
}

/**
 * 単価からスキル分析を実行
 */
export async function analyzeSkillsFromSalaryWithLLM(targetSalary: number): Promise<SkillAnalysisResponse> {
  const config = DEFAULT_CONFIG
  
  try {
    const prompt = LLM_PROMPTS.SKILL_ANALYSIS.replace('{targetSalary}', targetSalary.toString())
    
    let response: string
    
    if (config.provider === 'openai' && openai) {
      const completion = await openai.chat.completions.create({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: 'あなたは日本のIT業界に精通したキャリアアドバイザーです。正確な市場データに基づいて分析してください。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: config.temperature,
        max_tokens: 2000
      })
      
      response = completion.choices[0]?.message?.content || ''
    } else if (config.provider === 'anthropic' && anthropic) {
      const completion = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 2000,
        temperature: config.temperature,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
      
      response = completion.content[0]?.type === 'text' ? completion.content[0].text : ''
    } else {
      throw new Error('LLM API keys not configured')
    }
    
    // JSONレスポンスをパース
    const cleanResponse = response.replace(/```json|```/g, '').trim()
    const analysisData = JSON.parse(cleanResponse)
    
    return {
      skills: analysisData.skills || [],
      targetSalary: analysisData.targetSalary || targetSalary,
      averageMarketSalary: analysisData.averageMarketSalary || Math.floor(targetSalary * 0.85),
      confidence: analysisData.confidence || 0.8
    }
    
  } catch (error) {
    console.error('LLM analysis error:', error)
    
    // フォールバック: 基本的な分析を返す
    return getFallbackSkillAnalysis(targetSalary)
  }
}

/**
 * スキルシートから市場価値を査定
 */
export async function assessMarketValueWithLLM(skillSheetContent: string): Promise<MarketValueAssessment> {
  const config = DEFAULT_CONFIG
  
  try {
    const prompt = LLM_PROMPTS.VALUE_ASSESSMENT.replace('{skillSheetContent}', skillSheetContent)
    
    let response: string
    
    if (config.provider === 'openai' && openai) {
      const completion = await openai.chat.completions.create({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: '2025年9月現在の日本のIT業界の最新市場動向を考慮して、正確で建設的な査定を行ってください。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: config.temperature,
        max_tokens: 2000
      })
      
      response = completion.choices[0]?.message?.content || ''
    } else if (config.provider === 'anthropic' && anthropic) {
      const completion = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 2000,
        temperature: config.temperature,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
      
      response = completion.content[0]?.type === 'text' ? completion.content[0].text : ''
    } else {
      throw new Error('LLM API keys not configured')
    }
    
    // JSONレスポンスをパース
    const cleanResponse = response.replace(/```json|```/g, '').trim()
    const assessmentData = JSON.parse(cleanResponse)
    
    return {
      estimatedSalary: assessmentData.estimatedSalary || 600000,
      strengths: assessmentData.strengths || ['基本的な開発スキルを保有'],
      improvements: assessmentData.improvements || ['継続的な学習により市場価値向上が期待できます'],
      confidence: assessmentData.confidence || 0.8,
      reasoning: assessmentData.reasoning || '提供された情報に基づく総合的な査定結果'
    }
    
  } catch (error) {
    console.error('LLM assessment error:', error)
    
    // フォールバック: 基本的な査定を返す
    return getFallbackAssessment(skillSheetContent)
  }
}

/**
 * フォールバック用のスキル分析
 */
function getFallbackSkillAnalysis(targetSalary: number): SkillAnalysisResponse {
  const baseSkills = [
    {
      id: '1',
      name: 'TypeScript',
      category: 'development' as const,
      importance: 'high' as const,
      proficiencyRequired: Math.min(95, 60 + Math.floor(targetSalary / 10)),
      description: '型安全なフロントエンド・バックエンド開発'
    },
    {
      id: '2',
      name: 'React/Next.js',
      category: 'development' as const,
      importance: 'high' as const,
      proficiencyRequired: Math.min(90, 55 + Math.floor(targetSalary / 12)),
      description: 'モダンなフロントエンド開発フレームワーク'
    },
    {
      id: '3',
      name: 'AWS/Azure',
      category: 'infrastructure' as const,
      importance: 'high' as const,
      proficiencyRequired: Math.min(85, 50 + Math.floor(targetSalary / 15)),
      description: 'クラウドインフラの設計・構築・運用'
    },
    {
      id: '4',
      name: 'チームリーダーシップ',
      category: 'project-management' as const,
      importance: 'medium' as const,
      proficiencyRequired: Math.min(80, 40 + Math.floor(targetSalary / 20)),
      description: 'プロジェクト管理とチーム運営スキル'
    }
  ]
  
  return {
    skills: baseSkills,
    targetSalary,
    averageMarketSalary: Math.floor(targetSalary * 0.88),
    confidence: 0.7
  }
}

/**
 * フォールバック用の査定
 */
function getFallbackAssessment(content: string): MarketValueAssessment {
  const keywords = content.toLowerCase()
  let estimatedSalary = 650000
  
  // キーワードベースの簡易査定
  if (keywords.includes('typescript') || keywords.includes('javascript')) estimatedSalary += 80000
  if (keywords.includes('react') || keywords.includes('next.js')) estimatedSalary += 100000
  if (keywords.includes('aws') || keywords.includes('azure')) estimatedSalary += 150000
  if (keywords.includes('python') || keywords.includes('go')) estimatedSalary += 120000
  if (keywords.includes('lead') || keywords.includes('manager')) estimatedSalary += 100000
  
  return {
    estimatedSalary: Math.min(1200000, estimatedSalary),
    strengths: [
      '現代的な技術スタックの経験',
      '継続的な学習意欲',
      '実践的な開発経験'
    ],
    improvements: [
      'より高度な技術領域への挑戦',
      'リーダーシップスキルの向上',
      '業務ドメインの専門知識習得'
    ],
    confidence: 0.75,
    reasoning: 'スキルセット分析に基づく推定査定です。より詳細な分析にはLLM APIキーの設定が必要です。'
  }
}
