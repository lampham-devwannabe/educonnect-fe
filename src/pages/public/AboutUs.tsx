import React from 'react'
import { CheckCircle, Users, Award } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const AboutUs: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-[#151339] text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            {t('public.aboutUs.hero.title')}
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            {t('public.aboutUs.hero.subtitle')}
          </p>
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">
              {t('public.aboutUs.mission.title')}
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              {t('public.aboutUs.mission.description')}
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="text-[--primary] mt-1" size={24} />
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.aboutUs.mission.benefits.quality.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.aboutUs.mission.benefits.quality.text')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="text-[--primary] mt-1" size={24} />
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.aboutUs.mission.benefits.global.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.aboutUs.mission.benefits.global.text')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="text-[--primary] mt-1" size={24} />
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.aboutUs.mission.benefits.lifelong.title')}
                  </h4>
                  <p className="text-gray-600">
                    {t('public.aboutUs.mission.benefits.lifelong.text')}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl h-[400px] w-full overflow-hidden">
            <img
              src="/assets/custom-image/BannerImageAboutPage.jpg"
              alt={t('public.aboutUs.hero.title')}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-[--primary]">
                <Users size={24} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">
                {t('public.aboutUs.stats.students.count')}
              </h3>
              <p className="text-gray-600">
                {t('public.aboutUs.stats.students.label')}
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-[--primary]">
                <Award size={24} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">
                {t('public.aboutUs.stats.tutors.count')}
              </h3>
              <p className="text-gray-600">
                {t('public.aboutUs.stats.tutors.label')}
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-[--primary]">
                <CheckCircle size={24} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">
                {t('public.aboutUs.stats.satisfaction.count')}
              </h3>
              <p className="text-gray-600">
                {t('public.aboutUs.stats.satisfaction.label')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutUs
