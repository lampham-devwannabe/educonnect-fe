import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  BookOpen,
  AlertCircle,
  ChevronRight,
  BookOpenCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

import { getModulesBySyllabusId } from '@/services/api/moduleApi'
import { getLessonsByModule } from '@/services/api/lessonApi'
import { useToast } from '@/hooks/useToast'
import { getCourseByID } from '@/services/api/courseApi'
import type { CourseDetails } from '@/models/course'
import type { ModuleDetail } from '@/models/module'
import type { LessonDetail } from '@/models/lesson'
import { formatCurrency } from '@/utils/formatCurrency'

export default function CourseDetailsTutor() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [course, setCourse] = useState<CourseDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [modules, setModules] = useState<ModuleDetail[]>([])
  const [lessonsMap, setLessonsMap] = useState<Map<number, LessonDetail[]>>(
    new Map()
  )
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set())
  const [syllabusLoading, setSyllabusLoading] = useState(false)

  useEffect(() => {
    const fetchCourseData = async () => {
      if (!id) return

      setLoading(true)
      try {
        const courseData = await getCourseByID(id)
        if (courseData) {
          setCourse(courseData)
        }
      } catch (error) {
        console.error('Error fetching course details:', error)
        toast({
          title: t('common.error'),
          description: t('courseDetails.errorLoadingCourse'),
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    fetchCourseData()
  }, [id, toast])

  const loadSyllabusContent = async () => {
    if (!course?.syllabus?.syllabusId) return

    setSyllabusLoading(true)
    try {
      // Fetch modules
      const modulesData = await getModulesBySyllabusId(
        course.syllabus.syllabusId
      )
      if (modulesData) {
        setModules(modulesData)

        // Fetch lessons for each module
        const lessonsData = new Map<number, LessonDetail[]>()
        for (const module of modulesData) {
          const lessons = await getLessonsByModule(module.moduleId)
          if (lessons) {
            lessonsData.set(module.moduleId, lessons)
          }
        }
        setLessonsMap(lessonsData)
      }
    } catch (error) {
      console.error('Error loading syllabus content:', error)
      toast({
        title: t('common.error'),
        description: t('courseDetails.errorLoadingSyllabus'),
        variant: 'destructive',
      })
    } finally {
      setSyllabusLoading(false)
    }
  }

  useEffect(() => {
    if (course?.syllabus?.syllabusId) {
      loadSyllabusContent()
    }
  }, [course?.syllabus?.syllabusId])

  const toggleModule = (moduleId: number) => {
    const newExpanded = new Set(expandedModules)
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId)
    } else {
      newExpanded.add(moduleId)
    }
    setExpandedModules(newExpanded)
  }

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-800',
      PUBLISHED: 'bg-green-100 text-green-800',
      ARCHIVED: 'bg-red-100 text-red-800',
    }
    return (
      <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
        {t(`courseDetails.statusBadge.${status}`) || status}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Skeleton className="h-64 w-full mb-6" />
            <Skeleton className="h-96 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Card>
          <CardContent className="pt-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {t('courseDetails.notFound')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('courseDetails.notFoundDesc')}
            </p>
            <Button onClick={() => navigate('/dashboard/courses/tutor')}>
              {t('courseDetails.backToCourses')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard/courses/tutor')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('courseDetails.backToCourses')}
        </Button>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/course/${course.id}`)}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            {t('courseDetails.viewPublicPage')}
          </Button>
          <Button
            variant="default"
            onClick={() => navigate(`/dashboard/courses/tutor/${course.id}/lessons`)}
          >
            <BookOpenCheck className="h-4 w-4 mr-2" />
            {t('courseDetails.viewLessonsAndDiscussions')}
          </Button>
        </div>
      </div>

      {/* Course Title */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {course.name}{' '}
        <Badge variant={course.status === 'ACTIVE' ? 'default' : 'green'}>
          {t(`courseDetails.statusBadge.${course.status}`) || course.status}
        </Badge>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Course Info */}
        <div className="space-y-6">
          {/* Combined Image and Course Information */}
          <Card>
            <CardContent className="p-6 space-y-4">
              {/* Image or Name Fallback */}
              {course.pictureUrl ? (
                <img
                  src={course.pictureUrl}
                  alt={course.name}
                  className="w-full h-48 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg">
                  <span className="text-2xl font-medium text-gray-500">
                    {t('courseDetails.image')}
                  </span>
                </div>
              )}

              {/* Course Information */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">
                    {t('courseDetails.courseInformation')}
                  </h3>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {t('courseDetails.type')}
                    </span>
                    <Badge variant="outline">
                      {t(`courseDetails.typeBadge.${course.type}`) ||
                        course.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {t('courseDetails.price')}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(course.price || 0)} đ
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {t('courseDetails.enrolledStudents')}
                    </span>
                    <span className="font-semibold">
                      {course.totalEnrolled}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {t('courseDetails.quickStats')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">
                  {course.totalEnrolled}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {t('students')}
                </div>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {formatCurrency(course.price || 0)} đ
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {t('courseDetails.price')}
                </div>
              </div>

              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">
                  {Array.from(lessonsMap.values()).reduce(
                    (sum, lessons) => sum + lessons.length,
                    0
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {t('courseDetails.lessons')}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Syllabus Info */}
        <div className="lg:col-span-2">
          {course.syllabus ? (
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{t('courseDetails.syllabus')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    {course.syllabus.name}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {course.syllabus.description}
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-4 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.level')}
                    </div>
                    <div className="font-semibold">{course.syllabus.level}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.status')}
                    </div>
                    {getStatusBadge(course.syllabus.status)}
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.modules')}
                    </div>
                    <div className="font-semibold">{modules.length}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.lessons')}
                    </div>
                    <div className="font-semibold">
                      {Array.from(lessonsMap.values()).reduce(
                        (sum, lessons) => sum + lessons.length,
                        0
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row  gap-10">
                  <div className="text-sm font-semibold mb-2 text-gray-700">
                    {t('courseDetails.targetAudience')}
                  </div>
                  <div className="text-gray-600 text-sm">
                    {course.syllabus.target}
                  </div>
                </div>

                <Separator />

                {/* Modules and Lessons */}
                {syllabusLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : modules && modules.length > 0 ? (
                  <div>
                    <h4 className="font-semibold mb-3">
                      {t('courseDetails.modulesAndLessons')}
                    </h4>
                    <div className="max-h-[400px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      {modules
                        .sort((a, b) => a.orderNumber - b.orderNumber)
                        .map(module => {
                          const isExpanded = expandedModules.has(
                            module.moduleId
                          )

                          return (
                            <div
                              key={module.moduleId}
                              className="border rounded-lg"
                            >
                              <button
                                onClick={() => toggleModule(module.moduleId)}
                                className="w-full p-4 flex items-start justify-between hover:bg-gray-50 transition-colors"
                              >
                                <div className="flex items-start gap-3 flex-1 text-left">
                                  <ChevronRight
                                    className={`h-5 w-5 text-gray-400 transition-transform flex-shrink-0 mt-0.5 ${isExpanded ? 'rotate-90' : ''
                                      }`}
                                  />
                                  <div>
                                    <h5 className="font-medium">
                                      {module.title}
                                    </h5>
                                  </div>
                                </div>
                                <Badge variant="outline">
                                  {lessonsMap.get(module.moduleId)?.length || 0}{' '}
                                  {t('courseDetails.lessons')}
                                </Badge>
                              </button>
                              {isExpanded &&
                                lessonsMap.get(module.moduleId) &&
                                lessonsMap.get(module.moduleId)!.length > 0 && (
                                  <div className="px-4 pb-4 space-y-2 border-t pt-3">
                                    {lessonsMap
                                      .get(module.moduleId)!
                                      .sort(
                                        (a, b) => a.orderNumber - b.orderNumber
                                      )
                                      .map((lesson, lessonIndex) => (
                                        <div
                                          key={lesson.lessonId}
                                          className="flex items-center gap-2 text-sm pl-8"
                                        >
                                          <span className="text-gray-400">
                                            {lessonIndex + 1}.
                                          </span>
                                          <span className="flex-1">
                                            {lesson.title}
                                          </span>

                                        </div>
                                      ))}
                                  </div>
                                )}
                            </div>
                          )
                        })}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-8">
                    {t('courseDetails.noModules')}
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center py-12">
                <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  {t('courseDetails.noSyllabusAvailable')}
                </h3>
                <p className="text-gray-500 text-sm">
                  {t('courseDetails.noSyllabusDesc')}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
