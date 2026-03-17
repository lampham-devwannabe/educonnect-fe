import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StudentScheduleComponent } from '@/components/studentSchedule'
import { SelfPacedCoursesComponent } from '@/components/SelfPacedCoursesComponent'
import { Button } from '@/components/ui/button'
import { Calendar, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

type TabType = 'onlineClass' | 'selfPaced'

export default function LearningHub() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<TabType>('selfPaced')

  return (
    <div className="min-h-screen bg-white">
      {/* Header Section */}
      <div className="w-full bg-gradient-to-r from-pink-50 to-blue-50">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl md:text-4xl font-bold text-center text-navy-900">
            {t('myLearningsPage.pageTitle')}
          </h1>
          <div className="flex items-center justify-center mt-4 text-sm text-gray-500">
            <span>{t('myLearningsPage.pageSubtitle')}</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-3 mb-6">
          <Button
            variant="ghost"
            onClick={() => setActiveTab('selfPaced')}
            className={cn(
              'px-6 py-2.5 rounded-full transition-all font-medium',
              activeTab === 'selfPaced'
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            )}
          >
            <BookOpen className="h-4 w-4 mr-2 inline" />
            {t('myLearningsPage.selfPacedCourses')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setActiveTab('onlineClass')}
            className={cn(
              'px-6 py-2.5 rounded-full transition-all font-medium',
              activeTab === 'onlineClass'
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            )}
          >
            <Calendar className="h-4 w-4 mr-2 inline" />
            {t('myLearningsPage.onlineClass')}
          </Button>
        </div>

        {/* Tab Content */}
        <div className="py-4">
          {activeTab === 'onlineClass' ? (
            <StudentScheduleComponent />
          ) : (
            <SelfPacedCoursesComponent />
          )}
        </div>
      </div>
    </div>
  )
}
