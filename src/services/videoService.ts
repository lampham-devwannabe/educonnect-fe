import Hls from 'hls.js'
import axios from '@/services/axios'
import type {
  StreamingUrlResponse,
  UploadUrlResponse,
  VideoLessonRequest,
  VideoLessonResponse,
  VideoStatusResponse,
} from '@/models/videoLesson'
import type { PaginatedResponse } from '@/models/paging'

export const videoService = {
  async createVideoLesson(
    token: string,
    payload: VideoLessonRequest
  ): Promise<VideoLessonResponse> {
    const { data } = await axios.post('/video-lessons', payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return data.result
  },

  async getUploadUrl(
    videoLessonId: number,
    token: string
  ): Promise<UploadUrlResponse> {
    const { data } = await axios.post(
      `/video-lessons/${videoLessonId}/upload-url`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
    return data.result
  },

  async uploadToS3(
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', e => {
        if (e.lengthComputable && onProgress) {
          const percent = (e.loaded / e.total) * 100
          onProgress(percent)
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          resolve()
        } else {
          reject(new Error('Upload failed'))
        }
      })

      xhr.addEventListener('error', () => reject(new Error('Upload error')))

      xhr.open('PUT', uploadUrl)
      xhr.setRequestHeader('Content-Type', file.type || 'video/mp4')
      xhr.setRequestHeader('x-amz-acl', 'private')
      xhr.send(file)
    })
  },

  async waitUntilReady(
    videoLessonId: number,
    token: string,
    maxAttempts = 60,
    intervalMs = 10000
  ): Promise<VideoStatusResponse> {
    for (let i = 0; i < maxAttempts; i++) {
      const { data } = await axios.get(
        `/video-lessons/${videoLessonId}/status`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      const status = data.result

      if (status.status === 'READY') return status
      if (status.status === 'FAILED') {
        throw new Error(
          `Processing failed: ${status.errorMessage || 'Unknown error'}`
        )
      }

      await new Promise(r => setTimeout(r, intervalMs))
    }
    throw new Error('Processing timeout')
  },

  async getStreamingUrl(
    videoLessonId: number,
    token: string,
    enrollmentId?: number
  ): Promise<StreamingUrlResponse> {
    const params = enrollmentId ? { enrollmentId } : {}
    const { data } = await axios.get(`/video-lessons/${videoLessonId}/stream`, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    })
    return data.result
  },

  initializePlayer: (
    videoElement: HTMLVideoElement,
    manifestUrl: string
  ): Hls | null => {
    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        xhrSetup: xhr => {
          xhr.withCredentials = true
        },
      })

      hls.loadSource(manifestUrl)
      hls.attachMedia(videoElement)

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log('HLS manifest parsed, ready to play')
      })

      hls.on(Hls.Events.ERROR, (_event, data) => {
        console.error('HLS error:', data)
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.error('Network error, trying to recover...')
              hls.startLoad()
              break
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.error('Media error, trying to recover...')
              hls.recoverMediaError()
              break
            default:
              console.error('Fatal error, cannot recover')
              hls.destroy()
              break
          }
        }
      })

      return hls
    } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
      videoElement.src = manifestUrl
      // Don't autoplay - let user click play button
      return null
    } else {
      console.error('HLS not supported in this browser')
      return null
    }
  },

  async getVideoLessonsByLessonId(
    lessonId: number,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'uploadedAt',
    direction: 'asc' | 'desc' = 'desc'
  ): Promise<PaginatedResponse<VideoLessonResponse>> {
    try {
      const queryParams = new URLSearchParams()
      queryParams.append('page', page.toString())
      queryParams.append('size', size.toString())
      queryParams.append('sortBy', sortBy)
      queryParams.append('direction', direction)

      const { data } = await axios.get(
        `/video-lessons/lessons/${lessonId}?${queryParams.toString()}`
      )
      if (data.code === 1000 && data.result) {
        return data.result
      } else {
        throw new Error('Failed to fetch video lessons')
      }
    } catch (error) {
      console.error('Error fetching video lessons by lesson ID:', error)
      throw error
    }
  },
}
