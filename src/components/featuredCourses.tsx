import { Star, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'
import { getTopCourses } from '@/services/api/courseApi'
import type { TopCourse } from '@/models/course'
import { formatCurrency } from '@/utils/formatCurrency'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const FeaturedCourses = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [courses, setCourses] = useState<TopCourse[]>([])
  const [loading, setLoading] = useState(true)

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: true,
    slidesToScroll: 1,
  })

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])

  useEffect(() => {
    const fetchTopCourses = async () => {
      try {
        setLoading(true)
        const data = await getTopCourses(6)
        setCourses(data)
      } catch (error) {
        console.error('Error fetching top courses:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTopCourses()
  }, [])

  const handleCourseClick = (courseId: number) => {
    navigate(`/course/${courseId}`)
  }

  if (loading) {
    return (
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">{t('featuredCourses.loading')}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-orange-50 via-purple-50 to-blue-50 py-16 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-200 rounded-full opacity-20 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200 rounded-full opacity-20 blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Section - Title & Description */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-12 h-1 bg-orange-500 rounded-full"></div>
                <div className="text-orange-500 font-semibold uppercase tracking-wide">
                  {t('featuredCourses.sectionLabel')}
                </div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                {t('featuredCourses.title.part1')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-600">
                  {t('featuredCourses.title.part2')}
                </span>
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                {t('featuredCourses.description')}
              </p>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={scrollPrev}
                variant="outline"
                size="icon"
                className="rounded-full border-2 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                onClick={scrollNext}
                variant="outline"
                size="icon"
                className="rounded-full border-2 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Right Section - Carousel */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex -ml-6">
                {courses.map(course => (
                  <div
                    key={course.id}
                    className="flex-[0_0_100%] sm:flex-[0_0_80%] md:flex-[0_0_50%] min-w-0 pl-6"
                  >
                    <div
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group h-full cursor-pointer"
                      onClick={() => handleCourseClick(course.id)}
                    >
                      <div className="relative overflow-hidden">
                        {course.pictureUrl ? (
                          <img
                            src={course.pictureUrl}
                            alt={course.name}
                            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-48 bg-[#614BD4] flex items-center justify-center">
                            <BookOpen className="h-16 w-16 text-white" />
                          </div>
                        )}
                        <Badge className="absolute top-4 right-4 bg-orange-500 hover:bg-orange-600 text-white">
                          {course.type === 'ONLINE'
                            ? t('featuredCourses.courseType.online')
                            : t('featuredCourses.courseType.selfPaced')}
                        </Badge>
                      </div>

                      <div className="p-6 space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 min-h-[3.5rem]">
                          {course.name}
                        </h3>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          {course.tutorAvatar ? (
                            <img
                              src={course.tutorAvatar}
                              alt={course.tutorName}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-[#6750db] rounded-full flex items-center justify-center text-white font-semibold">
                              {course.tutorName?.charAt(0) || 'T'}
                            </div>
                          )}
                          <span>{course.tutorName}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold text-gray-900">
                              {course.averageRating ? course.averageRating.toFixed(1) : 0}
                            </span>
                            <span className="text-sm text-gray-500">
                              ({course.reviewsCount})
                            </span>
                          </div>
                          <span className="text-xl font-bold text-[#6750db]">
                            {formatCurrency(course.price)}đ
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FeaturedCourses
