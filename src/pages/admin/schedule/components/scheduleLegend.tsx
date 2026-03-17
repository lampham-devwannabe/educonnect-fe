import {
  CalendarCheck2,
  CalendarCheck,
  CalendarX2,
  CalendarSync,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

const scheduleLegend = () => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 text-xs sm:text-sm">
      <div className="flex items-center">
        <div className="h-5 w-5 sm:h-6 sm:w-6 bg-green-50 border-2 border-green-300 rounded flex items-center justify-center mr-2">
          <CalendarCheck2 className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
        </div>
        <span>{t('scheduleLegend.available')}</span>
      </div>

      <div className="flex items-center">
        <div className="h-5 w-5 sm:h-6 sm:w-6 bg-blue-50 border-2 border-blue-300 rounded flex items-center justify-center mr-2">
          <CalendarCheck className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
        </div>
        <span>{t('scheduleLegend.booked')}</span>
      </div>

      <div className="flex items-center">
        <div className="h-5 w-5 sm:h-6 sm:w-6 bg-amber-50 border-2 border-amber-300 rounded flex items-center justify-center mr-2">
          <CalendarX2 className="w-3 h-3 sm:w-4 sm:h-4 text-amber-600" />
        </div>
        <span>{t('scheduleLegend.exception')}</span>
      </div>

      <div className="flex items-center">
        <div className="h-5 w-5 sm:h-6 sm:w-6 bg-purple-50 border-2 border-purple-300 rounded flex items-center justify-center mr-2">
          <CalendarSync className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
        </div>
        <span>{t('scheduleLegend.makeup')}</span>
      </div>

      <div className="flex items-center">
        <div className="h-5 w-5 sm:h-6 sm:w-6 bg-white border-2 border-gray-300 rounded mr-2"></div>
        <span>{t('scheduleLegend.unregistered')}</span>
      </div>
    </div>
  )
}

export default scheduleLegend
