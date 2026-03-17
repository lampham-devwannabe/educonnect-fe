import { useState, useEffect } from 'react'
import {
  ChevronDown,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
import { Button } from './ui/button'
import type { ModuleWithLessons } from '@/models/module'
import { useTranslation } from 'react-i18next'

interface StudentSidebarProps {
  modules: ModuleWithLessons[]
  currentLessonId?: number
  initialLessonId?: number // Lesson ID from URL to auto-expand module on initial load
  onLessonSelect: (lessonId: number) => void
  completedLessons?: Set<number>
  isLessonLocked?: (lessonId: number) => boolean
  className?: string
}

const StudentSidebar = ({
  modules,
  currentLessonId,
  initialLessonId,
  onLessonSelect,
  completedLessons = new Set(),
  isLessonLocked,
  className = '',
}: StudentSidebarProps) => {
  const { t } = useTranslation()
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set())

  // Auto-expand module containing the current lesson or initial lesson from URL
  useEffect(() => {
    const lessonIdToExpand = currentLessonId || initialLessonId

    if (lessonIdToExpand) {
      const moduleWithLesson = modules.find(module =>
        module.lessons.some(lesson => lesson.lessonId === lessonIdToExpand)
      )

      if (moduleWithLesson) {
        setExpandedModules(prev => {
          const newSet = new Set(prev).add(moduleWithLesson.moduleId)
          return newSet
        })
      }
    }
  }, [currentLessonId, initialLessonId, modules])

  const handleToggleModule = (moduleId: number) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev)
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId)
      } else {
        newSet.add(moduleId)
      }
      return newSet
    })
  }

  const handleLessonClick = (lessonId: number) => {
    onLessonSelect(lessonId)
  }

  return (
    <div className={`w-[280px] lg:w-[320px] ${className}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex h-14 items-center px-4 lg:h-[60px] lg:px-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="font-semibold">
              {t('classDetails.courseContent')}
            </span>
          </div>
        </div>

        {/* Modules & Lessons List */}
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {modules.map(module => {
              const isExpanded = expandedModules.has(module.moduleId)
              const completedCount = module.lessons.filter(lesson =>
                completedLessons.has(lesson.lessonId)
              ).length
              const totalLessons = module.lessons.length
              const isModuleCompleted = completedCount === totalLessons

              return (
                <div key={module.moduleId} className="space-y-1">
                  {/* Module Header */}
                  <Button
                    variant="ghost"
                    onClick={() => handleToggleModule(module.moduleId)}
                    className="w-full justify-start px-3 py-2 h-auto hover:bg-muted"
                  >
                    <div className="flex items-start gap-2 w-full text-left">
                      <ChevronDown
                        className={`h-4 w-4 mt-1 transition-transform flex-shrink-0 ${
                          isExpanded ? 'rotate-0' : '-rotate-90'
                        }`}
                      />
                      <div className="flex-1 min-w-0 max-w-full">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {t('classDetails.module')} {module.orderNumber}
                          </span>
                          {isModuleCompleted && (
                            <CheckCircle2 className="h-3 w-3 text-green-600" />
                          )}
                        </div>
                        <p
                          className="text-sm font-semibold text-gray-900 dark:text-white"
                          style={{
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word',
                            whiteSpace: 'normal',
                          }}
                        >
                          {module.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {completedCount}/{totalLessons}{' '}
                          {t('classDetails.lessons')}
                        </p>
                      </div>
                    </div>
                  </Button>

                  {/* Lessons List */}
                  {isExpanded && (
                    <div className="ml-6 space-y-1 border-l-2 border-muted pl-2">
                      {module.lessons.map(lesson => {
                        const isCompleted = completedLessons.has(
                          lesson.lessonId
                        )
                        const isActive = currentLessonId === lesson.lessonId
                        const isLocked = isLessonLocked
                          ? isLessonLocked(lesson.lessonId)
                          : false

                        return (
                          <Button
                            key={lesson.lessonId}
                            variant="ghost"
                            onClick={() => handleLessonClick(lesson.lessonId)}
                            disabled={isLocked}
                            className={`w-full justify-start px-3 py-2 h-auto ${
                              isActive
                                ? 'bg-primary/10 text-primary hover:bg-primary/20'
                                : isLocked
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-muted'
                            }`}
                          >
                            <div className="flex items-start gap-2 w-full text-left">
                              {/* Icon trạng thái */}
                              <div className="flex-shrink-0 mt-0.5">
                                {isLocked ? (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                ) : isCompleted ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                                ) : (
                                  <PlayCircle className="h-4 w-4 text-blue-600" />
                                )}
                              </div>

                              {/* Lesson info */}
                              <div className="flex-1 min-w-0 max-w-full">
                                <p
                                  className="text-sm font-medium"
                                  style={{
                                    wordBreak: 'break-word',
                                    overflowWrap: 'break-word',
                                    whiteSpace: 'normal',
                                  }}
                                >
                                  {lesson.title}
                                </p>
                                {lesson.durationMinutes && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {lesson.durationMinutes}{' '}
                                    {t('classDetails.minutes')}
                                  </p>
                                )}
                              </div>

                              {/* Active indicator */}
                              {isActive && (
                                <div className="w-1 h-full bg-primary rounded-full flex-shrink-0" />
                              )}
                            </div>
                          </Button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

export default StudentSidebar
