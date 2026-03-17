import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { BookOpen, ArrowLeft, GraduationCap, Award } from 'lucide-react'
import { toast } from '@/hooks/useToast'
import { getCourseByTutorId } from '@/services/api/courseApi'
import type { CourseSummary } from '@/models/course'

const CoursesByTutor = () => {
  const { tutorId } = useParams<{ tutorId: string }>()
  const navigate = useNavigate()

  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (tutorId) {
      loadCourses()
    }
  }, [tutorId])

  const loadCourses = async () => {
    if (!tutorId) return

    try {
      setLoading(true)
      const data = await getCourseByTutorId(tutorId)
      if (data) {
        setCourses(data)
      }
    } catch (error) {
      console.error('Error loading courses:', error)
      toast({
        title: 'Error',
        description: 'Failed to load instructor courses',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCourseClick = (courseId: number) => {
    navigate(`/course/${courseId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-64 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-500 text-white py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 text-white hover:bg-orange-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-full">
              <GraduationCap className="h-12 w-12" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Instructor Courses
              </h1>
              <p className="text-orange-100 text-lg">
                Explore courses taught by this instructor
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {courses.length > 0 ? (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}{' '}
                Available
              </h2>
              <p className="text-gray-600">
                Browse through all courses offered by this instructor
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => (
                <Card
                  key={course.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => handleCourseClick(course.id)}
                >
                  <div className="relative h-48 bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                    {course.pictureUrl ? (
                      <img
                        src={course.pictureUrl}
                        alt={course.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="h-16 w-16 text-white opacity-50" />
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-white text-orange-600">
                        <Award className="h-3 w-3 mr-1" />
                        Instructor Course
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <h3 className="font-bold text-xl mb-3 line-clamp-2 group-hover:text-orange-600 transition-colors">
                      {course.name}
                    </h3>

                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm text-gray-600">
                        Course ID: #{course.id}
                      </div>
                    </div>

                    <Button className="w-full bg-orange-600 hover:bg-orange-700">
                      View Course Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="py-12 text-center">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Courses Yet
              </h3>
              <p className="text-gray-600 mb-6">
                This instructor hasn't created any courses yet.
              </p>
              <Button onClick={() => navigate('/courses')} variant="outline">
                Browse All Courses
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default CoursesByTutor
