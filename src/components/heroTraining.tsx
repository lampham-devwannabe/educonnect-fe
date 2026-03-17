import { Button } from '@/components/ui/button'
import { Users, BookOpen, GraduationCap, TrendingUp } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const HeroTraining = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000, stopOnInteraction: false }),
  ])

  const statistics = [
    {
      icon: Users,
      label: t('heroTraining.statistics.activeStudents'),
      value: '1,000+',
      color: 'text-blue-600',
    },
    {
      icon: BookOpen,
      label: t('heroTraining.statistics.onlineCourses'),
      value: '100+',
      color: 'text-purple-600',
    },
    {
      icon: GraduationCap,
      label: t('heroTraining.statistics.expertTutors'),
      value: '200+',
      color: 'text-orange-600',
    },
    {
      icon: TrendingUp,
      label: t('heroTraining.statistics.successRate'),
      value: '90%',
      color: 'text-green-600',
    },
  ]

  const slides = [
    {
      id: 1,
      title: t('heroTraining.slides.welcome.title'),
      subtitle: t('heroTraining.slides.welcome.subtitle'),
      description: t('heroTraining.slides.welcome.description'),
      image:
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&h=500&fit=crop',
      buttonText: null,
      buttonLink: null,
    },
    {
      id: 2,
      title: t('heroTraining.slides.tutors.title'),
      subtitle: t('heroTraining.slides.tutors.subtitle'),
      description: t('heroTraining.slides.tutors.description'),
      image:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&h=500&fit=crop',
      buttonText: t('heroTraining.slides.tutors.buttonText'),
      buttonLink: '/tutors',
    },
    {
      id: 3,
      title: t('heroTraining.slides.courses.title'),
      subtitle: t('heroTraining.slides.courses.subtitle'),
      description: t('heroTraining.slides.courses.description'),
      image:
        'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=500&h=500&fit=crop',
      buttonText: t('heroTraining.slides.courses.buttonText'),
      buttonLink: '/courses',
    },
  ]

  const handleNavigation = (link: string | null) => {
    if (link) {
      navigate(link)
    }
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 py-16">
      <div className="container mx-auto px-4">
        {/* Carousel Section */}
        <div className="mb-16 relative">
          <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
            <div className="flex">
              {slides.map(slide => (
                <div key={slide.id} className="flex-[0_0_100%] min-w-0">
                  <div className="grid md:grid-cols-2 gap-8 items-center px-4">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <p className="text-orange-500 font-semibold text-sm uppercase tracking-wide">
                          {slide.subtitle}
                        </p>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                          {slide.title}
                        </h1>
                      </div>
                      <p className="text-gray-600 text-lg leading-relaxed">
                        {slide.description}
                      </p>
                      {slide.buttonText && slide.buttonLink && (
                        <Button
                          onClick={() => handleNavigation(slide.buttonLink)}
                          className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl"
                        >
                          {slide.buttonText}
                        </Button>
                      )}
                    </div>
                    <div className="flex justify-center">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="rounded-2xl shadow-2xl w-full max-w-md object-cover h-[400px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slide Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => emblaApi?.scrollTo(index)}
                className="w-2 h-2 rounded-full bg-gray-300 hover:bg-orange-500 transition-all duration-300"
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Statistics Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {statistics.map(stat => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className={`${stat.color} p-3 bg-gray-50 rounded-full`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HeroTraining
