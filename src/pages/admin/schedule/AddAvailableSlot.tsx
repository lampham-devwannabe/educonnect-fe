import { useState, useEffect } from 'react'
import {
  format,
  startOfWeek,
  parseISO,
  addDays,
  isBefore,
  startOfDay,
} from 'date-fns'
import { useTranslation } from 'react-i18next'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/useToast'
import { Loader2, Check, Edit } from 'lucide-react'

import WeekSelector from '@/components/WeekSelector'
import { TIME_SLOTS } from '@/components/timeTable'
import {
  updateWeeklyAvailabilityData,
  createScheduleChange,
} from '@/services/api/tutorApi'
import { createException } from '@/services/api/exceptionApi'
import { useNavigate } from 'react-router-dom'

// Import custom hooks and utilities
import { useScheduleData } from './hooks/useScheduleData'
import {
  getSlotData,
  getClassData,
  getMakeupSession,
  getSlotInfo,
  isFutureSession,
  getMinMakeupDate,
} from './utils/scheduleUtils'

// Import components
import ScheduleTable from './components/scheduleTable'
import ScheduleLegend from './components/scheduleLegend'
import DetailModal from './components/detailModal'
import LeaveRequestModal from './components/leaveRequestModal'
import MakeupClassModal from './components/makeupClassModal'
import RejectedRequestsSection from './components/rejectedRequestsSection'

