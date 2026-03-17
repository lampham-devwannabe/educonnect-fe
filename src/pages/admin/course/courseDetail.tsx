import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  ArrowLeft,
  BookOpen,
  Edit,
  Trash2,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'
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
import { getCourseByID, deleteCourse } from '@/services/api/courseApi'
import { toast } from '@/hooks/useToast'
import type { CourseDetails } from '@/models/course'
import { useTranslation } from 'react-i18next'

import { formatCurrency } from '@/utils/formatCurrency'

const CourseDetail = () => {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [course, setCourse] = useState<CourseDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set())
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)

  useEffect(() => {
    if (id) {
      loadCourse()
    }
  }, [id])

  const loadCourse = async () => {
    if (!id) return

    try {
      setLoading(true)
      const data = await getCourseByID(id)
      if (data) {
        setCourse(data)
      }
    } catch (error) {
      console.error('Error loading course:', error)
      toast({
        title: t('common.error'),
        description: t('courseDetails.loadCourseFailed'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!course) return

    setIsDeleting(true)
    try {
      await deleteCourse(course.id)
      toast({
        title: t('common.success'),
        description: t('courseDetails.deleteSuccess'),
      })
      navigate('/dashboard/courses')
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('courseDetails.deleteFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

  const toggleModule = (moduleId: number) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev)
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId)
      } else {
        newSet.add(moduleId)
      }
      return newSet
    })
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'PLANNED':
        return 'orange'
      case 'ONGOING':
        return 'green'
      case 'INACTIVE':
        return 'red'
      default:
        return 'outline'
    }
  }

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'ONLINE':
        return 'bg-blue-500 text-white'
      case 'SELF_PACED':
        return 'bg-gray-500 text-white'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-full w-full" />
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {t('courseDetails.notFound')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('courseDetails.notFoundDesc')}
            </p>
            <Button onClick={() => navigate('/dashboard/courses')}>
              {t('courseDetails.backToCourseList')}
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
          onClick={() => {
            // Preserve search params when going back
            const params = new URLSearchParams(searchParams)
            navigate(`/dashboard/courses?${params.toString()}`)
          }}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('courseDetails.backToCourseList')}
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
            variant="outline"
            onClick={() => {
              const params = new URLSearchParams(searchParams)
              navigate(
                `/dashboard/course/edit/${course.id}?${params.toString()}`
              )
            }}
          >
            <Edit className="h-4 w-4 mr-2" />
            {t('courseDetails.editCourseBtn')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {t('courseDetails.delete')}
          </Button>
        </div>
      </div>

      {/* Course Title */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {course.name}{' '}
        <Badge variant={getStatusBadgeVariant(course.status)}>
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
                    <Badge className={getTypeBadgeColor(course.type)}>
                      {t(`courseDetails.typeBadge.${course.type}`) ||
                        course.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {t('courseDetails.price')}
                    </span>
                    <span className="font-semibold">
                      {' '}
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

          {/* Instructor Info */}
          <Card>
            <CardHeader>
              <CardTitle>{t('courseDetails.instructor')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={course.tutor?.avatar || ''} />
                  <AvatarFallback className="bg-orange-500 text-white">
                    {course.tutor?.firstName?.charAt(0)}
                    {course.tutor?.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {course.tutor?.firstName} {course.tutor?.lastName}
                  </h3>
                  <p className="text-sm text-gray-600">
                    @{course.tutor?.username}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() =>
                  navigate(`/tutor/${course.tutor?.tutorProfileId}`)
                }
              >
                {t('courseDetails.viewProfile')}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Course Description and Syllabus Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Description */}
          {course.description && (
            <Card>
              <CardHeader>
                <CardTitle>{t('courseDetails.description')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-gray-700 text-sm">
                  {isDescriptionExpanded || course.description.length <= 150 ? (
                    <p className="whitespace-pre-wrap">{course.description}</p>
                  ) : (
                    <p className="whitespace-pre-wrap">
                      {course.description.slice(0, 150)}...{' '}
                    </p>
                  )}
                  {course.description.length > 150 && (
                    <button
                      onClick={() =>
                        setIsDescriptionExpanded(!isDescriptionExpanded)
                      }
                      className="text-blue-600 hover:text-blue-700 font-medium mt-2 inline-block"
                    >
                      {isDescriptionExpanded
                        ? t('courseDetails.showLess')
                        : t('courseDetails.readMore')}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Syllabus */}
          {course.syllabus ? (
            <Card>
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
                    <Badge
                      variant={getStatusBadgeVariant(course.syllabus.status)}
                    >
                      {t(
                        `courseDetails.statusBadge.${course.syllabus.status}`
                      ) || course.syllabus.status}
                    </Badge>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.modules')}
                    </div>
                    <div className="font-semibold">
                      {course.syllabus.totalModules}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      {t('courseDetails.lessons')}
                    </div>
                    <div className="font-semibold">
                      {course.syllabus.totalLessons}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold mb-2 text-gray-700">
                    {t('courseDetails.targetAudience')}
                  </div>
                  <p className="text-gray-600 text-sm">
                    {course.syllabus.target}
                  </p>
                </div>

                <Separator />

                {/* Modules and Lessons */}
                {course.syllabus.modules &&
                  course.syllabus.modules.length > 0 ? (
                  <div>
                    <h4 className="font-semibold mb-3">
                      {t('courseDetails.modulesAndLessons')}
                    </h4>
                    <div className="h-[500px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      {course.syllabus.modules.map(module => {
                        const isExpanded = expandedModules.has(module.moduleId)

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
                                {module.lessons?.length || 0}{' '}
                                {t('courseDetails.lessons')}
                              </Badge>
                            </button>
                            {isExpanded &&
                              module.lessons &&
                              module.lessons.length > 0 && (
                                <div className="px-4 pb-4 space-y-2 border-t pt-3">
                                  {module.lessons.map((lesson, lessonIndex) => (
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
                ) : null}

                <a
                  className=" flex flex-end text-blue-500 underline"
                  href={`/dashboard/syllabus/view/${course.syllabus.syllabusId}`}
                >
                  {t('courseDetails.viewFullSyllabus')}
                </a>
              </CardContent>
            </Card>
          ) : (
            <Card className="flex items-center justify-center">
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

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('courseDetails.deleteDialogTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('courseDetails.deleteDialogDesc')} "{course.name}".{' '}
              {t('courseDetails.deleteDialogAction')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('courseDetails.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting
                ? t('courseDetails.deleting')
                : t('courseDetails.deleteBtn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default CourseDetail
