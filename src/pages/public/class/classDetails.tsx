import { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Calendar,
  Users,
  BookOpen,
  Clock,
  ArrowLeft,
  GraduationCap,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Star,
  Loader2,
  Menu,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import StudentSidebar from '@/components/studentSidebar'
import StudentVideoPlayer from '@/components/studentVideoPlayer'
import RatingDialog from '@/components/ratingDialog'
import {
  getClassDetailsByID,
  getStudentAttendance,
} from '@/services/api/studentApi'
import { getCourseByID } from '@/services/api/courseApi'
import { getLessonById } from '@/services/api/lessonApi'
import { getUserClasses } from '@/services/api/classApi'
import { getMyRatingForTutor } from '@/services/api/ratingApi'
import { videoService } from '@/services/videoService'
import { progressService } from '@/services/progressService'
import { useAuth } from '@/providers/AuthProvider'
import type { ClassDataWithNewTutor } from '@/models/schedule'
import type { CourseDetails } from '@/models/course'
import type { LessonDetail } from '@/models/lesson'
import type { VideoLessonResponse } from '@/models/videoLesson'
import type { StudentClassAttendance } from '@/models/class'
import type { TutorRatingDTO } from '@/models/rating'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'

const ClassDetailsForStudent = () => {
  const { classId } = useParams<{ classId: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()
  const { toast } = useToast()
  const { t, i18n } = useTranslation()

  const [classData, setClassData] = useState<ClassDataWithNewTutor | null>(null)
  const [courseDetail, setCourseDetail] = useState<CourseDetails | null>(null)
  const [currentLesson, setCurrentLesson] = useState<LessonDetail | null>(null)
  const [videoLessons, setVideoLessons] = useState<VideoLessonResponse[]>([])
  const [attendanceData, setAttendanceData] = useState<
    StudentClassAttendance[]
  >([])
  const [isLoadingClass, setIsLoadingClass] = useState(true)
  const [isLoadingProgress, setIsLoadingProgress] = useState(false)
  const [isLoadingLesson, setIsLoadingLesson] = useState(false)
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(
    new Set()
  )
  const [enrollmentId, setEnrollmentId] = useState<number | null>(null)
  const [courseProgress, setCourseProgress] = useState<{
    progressPercentage: number
    completedLessons: number
    totalLessons: number
  } | null>(null)
  const [completedVideos, setCompletedVideos] = useState<Set<number>>(new Set())
  const [isMarkingComplete, setIsMarkingComplete] = useState(false)
  const [myRating, setMyRating] = useState<TutorRatingDTO | null>(null)
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  const attendanceMap = useMemo(() => {
    const map = new Map<number, StudentClassAttendance>()
    attendanceData.forEach(attendance => {
      map.set(attendance.sessionId, attendance)
    })
    return map
  }, [attendanceData])

  const handleFetchClassDetails = useCallback(async () => {
    if (!classId) {
      toast({
        title: t('error'),
        description: t('classDetails.invalidClassId'),
        variant: 'destructive',
      })
      navigate('/my-learnings')
      return
    }

    try {
      setIsLoadingClass(true)

      // Fetch class details, user classes, and attendance in parallel
      const [data, userClasses, attendanceResponse] = await Promise.all([
        getClassDetailsByID(Number(classId)),
        getUserClasses(),
        getStudentAttendance(classId).catch(error => {
          console.error('Error fetching attendance:', error)
          return []
        }),
      ])

      setClassData(data)
      setAttendanceData(attendanceResponse)

      const userClass = userClasses.find(c => c.classId === Number(classId))

      // Parallelize course details and progress fetching
      if (data.course.id && userClass?.enrollmentId) {
        setEnrollmentId(userClass.enrollmentId)
        setIsLoadingProgress(true)

        const coursePromise = getCourseByID(data.course.id.toString())
        const progressPromise = token
          ? progressService.getCourseProgress(userClass.enrollmentId)
          : Promise.resolve(null)

        // Handle course detail as soon as it's available
        coursePromise
          .then(course => {
            if (course) {
              setCourseDetail(course)
            }
            setIsLoadingClass(false)
          })
          .catch(error => {
            console.error('Error fetching course:', error)
            setIsLoadingClass(false)
          })

        // Handle progress
        const [, progress] = await Promise.all([coursePromise, progressPromise])

        // Set progress if available
        if (progress) {
          setCourseProgress({
            progressPercentage: progress.progressPercentage,
            completedLessons: progress.completedLessons,
            totalLessons: progress.totalLessons,
          })

          const completed = new Set<number>()
          progress.lessons.forEach(lesson => {
            if (lesson.status === 'COMPLETED' || lesson.status === 'SKIPPED') {
              completed.add(lesson.lessonId)
            }
          })
          setCompletedLessons(completed)
        }
        setIsLoadingProgress(false)
        // Note: Removed auto-load of first lesson for better performance
        // Users can click on a lesson from the sidebar to start
      } else if (data.course.id) {
        // If no enrollment, just fetch course details
        const course = await getCourseByID(data.course.id.toString())
        if (course) {
          setCourseDetail(course)
        }
        setIsLoadingClass(false)
      } else {
        setIsLoadingClass(false)
      }
    } catch (error) {
      console.error('Error fetching class details:', error)
      toast({
        title: t('error'),
        description: t('classDetails.fetchError'),
        variant: 'destructive',
      })
      setIsLoadingClass(false)
      setIsLoadingProgress(false)
    }
  }, [classId, token, toast, navigate, t])

  useEffect(() => {
    handleFetchClassDetails()
  }, [handleFetchClassDetails])

  const fetchMyRating = useCallback(async () => {
    if (!classData?.tutor?.userId) return

    try {
      const rating = await getMyRatingForTutor(classData.tutor.userId)
      setMyRating(rating)
    } catch (error) {
      console.error('Error fetching my rating:', error)
    }
  }, [classData?.tutor?.userId])

  useEffect(() => {
    if (classData?.tutor?.userId) {
      fetchMyRating()
    }
  }, [fetchMyRating, classData?.tutor?.userId])

  const handleLessonSelect = useCallback(
    async (
      lessonId: number,
      completedSet?: Set<number>,
      progressPercentage?: number
    ) => {
      try {
        setIsLoadingLesson(true)
        // Reset states for new lesson
        setCompletedVideos(new Set())

        const [lesson, videosResponse] = await Promise.all([
          getLessonById(lessonId),
          videoService.getVideoLessonsByLessonId(lessonId, 0, 50),
        ])

        setCurrentLesson(lesson)
        setVideoLessons(videosResponse.content || [])

        // Update progress to IN_PROGRESS only if not already completed
        if (enrollmentId) {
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
            await progressService.updateLessonProgress({
              enrollmentId,
              lessonId,
              status: 'IN_PROGRESS',
            })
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
    [toast, t, enrollmentId, completedLessons, courseProgress]
  )

  const isLessonLocked = useCallback(
    (lessonId: number): boolean => {
      if (!courseDetail?.syllabus?.modules) return false

      // If course is 100% complete, unlock all lessons for review
      if (courseProgress?.progressPercentage === 100) return false

      // Find the module and lesson
      for (const module of courseDetail.syllabus.modules) {
        const lessonIndex = module.lessons.findIndex(
          l => l.lessonId === lessonId
        )
        if (lessonIndex !== -1) {
          // If it's the first lesson of the first module, always accessible
          if (module.orderNumber === 1 && lessonIndex === 0) return false

          // Check if all previous modules are completed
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

          // If same module, check previous lessons in module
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
    [courseDetail?.syllabus?.modules, completedLessons, courseProgress]
  )

  const handleLessonClick = useCallback(
    (lessonId: number) => {
      if (isLessonLocked(lessonId)) return
      // Close mobile sidebar when lesson is selected
      setIsMobileSidebarOpen(false)
      handleLessonSelect(lessonId)
    },
    [isLessonLocked, handleLessonSelect]
  )

  const handleNavigateBack = useCallback(() => {
    navigate('/profile')
  }, [navigate])

  const handleVideoEnd = useCallback((videoId: number) => {
    setCompletedVideos(prev => new Set(prev).add(videoId))
  }, [])

  const markLessonCompleted = useCallback(async () => {
    if (!enrollmentId || !token || !currentLesson) return

    try {
      await progressService.updateLessonProgress({
        enrollmentId,
        lessonId: currentLesson.lessonId,
        status: 'COMPLETED',
      })

      // Refresh course progress from backend
      const progress = await progressService.getCourseProgress(enrollmentId)
      setCourseProgress({
        progressPercentage: progress.progressPercentage,
        completedLessons: progress.completedLessons,
        totalLessons: progress.totalLessons,
      })

      // Rebuild completed lessons set from fresh backend data
      const completed = new Set<number>()
      progress.lessons.forEach(lesson => {
        if (lesson.status === 'COMPLETED' || lesson.status === 'SKIPPED') {
          completed.add(lesson.lessonId)
        }
      })
      setCompletedLessons(completed)

      // Show success toast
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

  // Automatically mark lesson as completed when all videos are finished
  useEffect(() => {
    const isCourseCompleted = courseProgress?.progressPercentage === 100

    if (
      !isCourseCompleted && // Don't auto-complete for 100% courses (review mode)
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
    courseProgress, // Add courseProgress dependency
  ])

  const handleManualComplete = useCallback(async () => {
    if (isMarkingComplete) return

    setIsMarkingComplete(true)
    await markLessonCompleted()
    setIsMarkingComplete(false)
  }, [isMarkingComplete, markLessonCompleted])

  const formatDate = useCallback(
    (dateString: string): string => {
      return new Date(dateString).toLocaleDateString(
        i18n.language === 'vi' ? 'vi-VN' : 'en-US',
        {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }
      )
    },
    [i18n.language]
  )

  const formatTime = useCallback((slotNumber: number): string => {
    const startHour = 7 + slotNumber - 1
    const endHour = startHour + 1
    return `${startHour.toString().padStart(2, '0')}:00 - ${endHour.toString().padStart(2, '0')}:00`
  }, [])

  const getClassStatus = useCallback(
    (startDate: string, endDate: string) => {
      const now = new Date()
      const start = new Date(startDate)
      const end = new Date(endDate)

      if (now < start) {
        return (
          <Badge variant="secondary" className="text-sm">
            {t('classDetails.upcoming')}
          </Badge>
        )
      }
      if (now > end) {
        return (
          <Badge variant="teal" className="text-sm">
            {t('classDetails.completed')}
          </Badge>
        )
      }
      return (
        <Badge className="text-sm bg-green-600 hover:bg-green-700">
          {t('classDetails.ongoing')}
        </Badge>
      )
    },
    [t]
  )

  const tutorFullName = useMemo(() => {
    if (!classData?.tutor) return ''
    return `${classData.tutor.lastName} ${classData.tutor.firstName}`
  }, [classData?.tutor])

  const renderAttendanceBadge = useCallback(
    (sessionId: number) => {
      const attendance = attendanceMap.get(sessionId)

      if (!attendance) {
        return (
          <Badge variant="outline" className="text-xs gap-1">
            <Clock className="h-3 w-3" />
            {t('classDetails.notRecorded')}
          </Badge>
        )
      }

      if (attendance.attended) {
        return (
          <Badge
            variant="default"
            className="text-xs gap-1 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle2 className="h-3 w-3" />
            {t('classDetails.attended')}
          </Badge>
        )
      }

      return (
        <Badge variant="destructive" className="text-xs gap-1">
          <XCircle className="h-3 w-3" />
          {t('classDetails.absent')}
        </Badge>
      )
    },
    [attendanceMap, t]
  )

  const handleRatingSuccess = (): void => {
    fetchMyRating()
    toast({
      title: t('success'),
      description: t('Your rating has been updated'),
    })
  }

  if (isLoadingClass && !classData) {
    return <GlobalSkeletonLoader />
  }

  if (!classData) {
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
            <Button onClick={handleNavigateBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('classDetails.backToProfile')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar - Hidden on mobile */}
      {courseDetail?.syllabus?.modules && (
        <div className="hidden lg:block">
          <StudentSidebar
            modules={courseDetail.syllabus.modules}
            currentLessonId={currentLesson?.lessonId}
            onLessonSelect={handleLessonClick}
            completedLessons={completedLessons}
            isLessonLocked={isLessonLocked}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Mobile Menu Button */}
              {courseDetail?.syllabus?.modules && (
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
                      onLessonSelect={handleLessonClick}
                      completedLessons={completedLessons}
                      isLessonLocked={isLessonLocked}
                    />
                  </SheetContent>
                </Sheet>
              )}
              <Button
                variant="ghost"
                onClick={() => navigate('/my-learnings')}
                className="gap-2 flex-1 sm:flex-none justify-start"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {t('classDetails.backToMyCourses')}
                </span>
                <span className="sm:hidden">Back</span>
              </Button>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto flex-wrap">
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
              {getClassStatus(classData.startDate, classData.endDate)}
            </div>
          </div>

          {/* Class Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-xl">{classData.title}</CardTitle>
              {classData.description && (
                <p className="text-sm text-muted-foreground">
                  {classData.description}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-3 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">{classData.course.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-purple-600" />
                  <span>{tutorFullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-600" />
                  <span>
                    {classData.currentStudents}/{classData.maxStudents}{' '}
                    {t('classDetails.studentsCount')}
                  </span>
                </div>
              </div>
              {isLoadingProgress ? (
                <div className="mt-4 pt-4 border-t">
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
                </div>
              ) : courseProgress ? (
                <div className="mt-4 pt-4 border-t">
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
                </div>
              ) : null}
            </CardContent>
          </Card>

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
                  <CardContent className="space-y-4">
                    {currentLesson.description && (
                      <div>
                        <h4 className="font-semibold mb-2">
                          {t('classDetails.description')}
                        </h4>
                        <div
                          className="prose prose-sm max-w-none dark:prose-invert"
                          dangerouslySetInnerHTML={{
                            __html: currentLesson.description,
                          }}
                        />
                      </div>
                    )}
                    {currentLesson.objectives && (
                      <div>
                        <h4 className="font-semibold mb-2">
                          {t('classDetails.objectives')}
                        </h4>
                        <div
                          className="prose prose-sm max-w-none dark:prose-invert"
                          dangerouslySetInnerHTML={{
                            __html: currentLesson.objectives,
                          }}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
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

          {/* Sessions List với Attendance */}
          {classData.sessions && classData.sessions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5" />
                  {t('classDetails.sessions')} ({classData.sessions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] pr-4">
                  <div className="space-y-2">
                    {classData.sessions.map(session => {
                      const sessionDate = new Date(session.sessionDate)
                      const isPast = sessionDate < new Date()
                      const attendance = attendanceMap.get(session.id)

                      return (
                        <div
                          key={session.id}
                          className={`p-3 rounded-lg border text-sm ${
                            isPast
                              ? 'bg-gray-50 dark:bg-gray-900'
                              : 'bg-blue-50 dark:bg-blue-950/20'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="outline" className="text-xs">
                                  {t('classDetails.sessionNumber')}{' '}
                                  {session.sessionNumber}
                                </Badge>
                                {isPast && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {t('classDetails.completed_past')}
                                  </Badge>
                                )}
                                {renderAttendanceBadge(session.id)}
                              </div>
                              <p className="font-medium">{session.topic}</p>
                              {attendance?.notes && (
                                <p className="text-xs text-muted-foreground italic">
                                  {t('classDetails.notes')}: {attendance.notes}
                                </p>
                              )}
                            </div>
                            <div className="text-right text-xs text-muted-foreground shrink-0">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(session.sessionDate)}
                              </div>
                              <div className="flex items-center gap-1 mt-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(session.slotNumber)}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Rate Tutor Section */}
          {classData.tutor && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Star className="h-5 w-5 text-orange-400" />
                  {t('classDetails.rating.classView.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myRating ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                className={`h-5 w-5 ${
                                  star <= myRating.rating
                                    ? 'fill-orange-400 text-orange-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                            <Badge className="ml-2">
                              {myRating.rating.toFixed(1)}
                            </Badge>
                          </div>
                          {myRating.content && (
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                              {myRating.content}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {t('classDetails.rating.myRatings.created')}{' '}
                            {new Date(myRating.createdAt).toLocaleDateString(
                              i18n.language === 'vi' ? 'vi-VN' : 'en-US'
                            )}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsRatingDialogOpen(true)}
                        >
                          {t('classDetails.rating.myRatings.edit')}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">
                      {t('classDetails.rating.classView.notRatedYet')}
                    </p>
                    <Button
                      onClick={() => setIsRatingDialogOpen(true)}
                      className="bg-teal-500 hover:bg-teal-600 text-white"
                    >
                      <Star className="mr-2 h-4 w-4" />
                      {t('classDetails.rating.classView.rateTutor')}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Rating Dialog */}
      {classData?.tutor && (
        <RatingDialog
          open={isRatingDialogOpen}
          onOpenChange={setIsRatingDialogOpen}
          tutorId={classData.tutor.userId}
          tutorName={tutorFullName}
          existingRating={myRating}
          onSuccess={handleRatingSuccess}
        />
      )}

      {/* Manual Completion Button - Only show for lessons without videos */}
      {currentLesson &&
        videoLessons.length === 0 &&
        !completedLessons.has(currentLesson.lessonId) && (
          <Button
            onClick={handleManualComplete}
            disabled={isMarkingComplete}
            className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white shadow-lg z-50"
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
        )}
    </div>
  )
}

export default ClassDetailsForStudent
