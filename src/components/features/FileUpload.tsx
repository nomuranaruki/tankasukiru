'use client'

import { useRef, useState } from 'react'
import { useAssessmentStore } from '@/lib/store/assessment-store'

/**
 * ファイルアップロードコンポーネント
 * Why: ドラッグ&ドロップ機能とファイル検証を統合
 */
export function FileUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const { setUploadStatus, setError } = useAssessmentStore()

  const handleFileSelect = async (file: File) => {
    // ファイルタイプ検証
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!allowedTypes.includes(file.type)) {
      setError('サポートされていないファイルタイプです。PDF、DOCX、またはTXTファイルを選択してください。')
      return
    }

    // ファイルサイズ検証 (10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setError('ファイルサイズが大きすぎます。10MB以下のファイルを選択してください。')
      return
    }

    // アップロード処理開始
    setUploadStatus('uploading')
    
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/value', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('アップロードに失敗しました')
      }

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.message || 'API エラーが発生しました')
      }

      setUploadStatus('analyzing')
      
      // 分析シミュレーション (実際のAI処理時間をシミュレート)
      setTimeout(() => {
        useAssessmentStore.getState().setAssessment(result.data)
      }, 2000)

    } catch (error) {
      setError(error instanceof Error ? error.message : '不明なエラーが発生しました')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div 
      className={`border-2 border-dashed rounded-lg p-16 text-center transition-colors cursor-pointer ${
        isDragOver 
          ? 'border-[#007bff] bg-[#007bff]/10' 
          : 'border-gray-700 hover:border-[#007bff]'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleFileInputChange}
        className="hidden"
      />
      
      <svg
        className="mx-auto h-12 w-12 text-gray-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 16a4 4 0 01-4-4v-1a4 4 0 018 0v1a4 4 0 01-4 4zM16 7a4 4 0 01-4-4h-1a4 4 0 014 4v1a4 4 0 014-4h-1z"
        />
      </svg>
      
      <p className="mt-4 text-sm text-gray-400">
        ファイルをドラッグ&ドロップするか、クリックしてアップロード
      </p>
      <p className="text-xs text-gray-500 mt-2">
        PDF, DOCX, TXTに対応しています（最大10MB）
      </p>
    </div>
  )
}
