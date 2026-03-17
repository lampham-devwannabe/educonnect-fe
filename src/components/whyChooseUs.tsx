import { Award, Users, BookOpen, TrendingUp, Shield, Clock } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const WhyChooseUs = () => {
  const { t } = useTranslation()

  const benefits = [
    {
      icon: Award,
      title: t('whyChooseUs.benefits.expertTutors.title'),
      description: t('whyChooseUs.benefits.expertTutors.description'),
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
    },
    {
      icon: BookOpen,
      title: t('whyChooseUs.benefits.diverseCourses.title'),
      description: t('whyChooseUs.benefits.diverseCourses.description'),
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      icon: Clock,
      title: t('whyChooseUs.benefits.flexibleLearning.title'),
      description: t('whyChooseUs.benefits.flexibleLearning.description'),
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      icon: Users,
      title: t('whyChooseUs.benefits.activeCommunity.title'),
      description: t('whyChooseUs.benefits.activeCommunity.description'),
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      icon: Shield,
      title: t('whyChooseUs.benefits.qualityGuaranteed.title'),
      description: t('whyChooseUs.benefits.qualityGuaranteed.description'),
      color: 'text-red-500',
      bgColor: 'bg-red-50',
    },
    {
      icon: TrendingUp,
      title: t('whyChooseUs.benefits.careerGrowth.title'),
      description: t('whyChooseUs.benefits.careerGrowth.description'),
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
  ]
  return (
    <div className="bg-gradient-to-br from-gray-50 to-white py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="text-orange-500 font-semibold uppercase tracking-wide">
            {t('whyChooseUs.sectionLabel')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            {t('whyChooseUs.title')}
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            {t('whyChooseUs.description')}
          </p>
        </div>

        {/* Benefits Row - All in one line */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-100"
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className={`${benefit.bgColor} p-3 rounded-full`}>
                    <Icon className={`w-6 h-6 ${benefit.color}`} />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">
                    {benefit.title}
                  </h3>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WhyChooseUs
