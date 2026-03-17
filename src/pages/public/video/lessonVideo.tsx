import { useParams } from 'react-router-dom'
import VideoPlayer from './videoPlayer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const LessonVideo = () => {
  const { videoId } = useParams<{ videoId: string }>()

  if (!videoId) {
    return <div className="text-center p-8">Video not found</div>
  }

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <Card>
        <CardHeader>
          <CardTitle>Video Lesson</CardTitle>
        </CardHeader>
        <CardContent>
          <VideoPlayer videoLessonId={parseInt(videoId)} />
        </CardContent>
      </Card>
    </div>
  )
}

export default LessonVideo
