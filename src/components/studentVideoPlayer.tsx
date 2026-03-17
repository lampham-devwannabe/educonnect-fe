import { useEffect, useRef, useState } from 'react'
import { videoService } from '@/services/videoService'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'
import type { VideoLessonResponse } from '@/models/videoLesson'
import { useTranslation } from 'react-i18next'

interface StudentVideoPlayerProps {
  video: VideoLessonResponse
  token: string
  enrollmentId?: number
  onVideoEnd?: () => void
  className?: string
}

const StudentVideoPlayer = ({
  enrollmentId,
  video,
  token,
  onVideoEnd,
  className = '',
}: StudentVideoPlayerProps) => {
  const [hasStarted, setHasStarted] = useState(false)

  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const loadVideo = async () => {
      if (!videoRef.current || video.status !== 'READY') {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setError('')

        // Get streaming URL
        const streamingData = await videoService.getStreamingUrl(
          video.videoLessonId,
          token,
          enrollmentId
        )

        // Initialize HLS player
        if (hlsRef.current) {
          hlsRef.current.destroy()
        }

        hlsRef.current = videoService.initializePlayer(
          videoRef.current,
          streamingData.manifestUrl
        )

        setIsLoading(false)
      } catch (err) {
        console.error('Error loading video:', err)
        setError(err instanceof Error ? err.message : 'Failed to load video')
        setIsLoading(false)
      }
    }

    loadVideo()

    // Cleanup
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [video.videoLessonId, token, video.status, enrollmentId])

  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement) return

    const handlePlay = () => {
      if (!hasStarted) {
        setHasStarted(true)
        // Update to IN_PROGRESS is handled in classDetails
      }
    }

    const handleEnded = () => {
      onVideoEnd?.()
    }

    videoElement.addEventListener('play', handlePlay)
    videoElement.addEventListener('ended', handleEnded)

    return () => {
      videoElement.removeEventListener('play', handlePlay)
      videoElement.removeEventListener('ended', handleEnded)
    }
  }, [hasStarted, onVideoEnd])

  if (video.status === 'PROCESSING') {
    return (
      <div className="rounded-lg bg-muted p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          {t('videoPlayer.processing')}
        </p>
        {video.processingProgress && (
          <p className="text-xs text-muted-foreground mt-2">
            {video.processingProgress}%
          </p>
        )}
      </div>
    )
  }

  if (video.status === 'FAILED') {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {t('videoPlayer.failed')}
          {video.processingErrorMessage && `: ${video.processingErrorMessage}`}
        </AlertDescription>
      </Alert>
    )
  }

  if (video.status === 'UPLOADING') {
    return (
      <div className="rounded-lg bg-muted p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          {t('videoPlayer.uploading')}
        </p>
      </div>
    )
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-lg overflow-hidden bg-black relative max-w-4xl mx-auto">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
        <video
          ref={videoRef}
          controls
          className="w-full aspect-video"
          playsInline
        >
          {t('videoPlayer.browserNotSupported')}
        </video>
      </div>
    </div>
  )
}

export default StudentVideoPlayer