export default function availabilitySettings() {
  const { t } = useTranslation()
  // State for current week using Date object
  const [currentWeek, setCurrentWeek] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )

  const [isSubmitting, setIsSubmitting] = useState(false)

  // Mode state: 'view' or 'edit'
  const [mode, setMode] = useState<'view' | 'edit'>('view')

  // Use custom hook for data fetching
  const {
    isLoading,
    availabilityData,
    scheduleData,
    makeupSessions,
    scheduleChanges,
    selectedSlots,
    setSelectedSlots,
    fetchAllData,
  } = useScheduleData(currentWeek)

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [isLeaveRequestModalOpen, setIsLeaveRequestModalOpen] =
    useState<boolean>(false)
  const [isMakeupClassModalOpen, setIsMakeupClassModalOpen] =
    useState<boolean>(false)
  const [exceptionReason, setExceptionReason] = useState<string>('')
  const [makeupDate, setMakeupDate] = useState<string>('')
  const [makeupSlot, setMakeupSlot] = useState<string>('')
  const [makeupReason, setMakeupReason] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const navigate = useNavigate()

  // Calculate start of the week
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday as start

  // Fetch initial availability data when component mounts
  useEffect(() => {
    const startDateStr = format(weekStart, 'yyyy-MM-dd')
    fetchAllData(startDateStr)
  }, [currentWeek])

  // Handle slot click in view mode
  const handleSlotClick = (day: number, slot: number) => {
    if (mode === 'edit') {
      handleSlotToggle(day, slot)
    } else {
      // View mode - show details
      const slotData = getSlotData(availabilityData, day, slot)
      const classData = getClassData(scheduleData, currentWeek, day, slot)
      const makeupSession = getMakeupSession(
        makeupSessions,
        currentWeek,
        day,
        slot
      )
      const slotInfo = TIME_SLOTS.find(s => s.slotNumber === slot)

      if (!slotInfo) return

      let dayDate = new Date(currentWeek)
      let daysOffset: number
      if (day === 0) {
        daysOffset = 6
      } else {
        daysOffset = day - 1
      }
      dayDate = addDays(dayDate, daysOffset)
      const dateStr = format(dayDate, 'yyyy-MM-dd')

      // Check for makeup session first (MOVED_TO)
      if (makeupSession) {
        // Makeup session uses newDate from ScheduleChange
        const makeupStartDateTime = new Date(
          `${makeupSession.newDate}T${slotInfo.startTime}`
        )
        const makeupEndDateTime = new Date(
          `${makeupSession.newDate}T${slotInfo.endTime}`
        )

        setSelectedEvent({
          id: `makeup-${day}-${slot}`,
          title: t('schedule.makeupClass'),
          start: makeupStartDateTime,
          end: makeupEndDateTime,
          slotName: slotInfo.name,
          makeupId: makeupSession.id,
          sessionId: makeupSession.sessionId,
          oldDate: makeupSession.oldDate,
          newDate: makeupSession.newDate,
          newSlot: makeupSession.newSlot,
          content: makeupSession.content,
          status: makeupSession.status,
          className: makeupSession.className,
          type: 'makeup',
          day,
          slot,
        })
        setIsModalOpen(true)
        return
      }

      // Check slot status - BOOKED
      if (slotData?.slotStatus === 'BOOKED' && classData) {
        // For booked sessions, use the session date from ClassData
        const sessionStartDateTime = new Date(
          `${classData.session.sessionDate}T${slotInfo.startTime}`
        )
        const sessionEndDateTime = new Date(
          `${classData.session.sessionDate}T${slotInfo.endTime}`
        )

        setSelectedEvent({
          id: `booked-${day}-${slot}`,
          title: classData.classItem.title,
          start: sessionStartDateTime,
          end: sessionEndDateTime,
          slotName: slotInfo.name,
          sessionNumber: classData.session.sessionNumber,
          sessionId: classData.session.id,
          classId: classData.classItem.id,
          courseId: classData.classItem.course.id,
          courseName: classData.classItem.course.name,
          topic: classData.session.topic,
          description: classData.classItem.description,
          sessionDate: classData.session.sessionDate,
          meetingJoinUrl: classData.session.meetingJoinUrl,
          meetingStartUrl: classData.session.meetingStartUrl,
          meetingPassword: classData.session.meetingPassword,
          meetingId: classData.session.meetingId,
          type: 'booked',
          day,
          slot,
        })
        setIsModalOpen(true)
      } else if (slotData?.slotStatus === 'EXCEPTION') {
        // For exception, get the date from SlotData or DayData
        const dayData = availabilityData?.days.find(d => d.dayOfWeek === day)
        const exceptionDate = dayData?.date || dateStr
        const exceptionStartDateTime = new Date(
          `${exceptionDate}T${slotInfo.startTime}`
        )
        const exceptionEndDateTime = new Date(
          `${exceptionDate}T${slotInfo.endTime}`
        )

        setSelectedEvent({
          id: `exception-${day}-${slot}`,
          title: t('schedule.leaveRequest'),
          start: exceptionStartDateTime,
          end: exceptionEndDateTime,
          slotName: slotInfo.name,
          sessionId: slotData.sessionId,
          classId: slotData.classId,
          sessionNumber: slotData.sessionNumber,
          exceptionReason: slotData.exceptionReason,
          hasScheduleChange: slotData.hasScheduleChange,
          scheduleChangeInfo: slotData.scheduleChangeInfo,
          exceptionDate: exceptionDate,
          type: 'exception',
          day,
          slot,
        })
        setIsModalOpen(true)
      } else if (slotData?.slotStatus === 'AVAILABLE') {
        // For available slots, use the calculated date
        const dayData = availabilityData?.days.find(d => d.dayOfWeek === day)
        const availableDate = dayData?.date || dateStr
        const availableStartDateTime = new Date(
          `${availableDate}T${slotInfo.startTime}`
        )
        const availableEndDateTime = new Date(
          `${availableDate}T${slotInfo.endTime}`
        )

        setSelectedEvent({
          id: `available-${day}-${slot}`,
          title: t('schedule.slotAvailable'),
          start: availableStartDateTime,
          end: availableEndDateTime,
          slotName: slotInfo.name,
          availableDate: availableDate,
          type: 'available',
          day,
          slot,
        })
        setIsModalOpen(true)
      }
    }
  }

  // Handle checkbox change for a slot (edit mode)
  const handleSlotToggle = (day: number, slot: number) => {
    const slotData = getSlotData(availabilityData, day, slot)

    // Check if slot is booked, has exception, or moved
    if (slotData?.slotStatus === 'BOOKED') {
      toast({
        title: t('schedule.cannotChange'),
        description: t('schedule.slotBooked'),
        variant: 'destructive',
      })
      return
    }

    if (slotData?.slotStatus === 'EXCEPTION') {
      toast({
        title: t('schedule.cannotChange'),
        description: t('schedule.alreadyRequested'),
        variant: 'destructive',
      })
      return
    }

    if (slotData?.slotStatus === 'MOVED_TO') {
      toast({
        title: t('schedule.cannotChange'),
        description: t('schedule.slotMoved'),
        variant: 'destructive',
      })
      return
    }

    setSelectedSlots(prev => {
      const dayKey = day.toString()
      const currentSlots = prev[dayKey] || []

      if (currentSlots.includes(slot)) {
        // Remove slot if already selected
        return {
          ...prev,
          [dayKey]: currentSlots.filter(s => s !== slot),
        }
      } else {
        // Add slot if not selected
        return {
          ...prev,
          [dayKey]: [...currentSlots, slot].sort((a, b) => a - b),
        }
      }
    })
  }

  // Handle week change from WeekSelector
  const handleWeekChange = (week: Date) => {
    setCurrentWeek(week)
  }

  // Submit availability to server
  const handleSubmit = async () => {
    // Filter out days with no slots selected
    const weekSchedule: { [day: string]: number[] } = {}
    Object.entries(selectedSlots).forEach(([day, slots]) => {
      if (slots.length > 0) {
        weekSchedule[day] = slots
      }
    })

    try {
      setIsSubmitting(true)

      const payload = {
        weekSchedule,
      }
      console.log('Submitting availability payload:', payload)
      const response = await updateWeeklyAvailabilityData(payload)

      if (response) {
        toast({
          title: t('common.success'),
          description: t('schedule.scheduleUpdated'),
        })

        // Refresh data after updating
        const startDateStr = format(weekStart, 'yyyy-MM-dd')
        await fetchAllData(startDateStr)
        setMode('view')
      }
    } catch (error) {
      console.error('Failed to update availability:', error)
      toast({
        title: t('common.error'),
        description: t('schedule.errorUpdating'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle create leave request (exception only)
  const handleCreateLeaveRequest = async () => {
    if (!selectedEvent || !selectedEvent.sessionId) {
      toast({
        title: t('common.error'),
        description: t('schedule.missingSessionInfo'),
        variant: 'destructive',
      })
      return
    }

    if (!exceptionReason.trim()) {
      toast({
        title: t('schedule.missingInfo'),
        description: t('schedule.enterReason'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      await createException({
        sessionId: selectedEvent.sessionId,
        reason: exceptionReason.trim(),
      })

      toast({
        title: t('common.success'),
        description: t('schedule.requestSubmitted'),
      })

      setIsLeaveRequestModalOpen(false)
      setExceptionReason('')
      setIsModalOpen(false)

      const weekStartStr = format(currentWeek, 'yyyy-MM-dd')
      await fetchAllData(weekStartStr)
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error.response?.data?.message || t('common.error'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle create makeup class (schedule change only)
  const handleCreateMakeup = async () => {
    if (!selectedEvent || !selectedEvent.sessionId) {
      toast({
        title: t('common.error'),
        description: t('schedule.missingSessionInfo'),
        variant: 'destructive',
      })
      return
    }

    if (!makeupDate || !makeupSlot || !makeupReason.trim()) {
      toast({
        title: t('schedule.missingInfo'),
        description: t('schedule.enterMakeupInfo'),
        variant: 'destructive',
      })
      return
    }

    const makeupDateObj = startOfDay(parseISO(makeupDate))
    const today = startOfDay(new Date())
    if (isBefore(makeupDateObj, today)) {
      toast({
        title: t('schedule.invalidDate'),
        description: t('schedule.futureDate'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      // Use sessionDate from selected event (for booked sessions) or exceptionDate (for exception sessions)
      const oldDate =
        selectedEvent.exceptionDate ||
        selectedEvent.sessionDate ||
        format(selectedEvent.start, 'yyyy-MM-dd')
      await createScheduleChange(
        selectedEvent.sessionId,
        oldDate,
        makeupDate,
        parseInt(makeupSlot),
        makeupReason.trim()
      )

      toast({
        title: t('common.success'),
        description: t('schedule.makeupScheduled'),
      })

      setIsMakeupClassModalOpen(false)
      setMakeupDate('')
      setMakeupSlot('')
      setMakeupReason('')
      setIsModalOpen(false)

      const weekStartStr = format(currentWeek, 'yyyy-MM-dd')
      await fetchAllData(weekStartStr)
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error.response?.data?.message || t('common.error'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenExceptionModal = () => {
    setIsModalOpen(false)
    setIsLeaveRequestModalOpen(true)
    setExceptionReason('')
  }

  const handleOpenScheduleMakeupModal = () => {
    setIsModalOpen(false)
    setIsMakeupClassModalOpen(true)
    setMakeupDate('')
    setMakeupSlot('')
    setMakeupReason('')
  }

  const handleViewClassDetail = (classId: number) => {
    navigate(`/dashboard/tutor/class/${classId}`)
  }

  // Wrapper functions to pass to components
  const wrappedGetSlotData = (day: number, slotNumber: number) =>
    getSlotData(availabilityData, day, slotNumber)
  const wrappedGetClassData = (day: number, slotNumber: number) =>
    getClassData(scheduleData, currentWeek, day, slotNumber)
  const wrappedGetMakeupSession = (day: number, slotNumber: number) =>
    getMakeupSession(makeupSessions, currentWeek, day, slotNumber)
  const wrappedGetSlotInfo = (day: number, slotNumber: number) =>
    getSlotInfo(
      availabilityData,
      scheduleData,
      makeupSessions,
      currentWeek,
      day,
      slotNumber,
      t
    )
  const wrappedIsFutureSession = (day: number, slotNumber: number) =>
    isFutureSession(currentWeek, day, slotNumber)
  const wrappedGetMinMakeupDate = () => getMinMakeupDate(selectedEvent?.start)

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-lg sm:text-xl font-bold">
              {t('schedule.title')}
            </CardTitle>
            <CardDescription className="text-sm">
              {mode === 'view'
                ? t('schedule.viewSubtitle')
                : t('schedule.editSubtitle')}
            </CardDescription>
          </div>
          <Button
            variant={mode === 'edit' ? 'outline' : 'default'}
            onClick={() => setMode(mode === 'edit' ? 'view' : 'edit')}
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            {mode === 'edit' ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                {t('schedule.viewSchedule')}
              </>
            ) : (
              <>
                <Edit className="h-4 w-4 mr-2" />
                {t('schedule.registerAvailability')}
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        {/* Week selector */}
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
              {t('schedule.loading')}
            </span>
          </div>
        ) : (
          <>
            <ScheduleTable
              mode={mode}
              currentWeek={currentWeek}
              availabilityData={availabilityData}
              scheduleData={scheduleData}
              makeupSessions={makeupSessions}
              selectedSlots={selectedSlots}
              getSlotData={wrappedGetSlotData}
              getClassData={wrappedGetClassData}
              getMakeupSession={wrappedGetMakeupSession}
              getSlotInfo={wrappedGetSlotInfo}
              handleSlotClick={handleSlotClick}
            />

            <ScheduleLegend />

            {/* Rejected Requests Section */}
            {mode === 'view' && scheduleChanges.length > 0 && (
              <div className="mt-6">
                <RejectedRequestsSection scheduleChanges={scheduleChanges} />
              </div>
            )}
          </>
        )}
      </CardContent>

      {mode === 'edit' && (
        <CardFooter className="flex justify-end space-x-2 border-t p-4 sm:p-6 bg-muted/10">
          <Button
            variant="outline"
            onClick={() => {
              setMode('view')
              const startDateStr = format(weekStart, 'yyyy-MM-dd')
              fetchAllData(startDateStr)
            }}
            disabled={isSubmitting}
          >
            {t('common.cancel')}
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={isSubmitting || isLoading}
            className="bg-green-600 hover:bg-green-700 text-white"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('schedule.saving')}
              </>
            ) : (
              t('schedule.saveSchedule')
            )}
          </Button>
        </CardFooter>
      )}

      {/* Detail Modal */}
      <DetailModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        selectedEvent={selectedEvent}
        scheduleChanges={scheduleChanges}
        isFutureSession={wrappedIsFutureSession}
        handleOpenExceptionModal={handleOpenExceptionModal}
        handleOpenScheduleMakeupModal={handleOpenScheduleMakeupModal}
        handleViewClassDetail={handleViewClassDetail}
      />

      {/* Leave Request Modal */}
      <LeaveRequestModal
        isOpen={isLeaveRequestModalOpen}
        onOpenChange={setIsLeaveRequestModalOpen}
        selectedEvent={selectedEvent}
        exceptionReason={exceptionReason}
        setExceptionReason={setExceptionReason}
        submitting={submitting}
        handleCreateException={handleCreateLeaveRequest}
      />

      {/* Makeup Class Modal */}
      <MakeupClassModal
        isOpen={isMakeupClassModalOpen}
        onOpenChange={setIsMakeupClassModalOpen}
        selectedEvent={selectedEvent}
        makeupDate={makeupDate}
        setMakeupDate={setMakeupDate}
        makeupSlot={makeupSlot}
        setMakeupSlot={setMakeupSlot}
        makeupReason={makeupReason}
        setMakeupReason={setMakeupReason}
        submitting={submitting}
        handleCreateMakeup={handleCreateMakeup}
        getMinMakeupDate={wrappedGetMinMakeupDate}
      />
    </Card>
  )
}
