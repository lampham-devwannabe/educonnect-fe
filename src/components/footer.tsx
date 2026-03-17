import React from 'react'
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const Footer: React.FC = () => {
  const { t } = useTranslation()

  return (
    <footer className="bg-[#151339] text-white mt-5 lg:mt-20">
      <div className="max-w-[1440px] mx-auto py-20 px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16">
          {/*=============== GET IN TOUCH! ==============*/}
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-wide">
                {t('footer.getInTouch.title')}
              </h3>
              <div className="h-1 w-12 bg-[--primary] rounded-full"></div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 group">
                <Phone className="text-[--primary] w-4 h-4" />

                <a
                  href="tel:0987654321"
                  className="text-base text-gray-300 hover:text-white transition-colors"
                >
                  0987654321
                </a>
              </div>

              <div className="flex items-center gap-4 group">
                <Mail className="text-[--primary] w-4 h-4" />

                <a
                  href="mailto:educonnect@gmail.com"
                  className="text-base text-gray-300 hover:text-white transition-colors"
                >
                  educonnect@gmail.com
                </a>
              </div>

              <div className="flex items-center gap-4 group">
                <MapPin className="text-[--primary] w-4 h-4" />

                <span className="text-base text-gray-300 group-hover:text-white transition-colors cursor-default">
                  Hanoi, Vietnam
                </span>
              </div>
            </div>
          </div>

          {/*=============== QUICK LINKS ================*/}
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-wide">
                {t('footer.quickLinks.title')}
              </h3>
              <div className="h-1 w-12 bg-[--primary] rounded-full"></div>
            </div>

            <ul className="space-y-3">
              <li>
                <a
                  href="/courses"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.quickLinks.allCourses')}
                </a>
              </li>
              <li>
                <a
                  href="/tutors"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.quickLinks.findTutors')}
                </a>
              </li>
              <li>
                <a
                  href="/login"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.quickLinks.login')}
                </a>
              </li>
              <li>
                <a
                  href="/register"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.quickLinks.signUp')}
                </a>
              </li>
            </ul>
          </div>

          {/*=============== COMPANY ================*/}
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-wide">
                {t('footer.company.title')}
              </h3>
              <div className="h-1 w-12 bg-[--primary] rounded-full"></div>
            </div>

            <ul className="space-y-3">
              <li>
                <a
                  href="/about"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.company.aboutUs')}
                </a>
              </li>
              <li>
                <a
                  href="/become-tutor"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.company.becomeTutor')}
                </a>
              </li>
              <li>
                <a
                  href="/tutors"
                  className="text-base text-gray-300 hover:text-[--primary] transition-colors flex items-center gap-2"
                >
                  <ArrowRight size={16} className="text-[--primary]" />
                  {t('footer.company.ourInstructors')}
                </a>
              </li>
            </ul>
          </div>

          {/*=============== PLATFORM ================*/}
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-wide">
                {t('footer.platform.title')}
              </h3>
              <div className="h-1 w-12 bg-[--primary] rounded-full"></div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-base text-gray-300">
                <span className="text-[--primary]">✓</span>
                <span>{t('footer.platform.expertTutors')}</span>
              </div>
              <div className="flex items-center gap-3 text-base text-gray-300">
                <span className="text-[--primary]">✓</span>
                <span>{t('footer.platform.flexibleLearning')}</span>
              </div>
              <div className="flex items-center gap-3 text-base text-gray-300">
                <span className="text-[--primary]">✓</span>
                <span>{t('footer.platform.affordableCourses')}</span>
              </div>
              <div className="flex items-center gap-3 text-base text-gray-300">
                <span className="text-[--primary]">✓</span>
                <span>{t('footer.platform.support')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer bottom */}
      <div className="py-8 border-t border-white/10 text-center">
        <span className="text-base text-gray-400">
          {t('footer.copyright', { year: 2025 })}{' '}
          <a
            className="text-sky-600 hover:text-sky-400 transition-colors"
            href="https://arcadexit.com/"
            target="_blank"
            rel="noreferrer"
          >
            Educonnect
          </a>
          . {t('footer.allRightsReserved')}
        </span>
      </div>
    </footer>
  )
}

export default Footer
