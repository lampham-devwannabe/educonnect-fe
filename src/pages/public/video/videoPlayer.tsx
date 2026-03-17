import React, { useEffect, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { videoService } from '@/services/videoService'
import { useAuth } from '@/providers/AuthProvider'
import Hls from 'hls.js'

interface VideoPlayerProps {
  videoLessonId: number
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoLessonId }) => {
  const { token } = useAuth()
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadVideo = async () => {
      if (!token || !videoRef.current) return

      try {
        setLoading(true)

        const streamingData = await videoService.getStreamingUrl(
          videoLessonId,
          token
        )

        hlsRef.current = videoService.initializePlayer(
          videoRef.current,
          streamingData.manifestUrl
        )
        setLoading(false)
      } catch (err) {
        console.error('❌ Load video error:', err)
        setError(err instanceof Error ? err.message : 'Failed to load video')
        setLoading(false)
      }
    }

    loadVideo()

    // Cleanup on unmount
    return () => {
      if (hlsRef.current) {
        console.log('🧹 Cleaning up HLS instance')
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [videoLessonId, token])

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        <span className="ml-2">Loading video...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-red-600">
          {error}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <video
          ref={videoRef}
          controls
          className="w-full rounded-lg"
          style={{ maxHeight: '600px' }}
        />
      </CardContent>
    </Card>
  )
}

export default VideoPlayer
