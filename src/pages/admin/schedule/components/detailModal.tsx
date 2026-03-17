import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Calendar,
  BookOpen,
  Clock,
  FileText,
  CheckCircle,
  AlertCircle,
  CalendarX2,
  ExternalLink,
  Video,
  Loader2,
} from 'lucide-react'
import { formatSessionDate } from '../utils/scheduleUtils'
import { getMeetUrl } from '@/services/api/tutorApi'
import { toast } from '@/hooks/useToast'

interface DetailModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedEvent: any
  scheduleChanges: any[]
  isFutureSession: (day: number, slot: number) => boolean
  handleOpenExceptionModal: () => void
  handleOpenScheduleMakeupModal: () => void
  handleViewClassDetail: (classId: number) => void
}

const detailModal = ({
  isOpen,
  onOpenChange,
  selectedEvent,
  scheduleChanges,
  isFutureSession,
  handleOpenExceptionModal,
  handleOpenScheduleMakeupModal,
  handleViewClassDetail,
}: DetailModalProps) => {
  const { t } = useTranslation()
  const [isLoadingMeetUrl, setIsLoadingMeetUrl] = useState(false)

  // Check if there's an existing schedule change (pending or approved) for this session
  const hasScheduleChange = useMemo(() => {
    if (!selectedEvent?.sessionId || !scheduleChanges) return false
    return scheduleChanges.some(
      change => change.sessionId === selectedEvent.sessionId
    )
  }, [selectedEvent?.sessionId, scheduleChanges])

  // Check if meeting URLs exist
  const hasMeetingUrl = useMemo(() => {
    if (!selectedEvent) return false
    return !!selectedEvent.meetingJoinUrl
  }, [selectedEvent])

  const handleGetMeetUrl = async () => {
    if (!selectedEvent || !selectedEvent.sessionId) {
      toast({
        title: t('common.error'),
        description: t('schedule.missingSessionInfo'),
        variant: 'destructive',
      })
      return
    }

    // If meeting URL already exists, just open it
    if (hasMeetingUrl && selectedEvent.meetingJoinUrl) {
      try {
        await navigator.clipboard.writeText(selectedEvent.meetingJoinUrl)
        toast({
          title: t('common.success'),
          description: t('detailModal.meetLinkCopied'),
        })
      } catch (clipboardError) {
        console.error('Failed to copy to clipboard:', clipboardError)
      }
      window.open(selectedEvent.meetingJoinUrl, '_blank', 'noopener,noreferrer')
      return
    }

    // Otherwise, create new meeting
    try {
      setIsLoadingMeetUrl(true)

      // Calculate duration in minutes (90 minutes per slot)
      const duration = 90

      // Format start time for API (ISO format)
      const startTimeISO = selectedEvent.start.toISOString()

      // Create topic from course name and session number
      const topic = `${selectedEvent.courseName} - ${t('detailModal.session')} ${selectedEvent.sessionNumber}`

      // Generate a simple password (you can customize this)
      const password = 'tutorme123'

      const meetUrl = await getMeetUrl(
        selectedEvent.sessionId,
        topic,
        startTimeISO,
        duration,
        password
      )

      if (meetUrl) {
        // Copy to clipboard
        try {
          await navigator.clipboard.writeText(meetUrl.joinUrl)
          toast({
            title: t('common.success'),
            description: t('detailModal.meetLinkCopied'),
          })
        } catch (clipboardError) {
          console.error('Failed to copy to clipboard:', clipboardError)
          toast({
            title: t('common.warning'),
            description: t('detailModal.clipboardWarning'),
            variant: 'default',
          })
        }

        // Navigate to the URL in a new tab
        window.open(meetUrl.joinUrl, '_blank', 'noopener,noreferrer')
      } else {
        toast({
          title: t('common.error'),
          description: t('detailModal.errorMeetLink'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error getting meet URL:', error)
      toast({
        title: t('common.error'),
        description: t('detailModal.errorCreatingMeet'),
        variant: 'destructive',
      })
    } finally {
      setIsLoadingMeetUrl(false)
    }
  }

  if (!selectedEvent) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-w-[95vw] max-h-[90vh] overflow-y-hidden overflow-x-auto">
        <DialogHeader>
          <DialogTitle
            className={`text-lg font-semibold pr-8 pl-4 border-l-4 ${selectedEvent.type === 'booked'
                ? 'border-l-blue-500'
                : selectedEvent.type === 'exception'
                  ? 'border-l-amber-500'
                  : selectedEvent.type === 'makeup'
                    ? 'border-l-purple-500'
                    : 'border-l-green-500'
              }`}
          >
            {selectedEvent.type === 'booked' && t('detailModal.sessionDetails')}
            {selectedEvent.type === 'exception' &&
              t('detailModal.leaveDetails')}
            {selectedEvent.type === 'makeup' && t('detailModal.makeupDetails')}
            {selectedEvent.type === 'available' && t('schedule.slotAvailable')}
          </DialogTitle>
        </DialogHeader>

        {/* Booked Session */}
        {selectedEvent.type === 'booked' && (
          <div className="space-y-4">
            <div className="space-y-3 p-4 rounded-lg border border-gray-200 bg-white">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-medium text-base break-words">
                  {t('detailModal.classLabel')} : {selectedEvent.title}
                </h3>
                {selectedEvent.sessionNumber && (
                  <Badge variant="outline" className="border-blue-200">
                    {t('detailModal.session')} #{selectedEvent.sessionNumber}
                  </Badge>
                )}
              </div>

              <div className="flex items-start text-sm gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.date')} :
                </span>
                <span className="font-semibold text-gray-900">
                  {formatSessionDate(selectedEvent.start)}
                </span>
              </div>

              <div className="flex items-start text-sm gap-2 flex-wrap">
                <Clock className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.period')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {format(selectedEvent.start, 'HH:mm')} -{' '}
                  {format(selectedEvent.end, 'HH:mm')}
                </span>
                <Badge className="bg-blue-100 text-blue-800 border-0 flex-shrink-0">
                  {selectedEvent.slotName}
                </Badge>
              </div>

              <div className="flex items-start text-sm gap-2">
                <BookOpen className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.course')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {selectedEvent.courseName}
                </span>
              </div>

              {selectedEvent.topic && (
                <div className="flex items-start text-sm gap-2">
                  <FileText className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('detailModal.topic')}:
                  </span>
                  <span className="font-semibold text-gray-900">
                    {selectedEvent.topic}
                  </span>
                </div>
              )}

              {selectedEvent.description && (
                <div className="pt-3 border-t space-y-1">
                  <p className="text-sm text-muted-foreground break-words">
                    {selectedEvent.description}
                  </p>
                </div>
              )}
            </div>

            {isFutureSession(selectedEvent.day, selectedEvent.slot) && (
              <div className="grid grid-cols-2 gap-2 mt-4">
                <Button
                  onClick={handleGetMeetUrl}
                  disabled={isLoadingMeetUrl}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  {isLoadingMeetUrl ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('detailModal.generatingLink')}
                    </>
                  ) : (
                    <>
                      <Video className="h-4 w-4 mr-2" />
                      {hasMeetingUrl
                        ? t('detailModal.joinClass')
                        : t('detailModal.createMeeting')}
                    </>
                  )}
                </Button>
                {!hasScheduleChange && (
                  <Button
                    onClick={handleOpenExceptionModal}
                    variant="destructive"
                    className="w-full"
                  >
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {t('detailModal.requestLeave')}
                  </Button>
                )}
              </div>
            )}

            <DialogFooter>
              <Button
                onClick={() => handleViewClassDetail(selectedEvent.classId)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                {t('detailModal.viewClassDetails')}
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* Exception Session */}
        {selectedEvent.type === 'exception' && (
          <div className="space-y-4">
            <div className="space-y-2 p-4 rounded-lg border border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2 text-amber-600" />
                  <span className="font-medium text-amber-900">
                    {t('detailModal.requestedLeave')}
                  </span>
                </div>
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-800"
                >
                  {t('detailModal.exceptionBadge')}
                </Badge>
              </div>

              <div className="flex items-center text-sm mt-2 gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.date')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {formatSessionDate(selectedEvent.start)}
                </span>
              </div>

              <div className="flex items-center text-sm gap-2 flex-wrap">
                <Clock className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.period')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {format(selectedEvent.start, 'HH:mm')} -{' '}
                  {format(selectedEvent.end, 'HH:mm')}
                </span>
                <Badge className="bg-amber-100 text-amber-800 border-0">
                  {selectedEvent.slotName}
                </Badge>
              </div>

              {selectedEvent.sessionNumber && (
                <div className="flex items-center text-sm gap-2">
                  <BookOpen className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('detailModal.sessionNumber')}:
                  </span>
                  <span className="font-semibold text-gray-900">
                    {selectedEvent.sessionNumber}
                  </span>
                </div>
              )}

              {selectedEvent.exceptionReason && (
                <div className="pt-2 border-t">
                  <div className="flex items-center text-sm mb-1">
                    <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="font-medium">
                      {t('detailModal.leaveReason')}:
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-6">
                    {selectedEvent.exceptionReason}
                  </p>
                </div>
              )}

              {selectedEvent.hasScheduleChange &&
                selectedEvent.scheduleChangeInfo && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center text-sm mb-1 text-green-800">
                      <CheckCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="font-medium">
                        {t('detailModal.makeupScheduled')}:
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground pl-6 space-y-1">
                      <p>
                        {t('detailModal.date')}:{' '}
                        {format(
                          new Date(selectedEvent.scheduleChangeInfo.newDate),
                          'dd/MM/yyyy'
                        )}
                      </p>
                      <p>
                        {t('detailModal.period')}: {t('attendance.slot')}{' '}
                        {selectedEvent.scheduleChangeInfo.newSlot}
                      </p>
                      {selectedEvent.scheduleChangeInfo.content && (
                        <p>
                          {t('detailModal.reason')}:{' '}
                          {selectedEvent.scheduleChangeInfo.content}
                        </p>
                      )}
                    </div>
                  </div>
                )}
            </div>

            <DialogFooter>
              {!selectedEvent.hasScheduleChange && (
                <div className="mt-4">
                  <Button
                    onClick={handleOpenScheduleMakeupModal}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    {t('detailModal.registerMakeup')}
                  </Button>
                </div>
              )}
            </DialogFooter>
          </div>
        )}

        {/* Makeup Session */}
        {selectedEvent.type === 'makeup' && (
          <div className="space-y-4">
            <div className="space-y-2 p-4 rounded-lg border border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-purple-600" />
                  <span className="font-medium text-purple-900">
                    {t('schedule.makeupClass')}
                  </span>
                </div>
                <Badge variant="default" className="bg-purple-600">
                  {t('detailModal.approved')}
                </Badge>
              </div>

              {selectedEvent.className && (
                <div className="flex items-center text-sm mt-2 gap-2">
                  <BookOpen className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {t('detailModal.classLabel')}:
                  </span>
                  <span className="font-semibold text-gray-900">
                    {selectedEvent.className}
                  </span>
                </div>
              )}

              <div className="flex items-center text-sm gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.date')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {formatSessionDate(selectedEvent.start)}
                </span>
              </div>

              <div className="flex items-center text-sm gap-2 flex-wrap">
                <Clock className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.period')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {format(selectedEvent.start, 'HH:mm')} -{' '}
                  {format(selectedEvent.end, 'HH:mm')}
                </span>
                <Badge className="bg-purple-100 text-purple-800 border-0">
                  {selectedEvent.slotName}
                </Badge>
              </div>

              {selectedEvent.oldDate && (
                <div className="pt-2 border-t">
                  <div className="flex items-center text-sm mb-1">
                    <CalendarX2 className="h-4 w-4 mr-2 flex-shrink-0 text-red-600" />
                    <span className="font-medium">
                      {t('detailModal.originalSession')}:
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-6">
                    {format(
                      new Date(selectedEvent.oldDate),
                      'dd/MM/yyyy (EEEE)',
                      {
                        locale: vi,
                      }
                    )}
                  </p>
                </div>
              )}

              {selectedEvent.content && (
                <div className="pt-2 border-t">
                  <div className="flex items-center text-sm mb-1">
                    <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="font-medium">
                      {t('detailModal.makeupReason')}:
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-6">
                    {selectedEvent.content}
                  </p>
                </div>
              )}
            </div>

            <DialogFooter></DialogFooter>
          </div>
        )}

        {/* Available Slot */}
        {selectedEvent.type === 'available' && (
          <div className="space-y-4">
            <div className="space-y-2 p-4 rounded-lg border border-gray-200 bg-white">
              <div className="flex items-center text-green-800">
                <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                <span className="font-medium">
                  {t('detailModal.availableSlot')}
                </span>
              </div>

              <div className="flex items-center text-sm mt-2 gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.date')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {formatSessionDate(selectedEvent.start)}
                </span>
              </div>

              <div className="flex items-center text-sm gap-2 flex-wrap">
                <Clock className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t('detailModal.period')}:
                </span>
                <span className="font-semibold text-gray-900">
                  {format(selectedEvent.start, 'HH:mm')} -{' '}
                  {format(selectedEvent.end, 'HH:mm')}
                </span>
                <Badge className="bg-green-100 text-green-800 border-0">
                  {selectedEvent.slotName}
                </Badge>
              </div>
            </div>

            <DialogFooter></DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default detailModal
