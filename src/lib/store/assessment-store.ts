import { create } from 'zustand'
import { MarketValueAssessment, UploadStatus } from '@/types'

interface AssessmentState {
  uploadStatus: UploadStatus
  assessment: MarketValueAssessment | null
  error: string | null
  
  // Actions
  setUploadStatus: (status: UploadStatus) => void
  setAssessment: (assessment: MarketValueAssessment) => void
  setError: (error: string | null) => void
  reset: () => void
}

/**
 * スキル査定の状態管理ストア
 * Why: Zustandを使用して軽量かつ型安全な状態管理を実現
 */
export const useAssessmentStore = create<AssessmentState>((set) => ({
  uploadStatus: 'idle',
  assessment: null,
  error: null,

  setUploadStatus: (status) => set({ uploadStatus: status }),
  setAssessment: (assessment) => set({ assessment, uploadStatus: 'completed' }),
  setError: (error) => set({ error, uploadStatus: 'error' }),
  reset: () => set({ uploadStatus: 'idle', assessment: null, error: null }),
}))
