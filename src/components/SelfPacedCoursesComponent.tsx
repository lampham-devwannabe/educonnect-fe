import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { getMyCourse } from '@/services/api/courseApi'
import type { MyCourse } from '@/models/course'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { BookOpen, Clock, Loader2, GraduationCap } from 'lucide-react'
import { toast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'

type CourseFilter = 'inProgress' | 'completed'

export const SelfPacedCoursesComponent = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [courses, setCourses] = useState<MyCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<CourseFilter>('inProgress')

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    setIsLoading(true)
    try {
      const data = await getMyCourse('ALL')
      setCourses(data)
    } catch (error) {
      console.error('Error fetching courses:', error)
      toast({
        title: t('common.error'),
        description: t('myLearningsPage.errorLoadingCourses'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredCourses = courses.filter(course => {
    if (activeFilter === 'inProgress') {
      return course.progressPercentage < 100
    } else {
      return course.progressPercentage === 100
    }
  })

  const handleCourseClick = (course: MyCourse) => {
    if (course.classId) {
      // Include lessonId if available to auto-expand the correct module
      if (course.latestLesson) {
        navigate(
          `/class/${course.classId}?lessonId=${course.latestLesson.lessonId}`
        )
      } else {
        navigate(`/class/${course.classId}`)
      }
    }
  }

  const handleContinueLearning = (course: MyCourse) => {
    if (course.classId && course.latestLesson) {
      // Navigate to class details with lesson ID as query parameter
      navigate(
        `/class/${course.classId}?lessonId=${course.latestLesson.lessonId}`
      )
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-3 text-gray-500">
          {t('myLearningsPage.loadingCourses')}
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className="flex gap-3 mb-6">
        <Button
          variant="ghost"
          onClick={() => setActiveFilter('inProgress')}
          className={cn(
            'px-6 py-2.5 rounded-full transition-all font-medium',
            activeFilter === 'inProgress'
              ? 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          )}
        >
          {t('myLearningsPage.inProgress')}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setActiveFilter('completed')}
          className={cn(
            'px-6 py-2.5 rounded-full transition-all font-medium',
            activeFilter === 'completed'
              ? 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          )}
        >
          {t('myLearningsPage.completed')}
        </Button>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {activeFilter === 'inProgress'
                ? t('myLearningsPage.noCoursesInProgress')
                : t('myLearningsPage.noCoursesCompleted')}
            </h3>
            <p className="text-gray-500 mb-6 max-w-md">
              {t('myLearningsPage.exploreSelfPacedCourses')}
            </p>
            <Button
              onClick={() => navigate('/courses')}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              {t('exploreCourses')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <Card
              key={course.id}
              className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={() => handleCourseClick(course)}
            >
              {/* Course Image */}
              <div className="relative h-48 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
                {course.pictureUrl ? (
                  <img
                    src={course.pictureUrl}
                    alt={course.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-blue-300" />
                  </div>
                )}
                {/* Progress Badge */}
                <div className="absolute top-3 right-3">
                  <Badge
                    className={cn(
                      'font-semibold',
                      course.progressPercentage === 100
                        ? 'bg-green-600'
                        : 'bg-blue-600'
                    )}
                  >
                    {course.progressPercentage}%
                  </Badge>
                </div>
              </div>

              <CardContent className="p-5 space-y-4">
                {/* Course Name */}
                <h3 className="font-bold text-lg text-gray-900 line-clamp-2 min-h-[3.5rem]">
                  {course.name}
                </h3>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {t('myLearningsPage.progress')}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {course.progressPercentage}%
                    </span>
                  </div>
                  <Progress value={course.progressPercentage} className="h-2" />
                  <p className="text-xs text-gray-500">
                    {t('myLearningsPage.lessonsCompleted', {
                      completed: course.completedLessons,
                      total: course.totalLessons,
                    })}
                  </p>
                </div>

                {/* Latest Lesson */}
                {course.latestLesson && course.progressPercentage < 100 && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">
                      {t('myLearningsPage.latestLesson')}
                    </p>
                    <p className="text-sm font-medium text-gray-700 line-clamp-1">
                      {course.latestLesson.title}
                    </p>
                  </div>
                )}

                {/* Action Button */}
                {course.classId === null ? (
                  <div className="w-full p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800 text-center font-medium">
                      {t('myLearningsPage.waitingForTutor')}
                    </p>
                  </div>
                ) : (
                  <Button
                    onClick={e => {
                      e.stopPropagation()
                      if (course.progressPercentage === 100) {
                        handleCourseClick(course)
                      } else if (course.progressPercentage === 0) {
                        handleCourseClick(course)
                      } else {
                        handleContinueLearning(course)
                      }
                    }}
                    className={cn(
                      'w-full',
                      course.progressPercentage === 100
                        ? 'bg-green-600 hover:bg-green-700'
                        : course.progressPercentage === 0
                          ? 'bg-blue-600 hover:bg-blue-700'
                          : 'bg-indigo-600 hover:bg-indigo-700'
                    )}
                  >
                    {course.progressPercentage === 100 ? (
                      <>
                        <GraduationCap className="h-4 w-4 mr-2 text-white" />
                        <p className="text-white">
                          {t('myLearningsPage.review')}
                        </p>
                      </>
                    ) : course.progressPercentage === 0 ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 text-white" />
                        <p className="text-white">
                          {t('myLearningsPage.getStarted')}
                        </p>
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-4 w-4 mr-2 text-white" />
                        <p className="text-white">
                          {t('myLearningsPage.continueLearning')}
                        </p>
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
