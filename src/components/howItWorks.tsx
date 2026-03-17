import { Search, UserPlus, BookOpen, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const HowItWorks = () => {
  const { t } = useTranslation()

  const steps = [
    {
      number: '01',
      icon: Search,
      title: t('howItWorks.steps.browse.title'),
      description: t('howItWorks.steps.browse.description'),
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      number: '02',
      icon: UserPlus,
      title: t('howItWorks.steps.enroll.title'),
      description: t('howItWorks.steps.enroll.description'),
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      number: '03',
      icon: BookOpen,
      title: t('howItWorks.steps.learn.title'),
      description: t('howItWorks.steps.learn.description'),
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
    },
    {
      number: '04',
      icon: TrendingUp,
      title: t('howItWorks.steps.progress.title'),
      description: t('howItWorks.steps.progress.description'),
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
  ]
  return (
    <div className="bg-gradient-to-br from-[#6750db] to-purple-600 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="text-orange-300 font-semibold uppercase tracking-wide">
            {t('howItWorks.sectionLabel')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            {t('howItWorks.title')}
          </h2>
          <p className="text-purple-100 text-lg max-w-2xl mx-auto">
            {t('howItWorks.description')}
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div key={index} className="relative">
                <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-full">
                  <div className="flex flex-col items-center text-center space-y-4">
                    {/* Step Number */}
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {step.number}
                    </div>

                    {/* Icon */}
                    <div className={`${step.bgColor} p-4 rounded-full mt-4`}>
                      <Icon className={`w-8 h-8 ${step.color}`} />
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900">
                      {step.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Arrow connector (hidden on last item and mobile) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <div className="w-8 h-0.5 bg-white/30"></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HowItWorks
