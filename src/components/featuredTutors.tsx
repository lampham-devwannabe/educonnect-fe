import {
  Star,
  Users,
  Award,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'
import { getTopTutors } from '@/services/api/tutorProfileApi'
import type { TopTutors } from '@/models/tutorProfile'
import { formatCurrency } from '@/utils/formatCurrency'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const FeaturedTutors = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [tutors, setTutors] = useState<TopTutors[]>([])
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
    const fetchTopTutors = async () => {
      try {
        setLoading(true)
        const data = await getTopTutors(6)
        setTutors(data)
      } catch (error) {
        console.error('Error fetching top tutors:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTopTutors()
  }, [])

  const handleTutorClick = (tutorId: number) => {
    navigate(`/tutor/${tutorId}`)
  }

  if (loading) {
    return (
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">{t('featuredTutors.loading')}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 py-16 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-200 rounded-full opacity-20 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-200 rounded-full opacity-20 blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Section - Carousel */}
          <div className="lg:col-span-8 order-2 lg:order-1">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex -ml-6">
                {tutors.map(tutor => (
                  <div
                    key={tutor.id}
                    className="flex-[0_0_100%] sm:flex-[0_0_80%] md:flex-[0_0_50%] min-w-0 pl-6"
                  >
                    <div
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group h-full cursor-pointer"
                      onClick={() => handleTutorClick(tutor.id)}
                    >
                      {/* Image Section */}
                      <div className="relative h-64 bg-gradient-to-br from-[#6750db] to-purple-600 overflow-hidden">
                        {tutor.avatar ? (
                          <img
                            src={tutor.avatar}
                            alt={tutor.tutorName || 'Tutor'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-24 h-24 text-white/50" />
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                          <h3 className="text-xl font-bold text-white mb-1">
                            {tutor.tutorName || 'Anonymous Tutor'}
                          </h3>
                          <p className="text-orange-300 text-sm font-medium">
                            {formatCurrency(tutor.hourlyRate)} đ
                            {t('featuredTutors.perHour')}
                          </p>
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="p-6 space-y-4">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                          <div className="text-center">
                            <div className="flex justify-center mb-1">
                              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                            </div>
                            <div className="text-lg font-bold text-gray-900">
                              {tutor.rating || 0}
                            </div>
                            <div className="text-xs text-gray-500">
                              {t('featuredTutors.stats.rating')}
                            </div>
                          </div>

                          <div className="text-center border-gray-100">
                            <div className="flex justify-center mb-1">
                              <Users className="w-5 h-5 text-[#6750db]" />
                            </div>
                            <div className="text-lg font-bold text-gray-900">
                              {tutor.studentCount || 0}
                            </div>
                            <div className="text-xs text-gray-500">
                              {t('featuredTutors.stats.students')}
                            </div>
                          </div>

                          <div className="text-center  border-gray-100">
                            <div className="flex justify-center mb-1">
                              <Award className="w-5 h-5 text-orange-500" />
                            </div>
                            <div className="text-lg font-bold text-gray-900">
                              {tutor.reviewCount || 0}
                            </div>
                            <div className="text-xs text-gray-500">
                              {t('featuredTutors.stats.reviews')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Section - Title & Description */}
          <div className="lg:col-span-4 space-y-6 order-1 lg:order-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-12 h-1 bg-purple-500 rounded-full"></div>
                <div className="text-purple-600 font-semibold uppercase tracking-wide">
                  {t('featuredTutors.sectionLabel')}
                </div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                {t('featuredTutors.title.part1')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">
                  {t('featuredTutors.title.part2')}
                </span>
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                {t('featuredTutors.description')}
              </p>
              <Button
                onClick={() => navigate('/tutors')}
                className="bg-[#6750db] hover:bg-[#5640c4] text-white px-8 py-6 text-lg rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl"
              >
                {t('featuredTutors.viewAllButton')}
              </Button>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={scrollPrev}
                variant="outline"
                size="icon"
                className="rounded-full border-2 hover:bg-[#6750db] hover:text-white hover:border-[#6750db] transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                onClick={scrollNext}
                variant="outline"
                size="icon"
                className="rounded-full border-2 hover:bg-[#6750db] hover:text-white hover:border-[#6750db] transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FeaturedTutors
