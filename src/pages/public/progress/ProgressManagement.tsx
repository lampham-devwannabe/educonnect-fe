import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  PlayCircle,
  XCircle,
  SkipForward,
  AlertCircle,
  TrendingUp,
  Calendar,
} from 'lucide-react'
import { progressService } from '@/services/progressService'
import type {
  CourseProgressResponse,
  LessonProgressResponse,
} from '@/services/progressService'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ProgressManagement = () => {
  const { enrollmentId } = useParams<{ enrollmentId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t, i18n } = useTranslation()

  const [courseProgress, setCourseProgress] =
    useState<CourseProgressResponse | null>(null)
  const [lessons, setLessons] = useState<LessonProgressResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const fetchProgress = useCallback(async () => {
    if (!enrollmentId) return

    try {
      setIsLoading(true)
      const progress = await progressService.getCourseProgress(
        Number(enrollmentId)
      )
      setCourseProgress(progress)
      setLessons(progress.lessons || [])
    } catch (error) {
      console.error('Error fetching progress:', error)
      toast({
        title: t('error'),
        description:
          error instanceof Error
            ? error.message
            : t('progress.fetchError', 'Failed to load progress'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [enrollmentId, toast, t])

  useEffect(() => {
    fetchProgress()
  }, [fetchProgress])

  const getStatusIcon = (status: LessonProgressResponse['status']) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'IN_PROGRESS':
        return <PlayCircle className="h-5 w-5 text-blue-600" />
      case 'FAILED':
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'SKIPPED':
        return <SkipForward className="h-5 w-5 text-yellow-600" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: LessonProgressResponse['status']) => {
    const variants: Record<
      LessonProgressResponse['status'],
      {
        variant: 'default' | 'secondary' | 'destructive' | 'outline'
        label: string
      }
    > = {
      COMPLETED: {
        variant: 'default',
        label: t('progress.completed', 'Completed'),
      },
      IN_PROGRESS: {
        variant: 'secondary',
        label: t('progress.inProgress', 'In Progress'),
      },
      FAILED: { variant: 'destructive', label: t('progress.failed', 'Failed') },
      SKIPPED: { variant: 'outline', label: t('progress.skipped', 'Skipped') },
      NOT_STARTED: {
        variant: 'outline',
        label: t('progress.notStarted', 'Not Started'),
      },
    }

    const config = variants[status] || variants.NOT_STARTED
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    )
  }

  const getCourseStatusBadge = (status: CourseProgressResponse['status']) => {
    const variants: Record<
      CourseProgressResponse['status'],
      {
        variant: 'default' | 'secondary' | 'destructive' | 'outline'
        label: string
      }
    > = {
      COMPLETED: {
        variant: 'default',
        label: t('progress.completed', 'Completed'),
      },
      IN_PROGRESS: {
        variant: 'secondary',
        label: t('progress.inProgress', 'In Progress'),
      },
      NOT_STARTED: {
        variant: 'outline',
        label: t('progress.notStarted', 'Not Started'),
      },
      DROPPED: {
        variant: 'destructive',
        label: t('progress.dropped', 'Dropped'),
      },
    }

    const config = variants[status] || variants.NOT_STARTED
    return (
      <Badge variant={config.variant} className="text-sm">
        {config.label}
      </Badge>
    )
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString(
      i18n.language === 'vi' ? 'vi-VN' : 'en-US',
      {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    )
  }

  const filteredLessons = lessons.filter(lesson => {
    if (filterStatus === 'all') return true
    return lesson.status === filterStatus
  })

  if (isLoading) {
    return <GlobalSkeletonLoader />
  }

  if (!courseProgress) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-16 w-16 mb-4 text-muted-foreground" />
            <h3 className="mb-2 text-xl font-semibold">
              {t('progress.notFound', 'Progress not found')}
            </h3>
            <p className="mb-4 text-muted-foreground">
              {t(
                'progress.notFoundDescription',
                'Unable to load progress information'
              )}
            </p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('progress.backToClassDetail')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t('progress.backToClassDetail')}
        </Button>
      </div>

      {/* Course Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl mb-2">
                {t('progress.courseProgress', 'Course Progress')}
              </CardTitle>
              <CardDescription>
                {t('progress.overview', 'Track your learning progress')}
              </CardDescription>
            </div>
            {getCourseStatusBadge(courseProgress.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                {t('progress.progress', 'Progress')}
              </div>
              <div className="text-3xl font-bold">
                {courseProgress.progressPercentage}%
              </div>
              <Progress
                value={courseProgress.progressPercentage}
                className="h-2"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4" />
                {t('progress.completedLessons', 'Completed')}
              </div>
              <div className="text-3xl font-bold">
                {courseProgress.completedLessons}/{courseProgress.totalLessons}
              </div>
              <p className="text-sm text-muted-foreground">
                {t('progress.lessons', 'lessons')}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {t('progress.startedAt', 'Started')}
              </div>
              <div className="text-sm font-medium">
                {formatDate(courseProgress.startedAt)}
              </div>
              {courseProgress.completedAt && (
                <div className="text-sm text-muted-foreground">
                  {t('progress.completedAt', 'Completed')}:{' '}
                  {formatDate(courseProgress.completedAt)}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lesson Progress List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">
                {t('progress.lessonProgress', 'Lesson Progress')}
              </CardTitle>
              <CardDescription>
                {t(
                  'progress.manageLessons',
                  'View and manage your lesson progress'
                )}
              </CardDescription>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t('progress.filter', 'Filter')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t('progress.all', 'All Lessons')}
                </SelectItem>
                <SelectItem value="NOT_STARTED">
                  {t('progress.notStarted', 'Not Started')}
                </SelectItem>
                <SelectItem value="IN_PROGRESS">
                  {t('progress.inProgress', 'In Progress')}
                </SelectItem>
                <SelectItem value="COMPLETED">
                  {t('progress.completed', 'Completed')}
                </SelectItem>
                <SelectItem value="FAILED">
                  {t('progress.failed', 'Failed')}
                </SelectItem>
                <SelectItem value="SKIPPED">
                  {t('progress.skipped', 'Skipped')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-3">
              {filteredLessons.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t('progress.noLessons', 'No lessons found')}</p>
                </div>
              ) : (
                filteredLessons.map(lesson => (
                  <Card key={lesson.lessonId}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          {getStatusIcon(lesson.status)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-base">
                                {lesson.lessonTitle}
                              </h4>
                              {lesson.optionalLesson && (
                                <Badge variant="outline" className="text-xs">
                                  {t('progress.optional', 'Optional')}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                              {getStatusBadge(lesson.status)}
                              {lesson.lastAccessedAt && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {t(
                                    'progress.lastAccessed',
                                    'Last accessed'
                                  )}: {formatDate(lesson.lastAccessedAt)}
                                </div>
                              )}
                              {lesson.completedAt && (
                                <div className="flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {t('progress.completedAt', 'Completed')}:{' '}
                                  {formatDate(lesson.completedAt)}
                                </div>
                              )}
                            </div>
                            {lesson.result && (
                              <div className="text-sm text-muted-foreground">
                                {t('progress.result', 'Result')}:{' '}
                                {lesson.result}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProgressManagement
