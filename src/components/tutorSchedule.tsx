import { useEffect, useState } from 'react'
import { getTutorSchedule } from '@/services/api/studentApi'
import type { AvailabilityData, SlotData } from '@/models/schedule'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from './ui/card'
import { Badge } from './ui/badge'
import { Loader2, CalendarCheck, Calendar } from 'lucide-react'
import { startOfWeek, addDays, isSameDay, format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { toast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'
import WeekSelector from '@/components/WeekSelector'
import {
  getDayLabels,
  getDayLabelsShort,
} from '@/pages/admin/schedule/utils/scheduleUtils'
import { useAuth } from '@/providers/AuthProvider'

interface TutorScheduleProps {
  tutorId: string
}

const SLOT_TIMES: Record<number, string> = {
  1: '7:00 - 8:30',
  2: '8:30 - 10:00',
  3: '10:00 - 11:30',
  4: '11:30 - 13:00',
  5: '13:00 - 14:30',
  6: '14:30 - 16:00',
  7: '16:00 - 17:30',
  8: '17:30 - 19:00',
  9: '19:00 - 20:30',
  10: '20:30 - 22:00',
}

export const TutorScheduleComponent = ({ tutorId }: TutorScheduleProps) => {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const dayLabels = getDayLabels(t)
  const dayLabelsShort = getDayLabelsShort(t)
  const [availabilityData, setAvailabilityData] =
    useState<AvailabilityData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasNoScheduleSetup, setHasNoScheduleSetup] = useState(false)
  const [currentWeek, setCurrentWeek] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })

  const TIME_SLOTS = Object.entries(SLOT_TIMES).map(([num, time]) => ({
    slotNumber: parseInt(num),
    name: `${t('studentSchedule.slot')} ${num}`,
    startTime: time.split(' - ')[0],
    endTime: time.split(' - ')[1],
  }))

  useEffect(() => {
    if (!tutorId) {
      setIsLoading(false)
      return
    }

    const fetchSchedule = async () => {
      setIsLoading(true)
      setHasNoScheduleSetup(false)

      // Check if user is not authenticated
      // if (!isAuthenticated) {
      //   setHasNoScheduleSetup(true)
      //   setIsLoading(false)
      //   return
      // }

      try {
        const startDateStr = format(currentWeek, 'yyyy-MM-dd')
        const data = await getTutorSchedule(tutorId, startDateStr)
        setAvailabilityData(data)
      } catch (error: any) {
        console.error('Error fetching tutor schedule:', error)

        // Check for error code 1018 (tutor hasn't set schedule)
        if (error?.response?.data?.code === 1018) {
          setHasNoScheduleSetup(true)
        } else {
          toast({
            title: t('common.error'),
            description: t('profilePage.failedToLoadSchedule'),
            variant: 'destructive',
          })
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchSchedule()
  }, [tutorId, currentWeek, isAuthenticated])

  const handleWeekChange = (week: Date) => {
    setCurrentWeek(week)
  }

  const isToday = (date: Date) => {
    return isSameDay(date, new Date())
  }

  const getSlotForDay = (day: number, slotNumber: number): SlotData | null => {
    if (!availabilityData) return null

    const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
    if (!dayData) return null

    return dayData.slots.find(s => s.slotNumber === slotNumber) || null
  }

  const getDateForDay = (day: number): string => {
    let dayDate = new Date(currentWeek)
    const daysOffset = day === 0 ? 6 : day - 1
    dayDate = addDays(dayDate, daysOffset)
    return format(dayDate, 'dd/MM')
  }

  const getSlotStatus = (slot: SlotData | null) => {
    if (!slot) return 'empty'
    if (slot.slotStatus === 'BOOKED') return 'booked'
    if (slot.slotStatus === 'AVAILABLE') return 'available'
    if (slot.slotStatus === 'EXCEPTION') return 'exception'
    return 'empty'
  }

  const getSlotColor = (status: string) => {
    if (status === 'available') {
      return 'bg-green-50 border-green-300'
    }
    return 'bg-white border-gray-200 border-dashed'
  }

  if (!tutorId) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-center text-destructive">
            {t('tutorDetails.sections.schedule.noTutorId')}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {t('tutorDetails.sections.schedule.title')}
            </CardTitle>
            <CardDescription className="text-sm mt-1">
              {t('tutorDetails.sections.schedule.description')}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        <WeekSelector
          currentWeek={currentWeek}
          onWeekChange={handleWeekChange}
          disabled={isLoading}
          className="mb-4 sm:mb-6"
        />

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-gray-500" />
            <span className="ml-3 text-sm sm:text-base text-gray-500">
              {t('studentSchedule.loading')}
            </span>
          </div>
        ) : hasNoScheduleSetup ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-center mb-2">
              {t('tutorDetails.sections.schedule.noScheduleSetup.title')}
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-md">
              {t('tutorDetails.sections.schedule.noScheduleSetup.description')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden rounded-lg border">
                <table className="min-w-full border-collapse">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="sticky left-0 z-10 bg-muted/50 p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm w-16 sm:w-24">
                        {t('studentSchedule.slot')}
                      </th>
                      {[1, 2, 3, 4, 5, 6, 0].map(day => (
                        <th
                          key={day}
                          className={cn(
                            'p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm min-w-[48px] sm:min-w-[80px]',
                            isToday(
                              addDays(weekStart, day === 0 ? 6 : day - 1)
                            ) && 'bg-blue-50'
                          )}
                        >
                          <div className="flex flex-col items-center justify-center gap-0.5">
                            <span className="hidden sm:inline">
                              {dayLabels[day as keyof typeof dayLabels]}
                            </span>
                            <span className="sm:hidden font-medium">
                              {
                                dayLabelsShort[
                                day as keyof typeof dayLabelsShort
                                ]
                              }
                            </span>
                            <span className="text-[10px] sm:text-xs text-muted-foreground font-normal">
                              {getDateForDay(day)}
                            </span>
                            {isToday(
                              addDays(weekStart, day === 0 ? 6 : day - 1)
                            ) && (
                                <Badge
                                  variant="default"
                                  className="text-[10px] px-1.5 py-0 h-4"
                                >
                                  {t('common.today')}
                                </Badge>
                              )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {TIME_SLOTS.map(slot => (
                      <tr
                        key={slot.slotNumber}
                        className={cn(
                          'transition-colors',
                          slot.slotNumber % 2 === 0
                            ? 'bg-background'
                            : 'bg-muted/10'
                        )}
                      >
                        <td className="sticky left-0 z-10 bg-background p-1.5 sm:p-2 border text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="font-medium text-xs sm:text-sm">
                              {slot.name}
                            </div>
                            <div className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                              {slot.startTime.substring(0, 5)} -{' '}
                              {slot.endTime.substring(0, 5)}
                            </div>
                          </div>
                        </td>

                        {[1, 2, 3, 4, 5, 6, 0].map(day => {
                          const slotData = getSlotForDay(day, slot.slotNumber)
                          const status = getSlotStatus(slotData)
                          const isTodayCell = isToday(
                            addDays(weekStart, day === 0 ? 6 : day - 1)
                          )

                          return (
                            <td
                              key={day}
                              className={cn(
                                'p-0.5 sm:p-1 border min-w-[60px] sm:min-w-[140px] max-w-[60px] sm:max-w-[140px]',
                                isTodayCell && 'bg-blue-50/30'
                              )}
                            >
                              <div
                                className={cn(
                                  'h-14 sm:h-16 w-full rounded flex items-center justify-center border-2',
                                  getSlotColor(status)
                                )}
                              >
                                {status === 'available' && (
                                  <CalendarCheck className="w-5 h-5 flex-shrink-0 text-green-600" />
                                )}
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 text-xs sm:text-sm">
          <div className="flex items-center">
            <div className="h-5 w-5 sm:h-6 sm:w-6 bg-green-50 border-2 border-green-300 rounded flex items-center justify-center mr-2">
              <CalendarCheck className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            </div>
            <span>{t('tutorDetails.sections.schedule.legend.available')}</span>
          </div>
          <div className="flex items-center">
            <div className="h-5 w-5 sm:h-6 sm:w-6 bg-white border-2 border-gray-300 rounded mr-2"></div>
            <span>
              {t('tutorDetails.sections.schedule.legend.notAvailable')}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
