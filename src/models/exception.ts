export interface ExceptionData {
  id: number
  sessionId: string
  sessionDate: string
  sessionStartTime: string
  sessionEndTime: string
  sessionTopic?: string
  sessionNumber: number
  className: string
  reason: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
  isApproved: boolean
  rejectionReason?: string
  approvedByName?: string
  approvedAt?: string
  createdAt: string
  dayInWeek?: number
  dayslotInSession?: number
  canModify: boolean
}

export interface ApproveExceptionRequest {
  exceptionId: number
  approved: boolean
  rejectionReason?: string
}

export interface ExceptionRequest {
  sessionId: number
  reason: string
}

export interface ExceptionListResponse {
  exceptions: ExceptionData[]
  totalCount: number
  pendingCount: number
  approvedCount: number
  rejectedCount: number
}
