import React from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useTranslation } from 'react-i18next'

const ContactUs: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="bg-[#151339] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {t('public.contactUs.hero.title')}
          </h1>
          <p className="text-xl text-gray-300">
            {t('public.contactUs.hero.subtitle')}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {t('public.contactUs.info.title')}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {t('public.contactUs.info.description')}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-[--primary] flex-shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.contactUs.info.phone.title')}
                  </h4>
                  <p className="text-gray-600 mb-1">
                    {t('public.contactUs.info.phone.hours')}
                  </p>
                  <a
                    href="tel:0987654321"
                    className="text-[--primary] hover:underline font-medium"
                  >
                    0987654321
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-[--primary] flex-shrink-0">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.contactUs.info.email.title')}
                  </h4>
                  <p className="text-gray-600 mb-1">
                    {t('public.contactUs.info.email.text')}
                  </p>
                  <a
                    href="mailto:educonnect@gmail.com"
                    className="text-[--primary] hover:underline font-medium"
                  >
                    educonnect@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-[--primary] flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {t('public.contactUs.info.office.title')}
                  </h4>
                  <p className="text-gray-600 mb-1">
                    {t('public.contactUs.info.office.text')}
                  </p>
                  <span className="text-gray-900 font-medium block">
                    {t('public.contactUs.info.office.location')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {t('public.contactUs.form.title')}
            </h2>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t('public.contactUs.form.firstName')}
                  </label>
                  <Input
                    id="firstName"
                    placeholder={t(
                      'public.contactUs.form.firstNamePlaceholder'
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t('public.contactUs.form.lastName')}
                  </label>
                  <Input
                    id="lastName"
                    placeholder={t('public.contactUs.form.lastNamePlaceholder')}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  {t('public.contactUs.form.email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t('public.contactUs.form.emailPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="subject"
                  className="text-sm font-medium text-gray-700"
                >
                  {t('public.contactUs.form.subject')}
                </label>
                <Input
                  id="subject"
                  placeholder={t('public.contactUs.form.subjectPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-sm font-medium text-gray-700"
                >
                  {t('public.contactUs.form.message')}
                </label>
                <Textarea
                  id="message"
                  placeholder={t('public.contactUs.form.messagePlaceholder')}
                  className="min-h-[120px]"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-[--primary] hover:bg-[--primary]/90 text-white h-12 text-lg"
              >
                <Send size={18} className="mr-2" />
                {t('public.contactUs.form.sendButton')}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactUs
