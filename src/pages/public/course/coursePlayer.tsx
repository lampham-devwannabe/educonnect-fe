import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Clock,
  TrendingUp,
  CheckCircle2,
  Loader2,
  Menu,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import StudentSidebar from '@/components/studentSidebar'
import StudentVideoPlayer from '@/components/studentVideoPlayer'
import { getCourseByID } from '@/services/api/courseApi'
import { getLessonById } from '@/services/api/lessonApi'
import { videoService } from '@/services/videoService'
import { progressService } from '@/services/progressService'
import { useAuth } from '@/providers/AuthProvider'
import type { CourseDetails } from '@/models/course'
import type { LessonDetail } from '@/models/lesson'
import type { VideoLessonResponse } from '@/models/videoLesson'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import LessonDiscussion from '@/components/lessonDiscussion'

const CoursePlayerView = () => {
  const { enrollmentId } = useParams<{ enrollmentId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  const { toast } = useToast()
  const { t } = useTranslation()

  const courseId = searchParams.get('courseId')
  const classId = searchParams.get('classId')
  const lessonIdParam = searchParams.get('lessonId')

  const [courseDetail, setCourseDetail] = useState<CourseDetails | null>(null)
  const [currentLesson, setCurrentLesson] = useState<LessonDetail | null>(null)
  const [videoLessons, setVideoLessons] = useState<VideoLessonResponse[]>([])
  const [isLoadingCourse, setIsLoadingCourse] = useState(true)
  const [isLoadingProgress, setIsLoadingProgress] = useState(true)
  const [isLoadingLesson, setIsLoadingLesson] = useState(false)
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(
    new Set()
  )
  const [courseProgress, setCourseProgress] = useState<{
    progressPercentage: number
    completedLessons: number
    totalLessons: number
  } | null>(null)
  const [completedVideos, setCompletedVideos] = useState<Set<number>>(new Set())
  const [isMarkingComplete, setIsMarkingComplete] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // Fetch course details and initial progress with progressive loading
  useEffect(() => {
    const fetchCourseData = async () => {
      if (!courseId || !enrollmentId || !token) return

      const enrollmentIdNum = Number(enrollmentId)

      try {
        // Start both loading states
        setIsLoadingCourse(true)
        setIsLoadingProgress(true)

        // Fetch course detail and progress in parallel, but handle them independently
        const coursePromise = getCourseByID(courseId)
        const progressPromise =
          progressService.getCourseProgress(enrollmentIdNum)

        // Handle course detail as soon as it's available
        coursePromise
          .then(course => {
            if (course) {
              setCourseDetail(course)
            }
            setIsLoadingCourse(false)
          })
          .catch(error => {
            console.error('Error fetching course:', error)
            setIsLoadingCourse(false)
          })

        // Handle progress as soon as it's available
        const [course, progress] = await Promise.all([
          coursePromise,
          progressPromise,
        ])

        // Set course progress
        setCourseProgress({
          progressPercentage: progress.progressPercentage,
          completedLessons: progress.completedLessons,
          totalLessons: progress.totalLessons,
        })

        // Build completed lessons set
        const completed = new Set<number>()
        progress.lessons.forEach(lesson => {
          if (lesson.status === 'COMPLETED' || lesson.status === 'SKIPPED') {
            completed.add(lesson.lessonId)
          }
        })
        setCompletedLessons(completed)
        setIsLoadingProgress(false)

        // If lessonId is provided in URL, auto-load that lesson
        if (lessonIdParam && course?.syllabus?.modules) {
          const lessonId = Number(lessonIdParam)
          let lessonToLoad: { lessonId: number } | null = null

          // Check if the lesson from param is completed
          const isParamLessonCompleted = completed.has(lessonId)

          if (isParamLessonCompleted) {
            // Find the next incomplete lesson after the param lessonId
            let foundParamLesson = false

            for (const module of course.syllabus.modules) {
              if (module.lessons && module.lessons.length > 0) {
                for (let i = 0; i < module.lessons.length; i++) {
                  const lesson = module.lessons[i]

                  // If we found the param lesson, look for next incomplete
                  if (foundParamLesson && !completed.has(lesson.lessonId)) {
                    lessonToLoad = lesson
                    break
                  }

                  // Mark that we found the param lesson
                  if (lesson.lessonId === lessonId) {
                    foundParamLesson = true
                  }
                }

                if (lessonToLoad) break
              }
            }
          } else {
            // Lesson from param is not completed, load it
            for (const module of course.syllabus.modules) {
              const foundLesson = module.lessons?.find(
                l => l.lessonId === lessonId
              )
              if (foundLesson) {
                lessonToLoad = foundLesson
                break
              }
            }
          }

          // Load the selected lesson if found
          if (lessonToLoad) {
            await handleLessonSelect(
              lessonToLoad.lessonId,
              completed,
              progress.progressPercentage
            )
          }
        }
        // Note: Removed auto-load of first lesson for better performance
        // Users can click on a lesson from the sidebar to start
      } catch (error) {
        console.error('Error fetching course data:', error)
        toast({
          title: t('error'),
          description: t('classDetails.fetchError'),
          variant: 'destructive',
        })
        setIsLoadingCourse(false)
        setIsLoadingProgress(false)
      }
    }

    fetchCourseData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, enrollmentId, token, lessonIdParam])

  const handleLessonSelect = useCallback(
    async (
      lessonId: number,
      completedSet?: Set<number>,
      progressPercentage?: number
    ) => {
      if (!enrollmentId) return
      const enrollmentIdNum = Number(enrollmentId)

      try {
        setIsLoadingLesson(true)
        setCompletedVideos(new Set())

        const [lesson, videosResponse] = await Promise.all([
          getLessonById(lessonId),
          videoService.getVideoLessonsByLessonId(lessonId, 0, 50),
        ])

        setCurrentLesson(lesson)
        setVideoLessons(videosResponse.content || [])

        // Update progress to IN_PROGRESS only if not already completed
        if (token) {
          // Use provided set or fall back to state
          const completed = completedSet || completedLessons
          const isLessonCompleted = completed.has(lessonId)

          // Use provided progressPercentage or fall back to state
          const currentProgress =
            progressPercentage ?? courseProgress?.progressPercentage
          const isCourseCompleted = currentProgress === 100

          // Only update to IN_PROGRESS if:
          // 1. Lesson is not already completed
          // 2. Course is not 100% complete (review mode)
          if (!isLessonCompleted && !isCourseCompleted) {
            try {
              await progressService.updateLessonProgress(
                {
                  enrollmentId: enrollmentIdNum,
                  lessonId,
                  status: 'IN_PROGRESS',
                }
                // token
              )
            } catch (error) {
              console.error('Error updating lesson progress:', error)
            }
          }
        }
      } catch (error) {
        console.error('Error fetching lesson:', error)
        toast({
          title: t('error'),
          description: t('classDetails.cannotLoadLesson'),
          variant: 'destructive',
        })
      } finally {
        setIsLoadingLesson(false)
      }
    },
    [toast, t, enrollmentId, token, completedLessons, courseProgress]
  )

  const isLessonLocked = useCallback(
    (lessonId: number): boolean => {
      if (!courseDetail?.syllabus?.modules) return false

      for (const module of courseDetail.syllabus.modules) {
        const lessonIndex = module.lessons.findIndex(
          l => l.lessonId === lessonId
        )
        if (lessonIndex !== -1) {
          if (module.orderNumber === 1 && lessonIndex === 0) return false

          const previousModules = courseDetail.syllabus.modules.filter(
            m => m.orderNumber < module.orderNumber
          )
          const allPreviousModulesCompleted = previousModules.every(
            prevModule =>
              prevModule.lessons.every(prevLesson =>
                completedLessons.has(prevLesson.lessonId)
              )
          )

          if (!allPreviousModulesCompleted) return true

          if (lessonIndex > 0) {
            const previousLessonsInModule = module.lessons.slice(0, lessonIndex)
            const allPreviousLessonsCompleted = previousLessonsInModule.every(
              prevLesson => completedLessons.has(prevLesson.lessonId)
            )
            if (!allPreviousLessonsCompleted) return true
          }

          return false
        }
      }
      return false
    },
    [courseDetail?.syllabus?.modules, completedLessons]
  )

  const handleLessonClick = useCallback(
    (lessonId: number) => {
      if (isLessonLocked(lessonId)) return
      // Close mobile sidebar when lesson is selected
      setIsMobileSidebarOpen(false)
      // Don't pass parameters - use the state values which are properly set after initial load
      handleLessonSelect(lessonId)
    },
    [isLessonLocked, handleLessonSelect]
  )

  const handleVideoEnd = useCallback((videoId: number) => {
    setCompletedVideos(prev => new Set(prev).add(videoId))
  }, [])

  const markLessonCompleted = useCallback(async () => {
    if (!enrollmentId || !token || !currentLesson) return
    const enrollmentIdNum = Number(enrollmentId)

    try {
      await progressService.updateLessonProgress(
        {
          enrollmentId: enrollmentIdNum,
          lessonId: currentLesson.lessonId,
          status: 'COMPLETED',
        }
        //token
      )

      // Fetch updated progress from backend
      const progress = await progressService.getCourseProgress(
        enrollmentIdNum
        //token
      )

      // Update course progress state
      setCourseProgress({
        progressPercentage: progress.progressPercentage,
        completedLessons: progress.completedLessons,
        totalLessons: progress.totalLessons,
      })

      // Rebuild completedLessons Set from backend response to ensure sync
      const completed = new Set<number>()
      progress.lessons.forEach(lesson => {
        if (lesson.status === 'COMPLETED' || lesson.status === 'SKIPPED') {
          completed.add(lesson.lessonId)
        }
      })
      setCompletedLessons(completed)

      toast({
        title: t('success'),
        description: t(
          'classDetails.lessonCompleted',
          'Lesson marked as completed!'
        ),
      })
    } catch (error) {
      console.error('Error marking lesson completed:', error)
      toast({
        variant: 'destructive',
        title: t('error'),
        description: t(
          'classDetails.failedToComplete',
          'Failed to mark lesson as completed'
        ),
      })
    }
  }, [enrollmentId, token, currentLesson, toast, t])

  // Auto-complete lesson when all videos are finished
  useEffect(() => {
    if (
      videoLessons.length > 0 &&
      completedVideos.size === videoLessons.length &&
      currentLesson &&
      !completedLessons.has(currentLesson.lessonId)
    ) {
      markLessonCompleted()
    }
  }, [
    videoLessons,
    completedVideos,
    currentLesson,
    completedLessons,
    markLessonCompleted,
  ])

  const handleManualComplete = useCallback(async () => {
    if (isMarkingComplete) return

    setIsMarkingComplete(true)
    await markLessonCompleted()
    setIsMarkingComplete(false)
  }, [isMarkingComplete, markLessonCompleted])

  // Show skeleton only while course is loading
  if (isLoadingCourse && !courseDetail) {
    return <GlobalSkeletonLoader />
  }

  if (!courseDetail) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-16 w-16 mb-4 text-muted-foreground" />
            <h3 className="mb-2 text-xl font-semibold">
              {t('classDetails.notFound')}
            </h3>
            <p className="mb-4 text-muted-foreground">
              {t('classDetails.notFoundDescription')}
            </p>
            <Button onClick={() => navigate('/my-learnings')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('classDetails.backToMyCourses')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Desktop Sidebar - Hidden on mobile */}
      {courseDetail.syllabus?.modules && (
        <div className="hidden lg:block w-[280px] lg:w-[320px] flex-shrink-0 h-full overflow-hidden">
          <StudentSidebar
            modules={courseDetail.syllabus.modules}
            currentLessonId={currentLesson?.lessonId}
            initialLessonId={lessonIdParam ? Number(lessonIdParam) : undefined}
            onLessonSelect={handleLessonClick}
            completedLessons={completedLessons}
            isLessonLocked={isLessonLocked}
            className="h-full"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 h-full overflow-y-auto">
        <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Mobile Menu Button */}
              {courseDetail.syllabus?.modules && (
                <Sheet
                  open={isMobileSidebarOpen}
                  onOpenChange={setIsMobileSidebarOpen}
                >
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      className="lg:hidden flex-shrink-0 gap-2"
                    >
                      <Menu className="h-4 w-4" />
                      <span className="text-sm font-medium">Course menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="p-0 w-[280px] sm:w-[320px]"
                  >
                    <StudentSidebar
                      modules={courseDetail.syllabus.modules}
                      currentLessonId={currentLesson?.lessonId}
                      initialLessonId={
                        lessonIdParam ? Number(lessonIdParam) : undefined
                      }
                      onLessonSelect={handleLessonClick}
                      completedLessons={completedLessons}
                      isLessonLocked={isLessonLocked}
                      className="h-full"
                    />
                  </SheetContent>
                </Sheet>
              )}
              <Button
                variant="ghost"
                onClick={() =>
                  navigate(classId ? `/class/${classId}` : '/my-learnings')
                }
                className="gap-2 flex-1 sm:flex-none justify-start"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {classId
                    ? t('classDetails.backToClass', 'Back to Class')
                    : t('classDetails.backToMyCourses')}
                </span>
                <span className="sm:hidden">Back</span>
              </Button>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              {enrollmentId && (
                <Button
                  variant="outline"
                  onClick={() => navigate(`/progress/${enrollmentId}`)}
                  className="gap-2 flex-1 sm:flex-none text-sm"
                  size="sm"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {t('classDetails.viewProgress', 'View Progress')}
                  </span>
                  <span className="sm:hidden">Progress</span>
                </Button>
              )}
            </div>
          </div>

          {/* Progress Card */}
          {isLoadingProgress ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{courseDetail.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    {t('classDetails.courseProgress', 'Course Progress')}
                  </span>
                  <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 animate-pulse" />
                <p className="text-xs text-muted-foreground mt-1">
                  {t('classDetails.loadingProgress', 'Loading progress...')}
                </p>
              </CardContent>
            </Card>
          ) : courseProgress ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{courseDetail.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    {t('classDetails.courseProgress', 'Course Progress')}
                  </span>
                  <span className="text-sm font-semibold">
                    {courseProgress.progressPercentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${courseProgress.progressPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {courseProgress.completedLessons}/
                  {courseProgress.totalLessons}{' '}
                  {t('classDetails.lessonsCompleted', 'lessons completed')}
                </p>
              </CardContent>
            </Card>
          ) : null}

          {/* Lesson Content */}
          {isLoadingLesson ? (
            <Card>
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-3 text-muted-foreground">
                    {t('classDetails.loadingLesson')}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : currentLesson ? (
            <div className="space-y-6">
              {/* Lesson Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-2xl mb-2">
                        {currentLesson.title}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>
                            {currentLesson.durationMinutes}{' '}
                            {t('classDetails.minutes')}
                          </span>
                        </div>
                        {currentLesson.status && (
                          <Badge variant="outline">
                            {currentLesson.status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Video Lessons */}
              {videoLessons.length > 0 && token && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {t('classDetails.videoLesson')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6">
                      {videoLessons.map(video => (
                        <div key={video.videoLessonId} className="space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-1">
                                {video.title}
                              </h3>
                              {video.description && (
                                <p className="text-sm text-muted-foreground">
                                  {video.description}
                                </p>
                              )}
                            </div>
                            <Badge
                              variant={
                                video.status === 'READY'
                                  ? 'default'
                                  : video.status === 'PROCESSING'
                                    ? 'secondary'
                                    : 'destructive'
                              }
                            >
                              {video.status}
                            </Badge>
                          </div>

                          <StudentVideoPlayer
                            video={video}
                            token={token}
                            enrollmentId={
                              // Don't pass enrollmentId in review mode (100% complete)
                              // to prevent backend from auto-updating lesson progress
                              courseProgress?.progressPercentage === 100
                                ? undefined
                                : enrollmentId
                                  ? Number(enrollmentId)
                                  : undefined
                            }
                            onVideoEnd={() =>
                              handleVideoEnd(video.videoLessonId)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Lesson Description & Objectives */}
              {(currentLesson.description || currentLesson.objectives) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {t('classDetails.lessonDetails')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {currentLesson.description && (
                      <div>
                        <h4 className="font-semibold mb-3 text-base">
                          {t('classDetails.description')}
                        </h4>
                        <div
                          className="html-content text-sm leading-relaxed text-foreground/90 
                            [&>p]:mb-3 [&>p:last-child]:mb-0
                            [&>h1]:text-xl [&>h1]:font-bold [&>h1]:mb-3 [&>h1]:mt-4 [&>h1:first-child]:mt-0
                            [&>h2]:text-lg [&>h2]:font-bold [&>h2]:mb-2 [&>h2]:mt-4 [&>h2:first-child]:mt-0
                            [&>h3]:text-base [&>h3]:font-semibold [&>h3]:mb-2 [&>h3]:mt-3 [&>h3:first-child]:mt-0
                            [&>h4]:text-sm [&>h4]:font-semibold [&>h4]:mb-2 [&>h4]:mt-3 [&>h4:first-child]:mt-0
                            [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ul]:space-y-1
                            [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>ol]:space-y-1
                            [&_li]:pl-1
                            [&>blockquote]:border-l-4 [&>blockquote]:border-muted-foreground/30 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:my-3
                            [&_strong]:font-semibold [&_b]:font-semibold
                            [&_em]:italic [&_i]:italic
                            [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:no-underline
                            [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
                            [&>pre]:bg-muted [&>pre]:p-3 [&>pre]:rounded-md [&>pre]:overflow-x-auto [&>pre]:my-3
                            [&>hr]:border-muted-foreground/20 [&>hr]:my-4
                            [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-3 [&_img]:border [&_img]:border-muted [&_img]:block [&_img]:mx-auto
                            [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-muted [&_th]:px-3 [&_th]:py-2 [&_th]:bg-muted [&_th]:text-left [&_td]:border [&_td]:border-muted [&_td]:px-3 [&_td]:py-2"
                          dangerouslySetInnerHTML={{
                            __html: currentLesson.description,
                          }}
                        />
                      </div>
                    )}
                    {currentLesson.objectives && (
                      <div>
                        <h4 className="font-semibold mb-3 text-base">
                          {t('classDetails.objectives')}
                        </h4>
                        <div
                          className="html-content text-sm leading-relaxed text-foreground/90 
                            [&>p]:mb-3 [&>p:last-child]:mb-0
                            [&>h1]:text-xl [&>h1]:font-bold [&>h1]:mb-3 [&>h1]:mt-4 [&>h1:first-child]:mt-0
                            [&>h2]:text-lg [&>h2]:font-bold [&>h2]:mb-2 [&>h2]:mt-4 [&>h2:first-child]:mt-0
                            [&>h3]:text-base [&>h3]:font-semibold [&>h3]:mb-2 [&>h3]:mt-3 [&>h3:first-child]:mt-0
                            [&>h4]:text-sm [&>h4]:font-semibold [&>h4]:mb-2 [&>h4]:mt-3 [&>h4:first-child]:mt-0
                            [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ul]:space-y-1
                            [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>ol]:space-y-1
                            [&_li]:pl-1
                            [&>blockquote]:border-l-4 [&>blockquote]:border-muted-foreground/30 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:my-3
                            [&_strong]:font-semibold [&_b]:font-semibold
                            [&_em]:italic [&_i]:italic
                            [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:no-underline
                            [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
                            [&>pre]:bg-muted [&>pre]:p-3 [&>pre]:rounded-md [&>pre]:overflow-x-auto [&>pre]:my-3
                            [&>hr]:border-muted-foreground/20 [&>hr]:my-4
                            [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-3 [&_img]:border [&_img]:border-muted [&_img]:block [&_img]:mx-auto
                            [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-muted [&_th]:px-3 [&_th]:py-2 [&_th]:bg-muted [&_th]:text-left [&_td]:border [&_td]:border-muted [&_td]:px-3 [&_td]:py-2"
                          dangerouslySetInnerHTML={{
                            __html: currentLesson.objectives,
                          }}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Manual Completion Button - Only show for lessons without videos */}
              {videoLessons.length === 0 &&
                !completedLessons.has(currentLesson.lessonId) && (
                  <div className="flex justify-end">
                    <Button
                      onClick={handleManualComplete}
                      disabled={isMarkingComplete}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      size="lg"
                    >
                      {isMarkingComplete ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          {t('classDetails.marking', 'Marking...')}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="mr-2 h-5 w-5" />
                          {t('classDetails.markAsRead', 'Mark as Read')}
                        </>
                      )}
                    </Button>
                  </div>
                )}

              {/* Discussion Section */}
              <LessonDiscussion lessonId={currentLesson.lessonId} />
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-12 w-12 mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {t('classDetails.selectLesson')}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default CoursePlayerView
