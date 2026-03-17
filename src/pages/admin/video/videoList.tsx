import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/AuthProvider'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { videoService } from '@/services/videoService'
import GlobalPagination from '@/components/GlobalPagination'
import type {
  StreamingUrlResponse,
  VideoLessonResponse,
} from '@/models/videoLesson'
import { fetchSyllabusList } from '@/services/api/syllabusApi'
import { getModulesBySyllabusIdPaginated } from '@/services/api/moduleApi'
import { getLessonsByModulePaginated } from '@/services/api/lessonApi'
import type { Syllabus } from '@/models/syllabus'
import type { PaginatedResponse } from '@/models/paging'
import {
  ChevronRight,
  Home,
  BookOpen,
  FolderOpen,
  FileText,
  Video,
  Play,
  Loader2,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ModuleDetail } from '@/models/module'
import type { LessonDetail } from '@/models/lesson'
import { useTranslation } from 'react-i18next'

type NavigationStep = 'syllabus' | 'module' | 'lesson' | 'video'

interface BreadcrumbItem {
  label: string
  step: NavigationStep
  id?: number
}

const VideoList = () => {
  const { token } = useAuth()
  const { t } = useTranslation()

  // Navigation state
  const [currentStep, setCurrentStep] = useState<NavigationStep>('syllabus')
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
  ])

  // Selected items
  const [selectedSyllabus, setSelectedSyllabus] = useState<Syllabus | null>(
    null
  )
  const [selectedModule, setSelectedModule] = useState<ModuleDetail | null>(
    null
  )
  const [selectedLesson, setSelectedLesson] = useState<LessonDetail | null>(
    null
  )
  const [selectedVideo, setSelectedVideo] =
    useState<VideoLessonResponse | null>(null)

  // Data lists
  const [syllabuses, setSyllabuses] =
    useState<PaginatedResponse<Syllabus> | null>(null)
  const [modules, setModules] =
    useState<PaginatedResponse<ModuleDetail> | null>(null)
  const [lessons, setLessons] =
    useState<PaginatedResponse<LessonDetail> | null>(null)
  const [videos, setVideos] =
    useState<PaginatedResponse<VideoLessonResponse> | null>(null)

  // Pagination
  const [syllabusPage, setSyllabusPage] = useState(0)
  const [modulePage, setModulePage] = useState(0)
  const [lessonPage, setLessonPage] = useState(0)
  const [videoPage, setVideoPage] = useState(0)
  const pageSize = 10

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [streamingData, setStreamingData] =
    useState<StreamingUrlResponse | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)

  // Load data based on current step
  useEffect(() => {
    loadCurrentStepData()
  }, [currentStep, syllabusPage, modulePage, lessonPage, videoPage])

  const loadCurrentStepData = async () => {
    if (!token) {
      setError(t('admin.videoList.noAuthToken'))
      return
    }

    try {
      setLoading(true)
      setError('')

      switch (currentStep) {
        case 'syllabus':
          await loadSyllabuses()
          break
        case 'module':
          if (selectedSyllabus) {
            await loadModules(selectedSyllabus.syllabusId)
          }
          break
        case 'lesson':
          if (selectedModule) {
            await loadLessons(selectedModule.moduleId)
          }
          break
        case 'video':
          if (selectedLesson) {
            await loadVideos(selectedLesson.lessonId)
          }
          break
      }
    } catch (err) {
      console.error('Error loading data:', err)
      setError(
        err instanceof Error ? err.message : t('admin.videoList.failedToLoad')
      )
    } finally {
      setLoading(false)
    }
  }

  const loadSyllabuses = async () => {
    const data = await fetchSyllabusList(
      syllabusPage,
      pageSize,
      'syllabusId',
      'asc'
    )
    if (data) {
      setSyllabuses(data)
    }
  }

  const loadModules = async (syllabusId: number) => {
    const data = await getModulesBySyllabusIdPaginated(
      syllabusId,
      modulePage,
      pageSize,
      'orderNumber',
      'asc'
    )
    setModules(data)
  }

  const loadLessons = async (moduleId: number) => {
    const data = await getLessonsByModulePaginated(
      moduleId,
      lessonPage,
      pageSize,
      'orderNumber',
      'asc'
    )
    setLessons(data)
  }

  const loadVideos = async (lessonId: number) => {
    const data = await videoService.getVideoLessonsByLessonId(
      lessonId,
      videoPage,
      pageSize,
      'uploadedAt',
      'desc'
    )
    setVideos(data)
  }

  // Navigation handlers
  const handleSelectSyllabus = async (syllabus: Syllabus) => {
    setSelectedSyllabus(syllabus)
    setCurrentStep('module')
    setModulePage(0)
    setBreadcrumbs([
      { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
      { label: syllabus.name, step: 'module', id: syllabus.syllabusId },
    ])
  }

  const handleSelectModule = (module: ModuleDetail) => {
    setSelectedModule(module)
    setCurrentStep('lesson')
    setLessonPage(0)
    setBreadcrumbs([
      { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
      {
        label: selectedSyllabus?.name || 'Syllabus',
        step: 'module',
        id: selectedSyllabus?.syllabusId,
      },
      { label: module.title, step: 'lesson', id: module.moduleId },
    ])
  }

  const handleSelectLesson = (lesson: LessonDetail) => {
    setSelectedLesson(lesson)
    setCurrentStep('video')
    setVideoPage(0)
    setBreadcrumbs([
      { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
      {
        label: selectedSyllabus?.name || 'Syllabus',
        step: 'module',
        id: selectedSyllabus?.syllabusId,
      },
      {
        label: selectedModule?.title || 'Module',
        step: 'lesson',
        id: selectedModule?.moduleId,
      },
      { label: lesson.title, step: 'video', id: lesson.lessonId },
    ])
  }

  const handleBreadcrumbClick = (step: NavigationStep) => {
    setCurrentStep(step)
    setStreamingData(null)
    setSelectedVideo(null)

    // Reset breadcrumbs based on step
    const stepIndex = breadcrumbs.findIndex(b => b.step === step)
    if (stepIndex !== -1) {
      setBreadcrumbs(breadcrumbs.slice(0, stepIndex + 1))
    }

    // Reset pagination for future steps
    if (step === 'syllabus') {
      setSelectedSyllabus(null)
      setSelectedModule(null)
      setSelectedLesson(null)
      setModulePage(0)
      setLessonPage(0)
      setVideoPage(0)
    } else if (step === 'module') {
      setSelectedModule(null)
      setSelectedLesson(null)
      setLessonPage(0)
      setVideoPage(0)
    } else if (step === 'lesson') {
      setSelectedLesson(null)
      setVideoPage(0)
    }
  }

  const handlePlayVideo = async (video: VideoLessonResponse) => {
    if (!token) return

    try {
      setSelectedVideo(video)
      setError('')

      if (video.status === 'READY') {
        const streamingResponse = await videoService.getStreamingUrl(
          video.videoLessonId,
          token
        )
        setStreamingData(streamingResponse)
      } else {
        setError(`${t('admin.videoList.videoNotReady')}: ${video.status}`)
      }
    } catch (err) {
      console.error('Error loading video:', err)
      setError(
        err instanceof Error
          ? err.message
          : t('admin.videoList.failedToLoadVideo')
      )
    }
  }

  // Initialize HLS player
  useEffect(() => {
    if (videoRef.current && streamingData) {
      const hls = videoService.initializePlayer(
        videoRef.current,
        streamingData.manifestUrl
      )

      return () => {
        if (hls) {
          hls.destroy()
        }
      }
    }
  }, [streamingData])

  const getStatusBadge = (statusStr: string) => {
    const variants: Record<
      string,
      'default' | 'secondary' | 'destructive' | 'outline'
    > = {
      UPLOADING: 'secondary',
      PROCESSING: 'default',
      READY: 'outline',
      FAILED: 'destructive',
    }
    return <Badge variant={variants[statusStr] || 'default'}>{statusStr}</Badge>
  }

  if (loading && !syllabuses && !modules && !lessons && !videos) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        <span>{t('admin.videoList.loading')}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 flex-wrap">
            <Home className="h-4 w-4" />
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="h-4 w-4" />}
                <Button
                  variant={
                    index === breadcrumbs.length - 1 ? 'default' : 'ghost'
                  }
                  size="sm"
                  onClick={() => handleBreadcrumbClick(crumb.step)}
                >
                  {crumb.label}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Syllabus List */}
      {currentStep === 'syllabus' && syllabuses && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-orange-600" />
              <CardTitle>{t('admin.videoList.selectSyllabus')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.videoList.name')}</TableHead>
                  <TableHead>{t('admin.videoList.level')}</TableHead>
                  <TableHead>{t('admin.videoList.target')}</TableHead>
                  <TableHead>{t('admin.videoList.status')}</TableHead>
                  <TableHead>{t('admin.videoList.action')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syllabuses.content.map(syllabus => (
                  <TableRow key={syllabus.syllabusId}>
                    <TableCell className="font-medium">
                      {syllabus.name}
                    </TableCell>
                    <TableCell>{syllabus.level}</TableCell>
                    <TableCell>{syllabus.target}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{syllabus.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => handleSelectSyllabus(syllabus)}
                      >
                        {t('admin.videoList.select')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          {syllabuses.totalPages > 1 && (
            <GlobalPagination
              currentPage={syllabusPage + 1}
              totalPages={syllabuses.totalPages}
              pageSize={pageSize}
              totalItems={syllabuses.totalElements}
              currentPageDataLength={syllabuses.content.length}
              onPageChange={page => setSyllabusPage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Module List */}
      {currentStep === 'module' && modules && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-orange-600" />
              <CardTitle>{t('admin.videoList.selectModule')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.videoList.order')}</TableHead>
                      <TableHead>{t('admin.videoList.title')}</TableHead>
                      <TableHead>{t('admin.videoList.status')}</TableHead>
                      <TableHead>{t('admin.videoList.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {modules.content.map(module => (
                      <TableRow key={module.moduleId}>
                        <TableCell>{module.orderNumber}</TableCell>
                        <TableCell className="font-medium">
                          {module.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{module.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handleSelectModule(module)}
                          >
                            {t('admin.videoList.select')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
          {modules.totalPages > 1 && (
            <GlobalPagination
              currentPage={modulePage + 1}
              totalPages={modules.totalPages}
              pageSize={pageSize}
              totalItems={modules.totalElements}
              currentPageDataLength={modules.content.length}
              onPageChange={page => setModulePage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Lesson List */}
      {currentStep === 'lesson' && lessons && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-600" />
              <CardTitle>{t('admin.videoList.selectLesson')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.videoList.order')}</TableHead>
                      <TableHead>{t('admin.videoList.title')}</TableHead>
                      <TableHead>{t('admin.videoList.duration')}</TableHead>
                      <TableHead>{t('admin.videoList.status')}</TableHead>
                      <TableHead>{t('admin.videoList.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lessons.content.map(lesson => (
                      <TableRow key={lesson.lessonId}>
                        <TableCell>{lesson.orderNumber}</TableCell>
                        <TableCell className="font-medium">
                          {lesson.title}
                        </TableCell>
                        <TableCell>{lesson.durationMinutes}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{lesson.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handleSelectLesson(lesson)}
                          >
                            {t('admin.videoList.select')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
          {lessons.totalPages > 1 && (
            <GlobalPagination
              currentPage={lessonPage + 1}
              totalPages={lessons.totalPages}
              pageSize={pageSize}
              totalItems={lessons.totalElements}
              currentPageDataLength={lessons.content.length}
              onPageChange={page => setLessonPage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Video List */}
      {currentStep === 'video' && videos && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-orange-600" />
              <CardTitle>{t('admin.videoList.videoLessons')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : videos.content.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {t('admin.videoList.noVideosFound')}
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.videoList.id')}</TableHead>
                      <TableHead>{t('admin.videoList.title')}</TableHead>
                      <TableHead>{t('admin.videoList.status')}</TableHead>
                      <TableHead>{t('admin.videoList.progress')}</TableHead>
                      <TableHead>{t('admin.videoList.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {videos.content.map(video => (
                      <TableRow key={video.videoLessonId}>
                        <TableCell>{video.videoLessonId}</TableCell>
                        <TableCell className="font-medium">
                          {video.title}
                        </TableCell>
                        <TableCell>{getStatusBadge(video.status)}</TableCell>
                        <TableCell>
                          {video.processingProgress
                            ? `${video.processingProgress}%`
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handlePlayVideo(video)}
                            disabled={video.status !== 'READY'}
                          >
                            <Play className="h-4 w-4 mr-1" />
                            {t('admin.videoList.play')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
          {videos.totalPages > 1 && (
            <GlobalPagination
              currentPage={videoPage + 1}
              totalPages={videos.totalPages}
              pageSize={pageSize}
              totalItems={videos.totalElements}
              currentPageDataLength={videos.content.length}
              onPageChange={page => setVideoPage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Video Player */}
      {selectedVideo && streamingData && (
        <Card>
          <CardHeader>
            <CardTitle>
              {t('admin.videoList.nowPlaying')}: {selectedVideo.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <video
              ref={videoRef}
              controls
              className="w-full max-w-4xl rounded-lg mx-auto"
              style={{ maxHeight: '600px' }}
            />
            {selectedVideo.description && (
              <p className="mt-4 text-sm text-gray-600">
                {selectedVideo.description}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default VideoList
