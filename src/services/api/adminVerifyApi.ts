import axios from '@/services/axios'
import { type User } from '@/models/user'
import type { apiResponse } from '@/models/apiResponse'
import type { PaginatedResponse } from '@/models/paging'
import type { TutorDocument, TutorProfileData } from '@/models/tutorProfile'

// Reuse existing interfaces from models if available

export interface DocumentComment {
  commentId: number
  processId: number
  documentId?: number
  commentType: 'GENERAL' | string
  comment: string
  isVisibleToTutor: boolean
  createdAt: string
  createdBy: string // Reuse User from models
}
interface TutorDetailProfile extends TutorProfileData {
  tutor: User // Reuse User from models
}
type StageType = 'DOCUMENT_REVIEW' | 'COMPLETED' | 'REJECTED' | 'REVISION'

interface VerificationProcess {
  processId: number
  profileId: number
  currentStage: StageType
  startedAt: string
  completedAt?: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  estimatedCompletionDate: string
}

export interface VerificationProcessDetail {
  processId: number
  profile: TutorDetailProfile
  currentStage: StageType
  startedAt: string
  completedAt?: string
  reviewer?: User // Reuse User
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  estimatedCompletionDate: string
  documents: TutorDocument[]
  comments: DocumentComment[]
}

interface GetPendingVerificationsParams {
  page?: number
  size?: number
  sort?: string
}

interface GetVerificationsByStageParams {
  stage: StageType
  page?: number
  size?: number
  sort?: string
}

export interface profileComments {
  commentId: number
  processId: number
  documentId: number
  commentType: 'GENERAL' | string
  comment: string
  isVisibleToTutor: boolean
  createdAt: string
  createdBy: string
}
// API Functions

export const getPendingVerifications = async (
  params: GetPendingVerificationsParams = {}
): Promise<PaginatedResponse<VerificationProcess> | null> => {
  try {
    const { page = 0, size = 10, sort = 'startedAt' } = params

    const response = await axios.get<
      apiResponse<PaginatedResponse<VerificationProcess>>
    >('/admin/verification/pending', {
      params: {
        page,
        size,
        sort,
      },
    })

    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error fetching pending verifications:', error)
    throw error
  }
}

export const getVerificationsByStage = async (
  params: GetVerificationsByStageParams
): Promise<PaginatedResponse<VerificationProcess> | null> => {
  try {
    const { stage, page = 0, size = 10, sort = 'startedAt' } = params

    const response = await axios.get<
      apiResponse<PaginatedResponse<VerificationProcess>>
    >(`/admin/verification/stage/${stage}`, {
      params: {
        page,
        size,
        sort,
      },
    })

    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error fetching verifications by stage:', error)
    throw error
  }
}

export const getVerificationProcessDetail = async (
  processId: number
): Promise<VerificationProcessDetail | null> => {
  try {
    const response = await axios.get<apiResponse<any>>(
      `/admin/verification/${processId}`
    )

    if (response.data.code === 1000 && response.data.result) {
      const data = response.data.result

      // Normalize documents: documentId -> id
      return {
        ...data,
        documents: data.documents.map((doc: any) => ({
          ...doc,
          id: doc.documentId,
        })) as TutorDocument[],
      }
    }
    return null
  } catch (error) {
    console.error('Error fetching verification process detail:', error)
    throw error
  }
}

export const reviewDocuments = async (
  documentId: number,
  status: 'APPROVED' | 'REJECTED',
  rejectionReason: string
): Promise<boolean> => {
  try {
    const payload = {
      status,
      rejectionReason,
    }
    const response = await axios.post(
      `/admin/verification/documents/${documentId}/review`,
      payload
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error reviewing documents:', error)
    throw error
  }
}

export const approveProfile = async (
  processId: number,
  comments: string
): Promise<boolean> => {
  try {
    const payload = {
      comments,
    }
    const response = await axios.post(
      `/admin/verification/${processId}/approve`,
      payload
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error approving profile:', error)
    throw error
  }
}

export const rejectProfile = async (
  processId: number,
  rejectionReason: string
): Promise<boolean> => {
  try {
    const payload = {
      rejectionReason,
    }
    const response = await axios.post(
      `/admin/verification/${processId}/reject`,
      payload
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error approving profile:', error)
    throw error
  }
}

export const commentProfile = async (
  processId: number,
  comment: string,
  commentType: 'GENERAL' | string,
  visibleToTutor: boolean,
  documentId: number | null
): Promise<boolean> => {
  try {
    const payload = {
      comment,
      commentType,
      visibleToTutor,
      documentId,
    }
    const response = await axios.post(
      `/admin/verification/${processId}/comments`,
      payload
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error adding comment to profile:', error)
    throw error
  }
}

export const getProfileCommnet = async (
  processId: number
): Promise<profileComments[]> => {
  try {
    const response = await axios.get(
      `/admin/verification/${processId}/comments`
    )
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else {
      throw new Error('Failed to fetch profile comments')
    }
  } catch (error) {
    console.error('Error fetching profile comments:', error)
    throw error
  }
}

export const requestRevision = async (
  processId: number,
  revisionNotes: string
): Promise<boolean | string> => {
  try {
    const payload = {
      revisionNotes,
    }
    const response = await axios.post(
      `/admin/verification/${processId}/request-revision`,
      payload
    )
    if (response.data.code === 1000) {
      return true
    }
    return response.data.message
  } catch (error) {
    console.error('Error requesting revision:', error)
    throw error
  }
}
