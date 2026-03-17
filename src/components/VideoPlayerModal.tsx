import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Loader2, AlertCircle } from 'lucide-react'
import { videoService } from '@/services/videoService'
import { getCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'
import type Hls from 'hls.js'

interface VideoPlayerModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  videoLessonId: number
  videoTitle: string
}

export function VideoPlayerModal({
  open,
  onOpenChange,
  videoLessonId,
  videoTitle,
}: VideoPlayerModalProps) {
  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [videoStatus, setVideoStatus] = useState<string>('UNKNOWN')

  useEffect(() => {
    if (!open) {
      // Cleanup when modal closes
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
      if (videoRef.current) {
        videoRef.current.src = ''
      }
      setLoading(true)
      setError(null)
      return
    }

    loadVideo()

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [open, videoLessonId])

  const loadVideo = async () => {
    setLoading(true)
    setError(null)

    const token =
      getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (!token) {
      setError(t('admin.videoList.noAuthToken'))
      setLoading(false)
      return
    }

    try {
      // First check video status
      const statusResponse = await fetch(
        `${import.meta.env.VITE_API_URL || 'https://api.educonnect.dev/api'}/video-lessons/${videoLessonId}/status`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!statusResponse.ok) {
        throw new Error('Failed to check video status')
      }

      const statusData = await statusResponse.json()
      const status = statusData.result?.status || 'UNKNOWN'
      setVideoStatus(status)

      if (status !== 'READY') {
        setError(
          `${t('admin.videoList.videoNotReady')}: ${status}. Please wait for processing to complete.`
        )
        setLoading(false)
        return
      }

      // Get streaming URL
      const streamingData = await videoService.getStreamingUrl(
        videoLessonId,
        token
      )

      // Wait a bit to ensure video element is fully mounted in DOM
      await new Promise(resolve => setTimeout(resolve, 100))

      console.log('Video ref current:', videoRef.current)
      if (!videoRef.current) {
        console.error('Video element still not found after delay')
        setError(
          'Video player not initialized. Please try closing and reopening the modal.'
        )
        setLoading(false)
        return
      }

      // Set CloudFront cookies
      if (streamingData.cookies) {
        document.cookie = `CloudFront-Policy=${streamingData.cookies.policy}; path=/; secure; SameSite=None`
        document.cookie = `CloudFront-Signature=${streamingData.cookies.signature}; path=/; secure; SameSite=None`
        document.cookie = `CloudFront-Key-Pair-Id=${streamingData.cookies.keyPairId}; path=/; secure; SameSite=None`
      }

      console.log(
        'Initializing HLS player with URL:',
        streamingData.manifestUrl
      )

      // Initialize HLS player
      const hls = videoService.initializePlayer(
        videoRef.current,
        streamingData.manifestUrl
      )
      hlsRef.current = hls

      setLoading(false)
    } catch (err) {
      console.error('Failed to load video:', err)
      setError(
        err instanceof Error
          ? err.message
          : t('admin.videoList.failedToLoadVideo')
      )
      setLoading(false)
    }
  }

  const renderStatus = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'READY':
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            Ready
          </Badge>
        )
      case 'PROCESSING':
        return (
          <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Processing
          </Badge>
        )
      case 'UPLOADING':
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            Uploading
          </Badge>
        )
      case 'FAILED':
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
            Failed
          </Badge>
        )
      default:
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
            {status}
          </Badge>
        )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{videoTitle}</DialogTitle>
          <div className="mt-2">{renderStatus(videoStatus)}</div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Always render video element but hide when loading/error */}
          <div
            className={`relative bg-black rounded-lg overflow-hidden ${loading || error ? 'hidden' : ''}`}
          >
            <video
              ref={videoRef}
              controls
              className="w-full aspect-video"
              style={{ maxHeight: '70vh' }}
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-lg">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
              <p className="text-sm text-gray-600">Loading video...</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="flex flex-col items-center justify-center py-20 bg-red-50 rounded-lg">
              <AlertCircle className="h-12 w-12 text-red-600 mb-4" />
              <p className="text-sm text-red-600 text-center max-w-md">
                {error}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
