import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import {
  ArrowLeft,
  Clock,
  FileText,
  Play,
  Upload,
  MoreVertical,
  Edit,
  Trash2,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from '@/hooks/useToast'
import { getLessonById, deleteLesson } from '@/services/api/lessonApi'
import { videoService } from '@/services/videoService'
import type { VideoLessonResponse } from '@/models/videoLesson'
import type { PaginatedResponse } from '@/models/paging'
import type { LessonDetail } from '@/models/lesson'
import { UploadVideoModal } from '@/components/UploadVideoModal'
import { VideoPlayerModal } from '@/components/VideoPlayerModal'

export default function LessonDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [lesson, setLesson] = useState<LessonDetail | null>(null)
  const [videos, setVideos] = useState<VideoLessonResponse[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [videosLoading, setVideosLoading] = useState<boolean>(false)
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false)
  const [videoPlayerOpen, setVideoPlayerOpen] = useState<boolean>(false)
  const [selectedVideoId, setSelectedVideoId] = useState<number | null>(null)
  const [selectedVideoTitle, setSelectedVideoTitle] = useState<string>('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false)
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0,
  })

  useEffect(() => {
    loadLessonData()
  }, [id])

  const loadLessonData = async () => {
    if (!id) {
      return
    }

    try {
      setLoading(true)
      const lessonData = await getLessonById(Number(id))
      setLesson(lessonData)
      await loadVideos(Number(id))
    } catch (error) {
      console.error('Failed to load lesson data:', error)
      toast({
        variant: 'destructive',
        title: t('admin.common.error'),
        description: t('admin.syllabus.lessonDetail.toast.loadFailed'),
      })
      navigate(-1)
    } finally {
      setLoading(false)
    }
  }

  const loadVideos = async (lessonId: number, page: number = 0) => {
    try {
      setVideosLoading(true)
      const response: PaginatedResponse<VideoLessonResponse> =
        await videoService.getVideoLessonsByLessonId(
          lessonId,
          page,
          pagination.size
        )
      setVideos(response.content)
      setPagination({
        page: response.number,
        size: response.size,
        totalPages: response.totalPages,
        totalElements: response.totalElements,
      })
    } catch (error) {
      console.error('Failed to load videos:', error)
      toast({
        variant: 'destructive',
        title: t('admin.common.error'),
        description: t('admin.syllabus.lessonDetail.toast.loadVideosFailed'),
      })
    } finally {
      setVideosLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (id) {
      loadVideos(Number(id), newPage)
    }
  }

  const renderStatus = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'PUBLISHED':
      case 'READY':
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            Active
          </Badge>
        )
      case 'INACTIVE':
      case 'ARCHIVED':
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
            Inactive
          </Badge>
        )
      case 'DRAFT':
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            Draft
          </Badge>
        )
      case 'UPLOADING':
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            Uploading
          </Badge>
        )
      case 'PROCESSING':
        return (
          <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Processing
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

  const handleVideoClick = (videoId: number, videoTitle: string) => {
    setSelectedVideoId(videoId)
    setSelectedVideoTitle(videoTitle)
    setVideoPlayerOpen(true)
  }

  const handleUploadVideo = () => {
    setUploadModalOpen(true)
  }

  const handleUploadSuccess = () => {
    // Reload videos after successful upload
    if (id) {
      loadVideos(Number(id), pagination.page)
    }
  }

  const handleEditLesson = () => {
    if (id) {
      navigate(`/dashboard/lesson/edit/${id}`)
    }
  }

  const handleDeleteLesson = async () => {
    if (!id) return

    try {
      await deleteLesson(Number(id))
      toast({
        title: t('admin.common.success'),
        description: t('admin.syllabus.lessonDetail.toast.deleteSuccess'),
      })
      navigate(-1)
    } catch (error) {
      console.error('Failed to delete lesson:', error)
      toast({
        variant: 'destructive',
        title: t('admin.common.error'),
        description: t('admin.syllabus.lessonDetail.toast.deleteFailed'),
      })
    } finally {
      setDeleteDialogOpen(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-medium">Không tìm thấy bài học</h3>
        <Button className="mt-4" onClick={() => navigate(-1)}>
          Quay lại
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4 -ml-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('admin.common.back')}
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {t('admin.syllabus.lessonDetail.title')}
        </h1>
        <p className="text-gray-500">
          {t('admin.syllabus.lessonDetail.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Column - Lesson Info */}
        <div className="space-y-6">
          {/* Lesson Information Card */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                    {t('admin.syllabus.lessonDetail.lessonTitle')}
                  </h3>
                  <p className="text-lg font-semibold text-gray-900">
                    {lesson.title}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                    {t('admin.syllabus.lessonDetail.description')}
                  </h3>
                  {lesson.description ? (
                    <div
                      dangerouslySetInnerHTML={{ __html: lesson.description }}
                      className="text-sm text-gray-700 prose prose-sm max-w-none"
                    />
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      {t('admin.syllabus.lessonDetail.noDescription')}
                    </p>
                  )}
                </div>

                {lesson.objectives && (
                  <>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        {t('admin.syllabus.lessonDetail.objectives')}
                      </h3>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {lesson.objectives}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Videos Card */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-semibold">
                    {t('admin.syllabus.lessonDetail.videoLessons')}
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-500 mt-1">
                    {t('admin.syllabus.lessonDetail.videoLessonsDesc')}
                  </CardDescription>
                </div>
                <Button onClick={handleUploadVideo} size="sm" className="gap-2">
                  <Upload className="h-4 w-4" />
                  {t('admin.syllabus.lessonDetail.uploadVideo')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-6 pb-6">
              {videosLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : videos.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-600 font-medium mb-1">
                    {t('admin.syllabus.lessonDetail.noVideos')}
                  </p>
                  <p className="text-sm text-gray-400 mb-4">
                    {t('admin.syllabus.lessonDetail.uploadFirstVideo')}
                  </p>
                  <Button
                    onClick={handleUploadVideo}
                    variant="outline"
                    size="sm"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {t('admin.syllabus.lessonDetail.uploadVideo')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {videos.map(video => (
                    <div
                      key={video.videoLessonId}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group"
                      onClick={() =>
                        handleVideoClick(video.videoLessonId, video.title)
                      }
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 bg-blue-50 rounded-full p-2.5">
                          <Play className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-gray-900 truncate mb-1">
                            {video.title}
                          </h4>
                          {renderStatus(video.status)}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={e => e.stopPropagation()}
                          >
                            <MoreVertical className="h-4 w-4 text-gray-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={e => {
                              e.stopPropagation()
                              handleVideoClick(video.videoLessonId, video.title)
                            }}
                          >
                            {t('admin.common.viewDetails')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              )}

              {videos.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    {t('admin.syllabus.lessonDetail.totalVideos', {
                      count: pagination.totalElements,
                    })}
                  </p>
                </div>
              )}
            </CardContent>
            {pagination.totalPages > 1 && (
              <CardFooter className="border-t bg-gray-50 px-6 py-3">
                <div className="flex items-center justify-center gap-2 w-full">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 0}
                  >
                    {t('admin.common.previous')}
                  </Button>
                  <span className="text-sm text-gray-600 px-3">
                    {t('admin.common.page')} {pagination.page + 1} {t('admin.common.of')}{' '}
                    {pagination.totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages - 1}
                  >
                    {t('admin.common.next')}
                  </Button>
                </div>
              </CardFooter>
            )}
          </Card>
        </div>

        {/* Right Column - Metadata & Actions */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold">
                {t('admin.syllabus.lessonDetail.metadata')}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {t('admin.syllabus.status')}
                  </span>
                  {renderStatus(lesson.status)}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {t('admin.syllabus.lessonDetail.duration')}
                  </span>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>
                      {lesson.durationMinutes} {t('admin.syllabus.detail.minutes')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {t('admin.syllabus.lessonDetail.orderNumber')}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {lesson.orderNumber}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {t('admin.syllabus.lessonDetail.moduleId')}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {lesson.moduleId}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {t('admin.syllabus.lessonDetail.lessonId')}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {lesson.lessonId}
                  </span>
                </div>
                <div className="space-y-3">
                  <Button
                    className="w-full gap-2 bg-blue-400 text-white hover:bg-blue-500"
                    onClick={handleEditLesson}
                  >
                    <Edit className="h-4 w-4" />
                    {t('admin.common.edit')} {t('admin.syllabus.detail.lesson')}
                  </Button>
                  <Button
                    className="w-full gap-2 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-red-200"
                    onClick={() => setDeleteDialogOpen(true)}
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4" />
                    {t('admin.common.delete')} {t('admin.syllabus.detail.lesson')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Upload Video Modal */}
      {lesson && (
        <UploadVideoModal
          open={uploadModalOpen}
          onOpenChange={setUploadModalOpen}
          lessonId={lesson.lessonId}
          onUploadSuccess={handleUploadSuccess}
        />
      )}

      {/* Video Player Modal */}
      {selectedVideoId && (
        <VideoPlayerModal
          open={videoPlayerOpen}
          onOpenChange={setVideoPlayerOpen}
          videoLessonId={selectedVideoId}
          videoTitle={selectedVideoTitle}
        />
      )}

      {/* Delete Lesson Confirmation Dialog */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('admin.syllabus.lessonDetail.deleteTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.syllabus.lessonDetail.deleteDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('admin.common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLesson}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('admin.common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
