import axios from '@/services/axios'
import { uploadFile, type UploadProgressCallback } from '@/utils/fileUpload'

export type { UploadProgressCallback }

export const uploadImage = async (
  file: File,
  onProgress?: UploadProgressCallback
): Promise<string> => {
  try {
    const fileId = `avatar-${file.name}`

    // Upload file to S3 using centralized utility
    const uploadResult = await uploadFile(file, {
      fileId,
      accessType: 'PUBLIC',
      contentDisposition: 'inline',
      onProgress,
    })

    const avatarResponse = await axios.post('/users/upload-avatar', null, {
      params: {
        'file-id': fileId,
      },
    })

    if (avatarResponse.data.code !== 1000) {
      throw new Error('Failed to update avatar')
    }

    onProgress?.(100)

    const newAvatarUrl = uploadResult.url

    onProgress?.(0)
    return newAvatarUrl
  } catch (error: any) {
    console.error('Avatar upload failed:', error)
    onProgress?.(0)
    throw error
  }
}

export const uploadCourseImage = async (
  courseId: number,
  file: File,
  onProgress?: UploadProgressCallback
): Promise<string> => {
  try {
    const fileId = `course-${courseId}-${Date.now()}-${file.name}`

    // Upload file to S3 using centralized utility
    const uploadResult = await uploadFile(file, {
      fileId,
      accessType: 'PUBLIC',
      contentDisposition: 'inline',
      onProgress,
    })

    // Associate the uploaded file with the course
    const coursePictureResponse = await axios.post(
      `/course/${courseId}/upload-picture`,
      null,
      {
        params: {
          'file-id': fileId,
        },
      }
    )

    if (coursePictureResponse.data.code !== 1000) {
      throw new Error('Failed to upload course picture')
    }

    onProgress?.(100)

    const pictureUrl = uploadResult.url

    onProgress?.(0)
    return pictureUrl
  } catch (error: any) {
    console.error('Course image upload failed:', error)
    onProgress?.(0)
    throw error
  }
}

export const downloadDocument = async (
  fileId: string,
  accessType: string
): Promise<string> => {
  try {
    const downloadUrlResponse = await axios.get('/files/get-download-url', {
      params: {
        'file-id': fileId,
        'access-type': accessType,
      },
    })
    if (downloadUrlResponse.data.code !== 1000) {
      throw new Error('Failed to get download URL')
    }
    const { url: downloadUrl } = downloadUrlResponse.data.result
    return downloadUrl
  } catch (error: any) {
    console.error('Document download failed:', error)
    throw error
  }
}
