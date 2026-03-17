import { useEffect, useState, useMemo } from 'react'
import { getStudentsSchedule } from '@/services/api/studentApi'
import type { StudentSchedule } from '@/models/schedule'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

import {
  Calendar,
  Video,
  Clock,
  BookOpen,
  Users,
  FileText,
  Loader2,
  CalendarCheck,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  format,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  parseISO,
  isPast,
} from 'date-fns'
import { useTranslation } from 'react-i18next'
import { toast } from '@/hooks/useToast'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import WeekSelector from '@/components/WeekSelector'
import {
  getDayLabels,
  getDayLabelsShort,
} from '@/pages/admin/schedule/utils/scheduleUtils'
import { vi } from 'date-fns/locale'

interface StudentScheduleProps {
  studentId?: string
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

export const StudentScheduleComponent = ({
  studentId,
}: StudentScheduleProps) => {
  const { t } = useTranslation()
  const dayLabels = getDayLabels(t)
  const dayLabelsShort = getDayLabelsShort(t)
  const navigate = useNavigate()
  const userState = useSelector((state: RootState) => state.user)
  const [schedules, setSchedules] = useState<StudentSchedule[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentWeek, setCurrentWeek] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )
  const [selectedSession, setSelectedSession] =
    useState<StudentSchedule | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const effectiveStudentId = studentId || userState?.currentUser?.userId || ''

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })

  const TIME_SLOTS = Object.entries(SLOT_TIMES).map(([num, time]) => ({
    slotNumber: parseInt(num),
    name: `${t('studentSchedule.slot')} ${num}`,
    startTime: time.split(' - ')[0],
    endTime: time.split(' - ')[1],
  }))
  useEffect(() => {
    if (!effectiveStudentId) {
      setIsLoading(false)
      return
    }

    const fetchSchedule = async () => {
      setIsLoading(true)
      try {
        const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 })
        const fromDate = format(currentWeek, 'yyyy-MM-dd')
        const toDate = format(weekEnd, 'yyyy-MM-dd')

        const data = await getStudentsSchedule(
          effectiveStudentId,
          fromDate,
          toDate
        )
        setSchedules(data)
      } catch (error) {
        console.error('Error fetching schedule:', error)
        toast({
          title: t('common.error'),
          description: t('profilePage.failedToLoadSchedule'),
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchSchedule()
  }, [effectiveStudentId, currentWeek])

  const scheduleGrid = useMemo(() => {
    const grid: Record<string, StudentSchedule> = {}
    schedules.forEach(schedule => {
      const key = `${schedule.sessionDate}-${schedule.slotNumber}`
      grid[key] = schedule
    })
    return grid
  }, [schedules])

  const handleWeekChange = (week: Date) => {
    setCurrentWeek(week)
  }

  const handleJoinMeeting = (url: string) => {
    if (!url) {
      toast({
        title: t('common.error'),
        description: t('profilePage.noMeetingLink'),
        variant: 'destructive',
      })
      return
    }
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const isToday = (date: Date) => {
    return isSameDay(date, new Date())
  }

  const getSessionForSlot = (
    day: number,
    slotNumber: number
  ): StudentSchedule | null => {
    let dayDate = new Date(currentWeek)
    const daysOffset = day === 0 ? 6 : day - 1
    dayDate = addDays(dayDate, daysOffset)
    const dateStr = format(dayDate, 'yyyy-MM-dd')
    const key = `${dateStr}-${slotNumber}`
    return scheduleGrid[key] || null
  }

  const getDateForDay = (day: number): string => {
    let dayDate = new Date(currentWeek)
    const daysOffset = day === 0 ? 6 : day - 1
    dayDate = addDays(dayDate, daysOffset)
    return format(dayDate, 'dd/MM')
  }

  const handleSlotClick = (session: StudentSchedule) => {
    setSelectedSession(session)
    setIsModalOpen(true)
  }

  const formatSessionDate = (dateString: string) => {
    return format(parseISO(dateString), 'dd/MM/yyyy (EEEE)', { locale: vi })
  }

  const handleViewClassDetail = (classId: string) => {
    navigate(`/class/${classId}`)
  }

  // Check if a session is in the past
  const isSessionPast = (session: StudentSchedule): boolean => {
    const sessionDate = parseISO(session.sessionDate)
    const slotEndTime = SLOT_TIMES[session.slotNumber].split(' - ')[1]
    const [hours, minutes] = slotEndTime.split(':').map(Number)
    const sessionEndDateTime = new Date(sessionDate)
    sessionEndDateTime.setHours(hours, minutes, 0, 0)
    return isPast(sessionEndDateTime)
  }

  if (!effectiveStudentId) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-center text-destructive">
            {t('profilePage.noStudentId')}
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
              {t('profilePage.weeklySchedule')}
            </CardTitle>
            <CardDescription className="text-sm mt-1">
              {t('studentSchedule.description')}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => navigate('/learning/classes')}
              className=" hover:bg-blue-200 hover:text-white border-2 border-blue-300"
              variant="outline"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              {t('learningPage.myClasses')}
            </Button>
            <Button
              onClick={() => navigate('/learning/exams')}
              className=" hover:bg-pink-200 hover:text-white border-2 border-pink-300"
              variant="outline"
            >
              <FileText className="h-4 w-4 mr-2" />
              {t('learningPage.exams')}
            </Button>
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
                          const session = getSessionForSlot(
                            day,
                            slot.slotNumber
                          )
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
                              {session ? (
                                <div
                                  className={cn(
                                    'h-14 sm:h-16 w-full rounded flex items-center border-2 transition-all cursor-pointer',
                                    'justify-center sm:justify-start',
                                    isSessionPast(session)
                                      ? 'bg-gray-100 border-gray-300 hover:bg-gray-200 opacity-60'
                                      : session.hasScheduleChange
                                        ? 'bg-amber-50 border-amber-300 hover:bg-amber-100'
                                        : 'bg-blue-50 border-blue-300 hover:bg-blue-100'
                                  )}
                                  onClick={() => handleSlotClick(session)}
                                  title={session.className}
                                >
                                  <CalendarCheck
                                    className={cn(
                                      'w-5 h-5 flex-shrink-0 sm:hidden',
                                      isSessionPast(session)
                                        ? 'text-gray-500'
                                        : 'text-blue-600'
                                    )}
                                  />
                                  <div className="hidden sm:flex items-center gap-1.5 px-2 w-full overflow-hidden">
                                    <CalendarCheck
                                      className={cn(
                                        'w-5 h-5 flex-shrink-0',
                                        isSessionPast(session)
                                          ? 'text-gray-500'
                                          : 'text-blue-600'
                                      )}
                                    />
                                    <div className="flex flex-col items-start flex-1 min-w-0 overflow-hidden">
                                      <span
                                        className={cn(
                                          'text-[12px] font-semibold w-full leading-tight truncate',
                                          isSessionPast(session)
                                            ? 'text-gray-600'
                                            : 'text-blue-900'
                                        )}
                                        title={session.courseName}
                                      >
                                        {session.courseName}
                                      </span>
                                      <span
                                        className={cn(
                                          'text-[10px] w-full font-medium truncate',
                                          isSessionPast(session)
                                            ? 'text-gray-500'
                                            : 'text-blue-600'
                                        )}
                                        title={session.className}
                                      >
                                        {session.className}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="h-14 sm:h-16 w-full rounded bg-white border-2 border-dashed border-gray-200"></div>
                              )}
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
            <div className="h-5 w-5 sm:h-6 sm:w-6 bg-blue-50 border-2 border-blue-300 rounded flex items-center justify-center mr-2">
              <CalendarCheck className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
            </div>
            <span>{t('studentSchedule.legend.session')}</span>
          </div>
          <div className="flex items-center">
            <div className="h-5 w-5 sm:h-6 sm:w-6 bg-amber-50 border-2 border-amber-300 rounded mr-2"></div>
            <span>{t('studentSchedule.legend.scheduleChange')}</span>
          </div>
          <div className="flex items-center">
            <div className="h-5 w-5 sm:h-6 sm:w-6 bg-white border-2 border-gray-300 rounded mr-2"></div>
            <span>{t('studentSchedule.legend.noSchedule')}</span>
          </div>
        </div>
      </CardContent>

      {/* Session Detail Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[650px] max-w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold pr-8 pl-4 border-l-4 border-l-blue-500">
              {t('studentSchedule.sessionDetail')}
            </DialogTitle>
          </DialogHeader>

          {selectedSession && (
            <div className="space-y-4">
              <div className="space-y-3 p-4 rounded-lg border border-gray-200 bg-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-base break-words">
                    {selectedSession.className}
                  </h3>
                  {selectedSession.sessionNumber && (
                    <Badge variant="outline" className="border-blue-200">
                      {t('studentSchedule.sessionNumber', {
                        number: selectedSession.sessionNumber,
                      })}
                    </Badge>
                  )}
                </div>

                <div className="flex items-start text-sm gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('studentSchedule.date')}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {formatSessionDate(selectedSession.sessionDate)}
                  </span>
                </div>

                <div className="flex items-start text-sm gap-2 flex-wrap">
                  <Clock className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('studentSchedule.time')}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {SLOT_TIMES[selectedSession.slotNumber]}
                  </span>
                  <Badge className="bg-blue-100 text-blue-800 border-0 flex-shrink-0">
                    {t('studentSchedule.slot')} {selectedSession.slotNumber}
                  </Badge>
                </div>

                <div className="flex items-start text-sm gap-2">
                  <BookOpen className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('studentSchedule.course')}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {selectedSession.courseName}
                  </span>
                </div>

                <div className="flex items-start text-sm gap-2">
                  <Users className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('studentSchedule.tutor')}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {selectedSession.tutorName}
                  </span>
                </div>

                {selectedSession.topic && (
                  <div className="flex items-start text-sm gap-2">
                    <FileText className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {t('studentSchedule.topic')}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {selectedSession.topic}
                    </span>
                  </div>
                )}

                {selectedSession.notes && (
                  <div className="pt-3 border-t space-y-1">
                    <p className="text-sm font-medium">
                      {t('studentSchedule.notes')}
                    </p>
                    <p className="text-sm text-muted-foreground break-words">
                      {selectedSession.notes}
                    </p>
                  </div>
                )}

                {selectedSession.hasScheduleChange && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mt-3">
                    <p className="text-sm font-medium text-amber-900 mb-1 flex items-center gap-2">
                      <ArrowRight className="h-4 w-4" />
                      {t('studentSchedule.scheduleChanged')}
                    </p>
                    <p className="text-xs text-amber-700">
                      {t('studentSchedule.from')}{' '}
                      {format(
                        parseISO(selectedSession.originalDate),
                        'dd/MM/yyyy'
                      )}{' '}
                      - {t('studentSchedule.slot')}{' '}
                      {selectedSession.originalSlot}
                      <br />
                      {t('studentSchedule.to')}{' '}
                      {format(parseISO(selectedSession.newDate), 'dd/MM/yyyy')}{' '}
                      - {t('studentSchedule.slot')} {selectedSession.newSlot}
                    </p>
                  </div>
                )}
              </div>

              {selectedSession.meetingJoinUrl && (
                <Button
                  onClick={() =>
                    handleJoinMeeting(selectedSession.meetingJoinUrl)
                  }
                  className="w-full bg-green-600 hover:bg-green-700 text-white gap-2"
                  disabled={isSessionPast(selectedSession)}
                >
                  <Video className="h-4 w-4" />
                  {t('profilePage.joinMeeting')}
                  {selectedSession.meetingPassword && (
                    <span className="text-xs opacity-90">
                      ({selectedSession.meetingPassword})
                    </span>
                  )}
                </Button>
              )}

              <DialogFooter>
                <Button
                  onClick={() =>
                    handleViewClassDetail(selectedSession.classId.toString())
                  }
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {t('studentSchedule.viewClassDetail')}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
