import { UploadStatus } from '@/types'

interface LoadingSpinnerProps {
  status: UploadStatus
}

/**
 * ローディングスピナーコンポーネント
 * Why: アップロード・分析状態の視覚的フィードバック
 */
export function LoadingSpinner({ status }: LoadingSpinnerProps) {
  const getMessage = () => {
    switch (status) {
      case 'uploading':
        return 'ファイルをアップロード中...'
      case 'analyzing':
        return '市場価値を計算しています...'
      default:
        return '処理中...'
    }
  }

  return (
    <div className="mt-8 text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#007bff] mx-auto" />
      <p className="mt-4 text-lg text-gray-400">
        {getMessage()}
      </p>
      
      {status === 'analyzing' && (
        <div className="mt-6 max-w-md mx-auto">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>進捗</span>
            <span>分析中...</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div className="bg-[#007bff] h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      )}
    </div>
  )
}
