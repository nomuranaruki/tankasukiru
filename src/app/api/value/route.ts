import { NextRequest, NextResponse } from 'next/server'
import { MarketValueAssessment, ApiResponse } from '@/types'
import { performAccurateMarketAssessment } from '@/lib/services/accurateAnalysisService'

/**
 * スキルシート査定APIエンドポイント
 * Why: ファイルアップロードと AI分析の統合処理
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<MarketValueAssessment>>> {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({
        success: false,
        message: 'ファイルが選択されていません',
        data: {} as MarketValueAssessment
      }, { status: 400 })
    }
    
    // Why: ファイルタイプとサイズの事前検証でセキュリティ向上
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({
        success: false,
        message: 'サポートされていないファイルタイプです',
        data: {} as MarketValueAssessment
      }, { status: 400 })
    }
    
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({
        success: false,
        message: 'ファイルサイズが大きすぎます（10MB以下）',
        data: {} as MarketValueAssessment
      }, { status: 400 })
    }
    
    // Why: ファイル内容の抽出と構造化
    const fileContent = await extractTextFromFile(file)
    
    // 統合分析サービスを使用した高精度査定
    const assessment = await performAccurateMarketAssessment(fileContent)
    
    return NextResponse.json({
      success: true,
      data: assessment
    })
    
  } catch (error) {
    console.error('Assessment error:', error)
    
    return NextResponse.json({
      success: false,
      message: '査定処理中にエラーが発生しました',
      data: {} as MarketValueAssessment
    }, { status: 500 })
  }
}

/**
 * ファイルからテキストを抽出する関数
 * Why: ファイル形式に応じた適切な処理の分岐
 */
async function extractTextFromFile(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer())
  
  try {
    switch (file.type) {
      case 'text/plain':
        return await file.text()
        
      case 'application/pdf':
        const pdfParse = await import('pdf-parse')
        const pdfData = await pdfParse.default(buffer)
        return pdfData.text
        
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        const mammoth = await import('mammoth')
        const docxResult = await mammoth.extractRawText({ buffer })
        return docxResult.value
        
      default:
        throw new Error(`サポートされていないファイル形式です: ${file.type}`)
    }
  } catch (error) {
    console.error('ファイル解析エラー:', error)
    throw new Error('ファイルの解析に失敗しました。ファイルが破損している可能性があります。')
  }
}


