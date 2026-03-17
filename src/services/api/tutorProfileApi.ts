import axios from '@/services/axios'
import { uploadFile, type UploadProgressCallback } from '@/utils/fileUpload'
import type {
  TopTutors,
  TutorDocument,
  TutorProfileComment,
  TutorProfileData,
  TutorProfileResponse,
  UpdateTutorProfileRequest,
} from '@/models/tutorProfile'

export type { UploadProgressCallback }

// Get tutor profile
export const getTutorProfile = async (): Promise<{
  tutorProfileData: TutorProfileData | null
  hasProfile: boolean
  comment: TutorProfileComment[]
} | null> => {
  try {
    const response = await axios.get('/tutor/profile')

    if (response.data.code === 1000 && response.data.result) {
      return {
        tutorProfileData: response.data.result.tutorProfile,
        hasProfile: true,
        comment: response.data.result.comment || [],
      }
    }

    // Trường hợp API trả về success nhưng code là 1016
    if (response.data.code === 1016) {
      return {
        tutorProfileData: null,
        hasProfile: false,
        comment: [],
      }
    }

    return null
  } catch (error: any) {
    // Xử lý trường hợp API trả về HTTP 400/404 với code 1016
    if (error.response?.data?.code === 1016) {
      return {
        tutorProfileData: null,
        hasProfile: false,
        comment: [],
      }
    }

    // Xử lý các trường hợp lỗi khác (401, 403, 500, network error, etc.)
    console.error('Error fetching tutor profile:', error)
    throw error
  }
}

// Create tutor profile
export const createTutorProfile = async (
  data: UpdateTutorProfileRequest
): Promise<TutorProfileData | null> => {
  try {
    const response = await axios.post<TutorProfileResponse>(
      '/tutor/profile',
      data
    )

    if (response.data.code === 1000) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error creating tutor profile:', error)
    throw error
  }
}

// Update tutor profile
export const updateTutorProfile = async (
  data: UpdateTutorProfileRequest
): Promise<TutorProfileData | null> => {
  try {
    const response = await axios.put<TutorProfileResponse>(
      '/tutor/profile',
      data
    )

    if (response.data.code === 1000) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error updating tutor profile:', error)
    throw error
  }
}

// Upload video with progress tracking
export const uploadTutorVideo = async (
  file: File,
  onProgress?: UploadProgressCallback
): Promise<string | null> => {
  try {
    const fileId = `video-${file.name}`

    // Upload file to S3 using centralized utility
    const { url } = await uploadFile(file, {
      fileId,
      accessType: 'PUBLIC',
      contentDisposition: 'inline',
      onProgress,
    })

    // Update video link in tutor profile
    const response = await axios.post('/tutor/profile/upload-video', null, {
      params: {
        'file-id': url,
      },
    })

    if (response.data.code !== 1000) {
      throw new Error('Failed to update video')
    }

    onProgress?.(100)
    onProgress?.(0)

    return response.data.result?.url || url
  } catch (error) {
    console.error('Error uploading video:', error)
    onProgress?.(0)
    throw error
  }
}

// Get submitted documents
export const getSubmittedDocuments = async (): Promise<TutorDocument[]> => {
  try {
    const response = await axios.get<{
      code: number
      message: string
      result: TutorDocument[]
    }>('/tutor/profile/submit-document')

    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    }
    return []
  } catch (error) {
    console.error('Error fetching documents:', error)
    throw error
  }
}

// Submit document with progress tracking
export const submitTutorDocument = async (
  file: File,
  documentType: 'CV' | 'CERTIFICATE' | 'OTHER',
  onProgress?: UploadProgressCallback
): Promise<TutorDocument | null> => {
  try {
    const fileId = `document-${documentType}-${file.name}`

    // Upload file to S3 using centralized utility
    const { fileId: newFileId } = await uploadFile(file, {
      fileId,
      accessType: 'PRIVATE',
      onProgress,
    })

    // Submit document to backend
    const response = await axios.post('/tutor/profile/submit-document', {
      fileId: newFileId,
      documentType: documentType,
    })

    if (response.data.code !== 1000) {
      throw new Error('Failed to submit document')
    }

    onProgress?.(100)
    onProgress?.(0)

    return response.data.result
  } catch (error) {
    console.error('Error submitting document:', error)
    onProgress?.(0)
    throw error
  }
}

// Update document with progress tracking
export const updateTutorDocument = async (
  documentId: number,
  file: File,
  documentType: 'CV' | 'CERTIFICATE' | 'OTHER',
  onProgress?: UploadProgressCallback
): Promise<TutorDocument | null> => {
  try {
    const fileId = `document-${documentType}-${Date.now()}-${file.name}`

    // Upload file to S3 using centralized utility
    const { fileId: newFileId } = await uploadFile(file, {
      fileId,
      accessType: 'PRIVATE',
      onProgress,
    })

    // Update document in backend
    const response = await axios.put(`/tutor/profile/update-document`, {
      documentId: documentId,
      fileId: newFileId,
      documentType: documentType,
    })

    if (response.data.code !== 1000) {
      throw new Error('Failed to update document')
    }

    onProgress?.(100)
    onProgress?.(0)

    return response.data.result
  } catch (error) {
    console.error('Error updating document:', error)
    onProgress?.(0)
    throw error
  }
}

// Submit profile for review
export const submitTutorProfileForReview = async (): Promise<boolean> => {
  try {
    const response = await axios.post<{ code: number; message: string }>(
      '/tutor/profile/submit'
    )
    return response.data.code === 1000
  } catch (error) {
    console.error('Error submitting profile for review:', error)
    throw error
  }
}

// Resubmit profile after rejection
export const resubmitTutorProfile = async (): Promise<boolean> => {
  try {
    const response = await axios.post<{ code: number; message: string }>(
      '/tutor/profile/resubmit'
    )
    return response.data.code === 1000
  } catch (error) {
    console.error('Error resubmitting profile:', error)
    throw error
  }
}

export const getTopTutors = async (limit: number = 5): Promise<TopTutors[]> => {
  try {
    const response = await axios.get(`/top/tutors?limit=${limit}`)
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result as TopTutors[]
    } else {
      return []
    }
  } catch (error) {
    console.error('Error fetching top tutors:', error)
    throw error
  }
}
