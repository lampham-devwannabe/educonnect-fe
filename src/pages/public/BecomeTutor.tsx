import React from 'react'
import { DollarSign, Calendar, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'

const BecomeTutor: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <div className="bg-[#151339] text-white py-24">
        <div className="container mx-auto px-4 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-sm font-medium mb-4 backdrop-blur-sm border border-white/20">
            {t('public.becomeTutor.hero.badge')}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            {t('public.becomeTutor.hero.title')}
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            {t('public.becomeTutor.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                size="lg"
                className="bg-[--primary] hover:bg-[--primary]/90 text-white px-8 text-lg h-12"
              >
                {t('public.becomeTutor.hero.getStarted')}
              </Button>
            </Link>
            <Link to="/contact">
              <Button
                variant="outline"
                size="lg"
                className="border-white text-[#151339] hover:bg-white hover:text-[#151339] px-8 text-lg h-12"
              >
                {t('public.becomeTutor.hero.contactSupport')}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {t('public.becomeTutor.benefits.title')}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {t('public.becomeTutor.benefits.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-6">
              <DollarSign size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              {t('public.becomeTutor.benefits.earnOnTerms.title')}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {t('public.becomeTutor.benefits.earnOnTerms.text')}
            </p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
              <Calendar size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              {t('public.becomeTutor.benefits.flexibleSchedule.title')}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {t('public.becomeTutor.benefits.flexibleSchedule.text')}
            </p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-6">
              <BookOpen size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              {t('public.becomeTutor.benefits.globalImpact.title')}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {t('public.becomeTutor.benefits.globalImpact.text')}
            </p>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('public.becomeTutor.howItWorks.title')}
            </h2>
          </div>
          <div className="gap-12 items-center flex  justify-center">
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[--primary] text-white flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">
                    {t('public.becomeTutor.howItWorks.step1.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.becomeTutor.howItWorks.step1.text')}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[--primary] text-white flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">
                    {t('public.becomeTutor.howItWorks.step2.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.becomeTutor.howItWorks.step2.text')}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[--primary] text-white flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">
                    {t('public.becomeTutor.howItWorks.step3.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.becomeTutor.howItWorks.step3.text')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BecomeTutor
