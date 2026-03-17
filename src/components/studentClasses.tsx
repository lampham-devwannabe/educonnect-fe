import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
import { ClassCard } from './ui/classCard'
import { getUserClasses } from '@/services/api/classApi'
import { toast } from '@/hooks/useToast'
import type { Class } from '@/models/class'

export const StudentClasses = () => {
  const { t } = useTranslation()
  const [studentClasses, setStudentClasses] = useState<Class[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchStudentClasses()
  }, [])

  const fetchStudentClasses = async () => {
    try {
      setIsLoading(true)
      const classes = await getUserClasses()
      setStudentClasses(classes)
    } catch (error) {
      console.error('Failed to fetch student classes:', error)
      toast({
        title: t('common.error'),
        description: t('profilePage.failedToLoadClasses'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    )
  }

  if (studentClasses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto space-y-4">
          <div className="text-6xl">📚</div>
          <p className="text-lg font-semibold text-muted-foreground">
            {t('profilePage.noClassesEnrolled')}
          </p>
          <p className="text-sm text-gray-500">
            {t('profilePage.exploreClasses')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-[800px] overflow-hidden rounded-lg border bg-card">
      <ScrollArea className="h-full w-full">
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 p-3 md:p-4">
          {studentClasses.map(classItem => (
            <ClassCard key={classItem.classId} classData={classItem} />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
