import { Card } from '@/components/ui/card'
import { useTranslation } from 'react-i18next'

const StudentTestimonials = () => {
  const { t } = useTranslation()

  const testimonials = [
    {
      id: 1,
      name: t('studentTestimonials.testimonials.student1.name'),
      avatar: '/assets/mentor-image/mentor1.png',
      comment: t('studentTestimonials.testimonials.student1.comment'),
    },
    {
      id: 2,
      name: t('studentTestimonials.testimonials.student2.name'),
      avatar: '/assets/mentor-image/mentor2.png',
      comment: t('studentTestimonials.testimonials.student2.comment'),
    },
    {
      id: 3,
      name: t('studentTestimonials.testimonials.student3.name'),
      avatar: '/assets/mentor-image/mentor3.png',
      comment: t('studentTestimonials.testimonials.student3.comment'),
    },
  ]
  return (
    <div className="hero-img-bg bg-purple-50 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="text-orange-500 font-semibold uppercase tracking-wide">
            {t('studentTestimonials.sectionLabel')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            {t('studentTestimonials.title')}
          </h2>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map(testimonial => (
            <Card
              key={testimonial.id}
              className="bg-white p-6 space-y-4 hover:shadow-lg transition-all duration-300"
            >
              {/* Student Info - Top */}
              <div className="flex items-center gap-3">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-14 h-14 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {testimonial.name}
                  </h4>
                </div>
              </div>

              {/* Comment */}
              <p className="text-gray-600 leading-relaxed">
                "{testimonial.comment}"
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export default StudentTestimonials
