export interface VideoLessonRequest {
  lessonId?: number
  sessionId?: number
  title: string
  description?: string
  videoType?: 'THEORY' | 'PRACTICE' | 'DEMO' | 'REVIEW' | 'RECORDING'
  accessType?: 'PUBLIC' | 'ENROLLED_ONLY' | 'PAID_ONLY'
  isPreview?: boolean
}

export interface VideoLessonResponse {
  videoLessonId: number
  status: 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED'
  title: string
  description?: string
  processingProgress?: number
  processingErrorMessage?: string
  hlsMasterPlaylistS3Key?: string
}

export interface VideoLessonDetail {
  videoLessonId: number
  lessonId?: number
  sessionId?: number
  title: string
  description?: string
  videoType: 'THEORY' | 'PRACTICE' | 'DEMO' | 'REVIEW' | 'RECORDING'
  accessType: 'PUBLIC' | 'ENROLLED_ONLY' | 'PAID_ONLY'
  status: 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED'
  durationSeconds?: number
  orderNumber?: number
  isPreview: boolean
}

export interface UploadUrlResponse {
  uploadUrl: string
  expiresInSeconds: number
}

export interface StreamingUrlResponse {
  manifestUrl: string
  expiresInSeconds: number
  cookies: {
    policy: string
    signature: string
    keyPairId: string
  }
}

export interface VideoStatusResponse {
  videoLessonId: number
  status: string
  processingProgress?: number
  errorMessage?: string
  completedAt?: string
}
