import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { BookOpen, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import CourseCard from '@/components/ui/courseCard'
import { getCourseByTutorId } from '@/services/api/courseApi'
import type { CourseSummary } from '@/models/course'

import type { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'

export default function CourseTutor() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  useEffect(() => {
    const fetchTutorCoursesData = async () => {
      try {
        setLoading(true)
        setError(null)

        const coursesData = await getCourseByTutorId(currentUser?.userId || '')

        if (coursesData) {
          setCourses(coursesData)
        } else {
          setCourses([])
        }
      } catch (err) {
        console.error('Error fetching tutor courses:', err)
        setError(t('courseTutor.errorLoadingCourses'))
      } finally {
        setLoading(false)
      }
    }

    fetchTutorCoursesData()
  }, [])

  const handleCourseClick = (courseId: number) => {
    navigate(`/dashboard/courses/tutor/${courseId}`)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{t('common.error')}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => window.location.reload()} className="mt-4">
          {t('common.tryAgain')}
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Simple Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">
          {t('courseTutor.myCourses')}
        </h1>
      </div>

      {/* Course Count */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          {courses.length}{' '}
          {courses.length === 1
            ? t('courseTutor.course')
            : t('courseTutor.courses')}{' '}
          {t('courseTutor.total')}
        </p>
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('courseTutor.noCoursesYet')}
            </h3>
            <p className="text-gray-600 mb-6 max-w-sm mx-auto">
              {t('courseTutor.createFirstCourse')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(course => (
            <CourseCard
              key={course.id}
              course={course}
              onClick={handleCourseClick}
            />
          ))}
        </div>
      )}
    </div>
  )
}
