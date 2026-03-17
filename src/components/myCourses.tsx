import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, ChevronRight } from 'lucide-react'
//import { getMyCourse } from "@/services/api/courseApi";
import type { MyCourse } from '@/models/course'
import type { RootState } from '@/redux/store'
import { roles } from '@/constants/const'
import { getMyCourse } from '@/services/api/courseApi'

const MyCourses = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const userState = useSelector((state: RootState) => state.user)
  const [courses, setCourses] = useState<MyCourse[]>([])
  const [loading, setLoading] = useState(false)

  const isStudent =
    userState.isAuthenticated &&
    userState.currentUser?.roleName === roles.STUDENT

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        setLoading(true)
        if (!isStudent) return
        const data = await getMyCourse('ALL')
        setCourses(data.slice(0, 3))
      } catch (error) {
        console.error('Error fetching my courses:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMyCourses()
  }, [isStudent])

  if (!isStudent) return null

  // Don't render if there are no courses and not loading
  if (!loading && courses.length === 0) return null

  return (
    <div className="bg-gradient-to-br from-pink-50 to-blue-50 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {t('myCourses.title')}
            </h2>
            <p className="text-gray-600 text-lg">{t('myCourses.subtitle')}</p>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-xl" />
                <CardContent className="p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <Card
                key={course.id}
                className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(`/course/${course.id}`)}
              >
                <div className="relative h-48 bg-gradient-to-br from-[#6750db] to-purple-600 overflow-hidden">
                  {course.pictureUrl ? (
                    <img
                      src={course.pictureUrl}
                      alt={course.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-white/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-bold text-white line-clamp-2">
                      {course.name}
                    </h3>
                  </div>
                </div>

                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        {t('myCourses.lessons')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {course.completedLessons}/{course.totalLessons}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {t('myCourses.progress')}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {course.progressPercentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-[#6750db] h-2 rounded-full transition-all"
                          style={{ width: `${course.progressPercentage}%` }}
                        />
                      </div>
                    </div>

                    {course.latestLesson && (
                      <div className="pt-2 border-t">
                        <span className="text-xs text-gray-500">
                          {t('myCourses.latestLesson')}
                        </span>
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">
                          {course.latestLesson.title}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-8 flex justify-center md:hidden">
          <Button
            onClick={() => navigate('/my-courses')}
            variant="outline"
            className="flex items-center gap-2"
          >
            {t('myCourses.viewAllButton')}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export default MyCourses
