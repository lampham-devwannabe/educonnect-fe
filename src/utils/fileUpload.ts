import axios from '@/services/axios'

export interface UploadProgressCallback {
  (progress: number): void
}

export interface UploadOptions {
  fileId: string
  accessType: 'PUBLIC' | 'PRIVATE'
  contentDisposition?: 'inline' | 'attachment'
  onProgress?: UploadProgressCallback
}

/**
 * Get presigned upload URL from the backend
 */
export const getUploadUrl = async (
  fileId: string,
  accessType: 'PUBLIC' | 'PRIVATE'
): Promise<{ url: string; fileId: string }> => {
  const uploadUrlResponse = await axios.post('/files/get-upload-url', null, {
    params: {
      'file-id': fileId,
      'access-type': accessType,
    },
  })

  if (uploadUrlResponse.data.code !== 1000) {
    throw new Error('Failed to get upload URL')
  }

  return {
    url: uploadUrlResponse.data.result.url,
    fileId: uploadUrlResponse.data.result.fileId || fileId,
  }
}

/**
 * Upload file to S3 using presigned URL with progress tracking
 */
export const uploadFileToS3 = async (
  file: File,
  presignedUrl: string,
  accessType: 'PUBLIC' | 'PRIVATE',
  contentDisposition: 'inline' | 'attachment' = 'inline',
  onProgress?: UploadProgressCallback
): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener('progress', e => {
      if (e.lengthComputable) {
        const progress = Math.round((e.loaded / e.total) * 40) + 30
        onProgress?.(progress)
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        onProgress?.(70)
        resolve()
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`))
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('Failed to upload file to S3'))
    })

    xhr.open('PUT', presignedUrl, true)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.setRequestHeader(
      'x-amz-acl',
      accessType === 'PUBLIC' ? 'public-read' : 'private'
    )

    if (contentDisposition) {
      xhr.setRequestHeader('Content-Disposition', contentDisposition)
    }

    xhr.send(file)
  })
}

/**
 * Complete file upload process: get URL, upload to S3, and track progress
 */
export const uploadFile = async (
  file: File,
  options: UploadOptions
): Promise<{ fileId: string; url: string }> => {
  try {
    options.onProgress?.(10)

    // Get presigned upload URL
    const { url: presignedUrl, fileId } = await getUploadUrl(
      options.fileId,
      options.accessType
    )
    options.onProgress?.(30)

    // Upload to S3
    await uploadFileToS3(
      file,
      presignedUrl,
      options.accessType,
      options.contentDisposition,
      options.onProgress
    )

    options.onProgress?.(70)

    return {
      fileId,
      url: presignedUrl.split('?')[0],
    }
  } catch (error) {
    options.onProgress?.(0)
    throw error
  }
}
