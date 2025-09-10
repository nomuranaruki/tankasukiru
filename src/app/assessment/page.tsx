'use client'

import { FileUpload } from '@/components/features/FileUpload'
import { AssessmentResult } from '@/components/features/AssessmentResult'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAssessmentStore } from '@/lib/store/assessment-store'
import { Navigation } from '@/components/layout/Navigation'

/**
 * スキルシート査定ページ
 * Why: 状態管理とプレゼンテーションの明確な分離
 */
export default function AssessmentPage() {
  const { uploadStatus, assessment, error } = useAssessmentStore()
  
  return (
    <div className="flex flex-col min-h-screen bg-[#121212] text-white p-8">
      <Navigation />
      {/* ページタイトル */}
      <h2 className="text-3xl font-bold mb-8">
        あなたのスキルシートをアップロード
      </h2>
      
      {uploadStatus === 'idle' && <FileUpload />}
      
      {(uploadStatus === 'uploading' || uploadStatus === 'analyzing') && (
        <LoadingSpinner status={uploadStatus} />
      )}
      
      {uploadStatus === 'completed' && assessment && (
        <AssessmentResult assessment={assessment} />
      )}
      
      {uploadStatus === 'error' && error && (
        <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded">
          <div className="flex">
            <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <h4 className="font-bold">エラーが発生しました</h4>
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
