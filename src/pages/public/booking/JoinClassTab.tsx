import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Users,
  Info,
  Calendar,
  Clock,
  Loader2,
  BookOpen,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { CourseBookingInfo } from '@/models/booking'
import type { CourseDetails } from '@/models/course'
import type { SesionDataForTrialClass } from '@/models/schedule'
import { getClassDetailsByID } from '@/services/api/studentApi'
import { getTrialLessonInfo, bookTrailLesson } from '@/services/api/bookingApi'
import { useToast } from '@/hooks/useToast'
import { format, isValid as isValidDate } from 'date-fns'
import type { ClassDataWithNewTutor } from '@/models/schedule'

interface JoinClassTabProps {
  bookingInfo: CourseBookingInfo
  course: CourseDetails
  courseId: number
  selectedClass: number | null
  onClassSelect: (classId: number) => void
  providedSession: number
  onSessionChange: (sessions: number) => void
  onTotalSessionsChange: (total: number) => void
  onLoadingChange: (loading: boolean) => void // Track loading state
  onBookingSuccess?: () => void
  onRegistrationTypeChange: (type: 'REGULAR' | 'TRIAL') => void
}

const SlotTIME_MAP: { [key: number]: string } = {
  1: '07:00 - 08:30',
  2: '08:30 - 10:00',
  3: '10:00 - 11:30',
  4: '11:30 - 13:00',
  5: '13:00 - 14:30',
  6: '14:30 - 16:00',
  7: '16:00 - 17:30',
  8: '17:30 - 19:00',
  9: '19:00 - 20:30',
  10: '20:30 - 22:00',
}

export const JoinClassTab = ({
  bookingInfo,
  course,
  courseId,
  selectedClass,
  onClassSelect,
  providedSession,
  onSessionChange,
  onTotalSessionsChange,
  onLoadingChange,
  onBookingSuccess,
  onRegistrationTypeChange,
}: JoinClassTabProps) => {
  const { t } = useTranslation()
  const { toast } = useToast()

  const [bookingType, setBookingType] = useState<'REGULAR' | 'TRIAL'>('REGULAR')

  const [loadingClassDetails, setLoadingClassDetails] = useState(false)
  const [classDetails, setClassDetails] =
    useState<ClassDataWithNewTutor | null>(null)

  //  State cho Trial booking
  const [loadingTrialSessions, setLoadingTrialSessions] = useState(false)
  const [trialSessions, setTrialSessions] = useState<SesionDataForTrialClass[]>(
    []
  )
  const [selectedTrialSession, setSelectedTrialSession] = useState<
    number | null
  >(null)
  const [bookingTrial, setBookingTrial] = useState(false)

  //  Fetch class details khi user chọn class (Regular)
  useEffect(() => {
    if (selectedClass !== null && bookingType === 'REGULAR') {
      fetchClassDetails(selectedClass)
    } else {
      setClassDetails(null)
    }
  }, [selectedClass, bookingType])

  //  Update totalSessions when classDetails changes
  useEffect(() => {
    if (classDetails?.sessions) {
      onTotalSessionsChange(classDetails.sessions.length)
    }
  }, [classDetails, onTotalSessionsChange])

  //  Update loading state
  useEffect(() => {
    onLoadingChange(loadingClassDetails)
  }, [loadingClassDetails, onLoadingChange])

  //  Fetch trial sessions khi user chọn class (Trial)
  useEffect(() => {
    if (selectedClass !== null && bookingType === 'TRIAL') {
      fetchTrialSessions(selectedClass)
    } else {
      setTrialSessions([])
      setSelectedTrialSession(null)
    }
  }, [selectedClass, bookingType])

  //  Auto-set lessons based on course type (Regular)
  useEffect(() => {
    if (!classDetails || bookingType !== 'REGULAR') return

    const selectedClassInfo = bookingInfo.joinableClasses.find(
      c => c.id === selectedClass
    )

    if (!selectedClassInfo) return

    if (course.type === 'SELF_PACED') {
      onSessionChange(1)
    } else if (course.type === 'ONLINE') {
      onSessionChange(selectedClassInfo.sessionsLeft || 1)
    }
  }, [
    classDetails,
    course.type,
    selectedClass,
    bookingInfo.joinableClasses,
    bookingType,
  ])

  //  Fetch class details (Regular)
  const fetchClassDetails = async (classId: number) => {
    try {
      setLoadingClassDetails(true)
      const details = await getClassDetailsByID(classId)

      if (details) {
        setClassDetails(details)
      } else {
        toast({
          title: t('booking.common.error'),
          description: t('booking.join.failedToLoadClassDetails'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error fetching class details:', error)
      toast({
        title: t('booking.common.error'),
        description: t('booking.join.errorLoadingClassDetails'),
        variant: 'destructive',
      })
    } finally {
      setLoadingClassDetails(false)
    }
  }

  const fetchTrialSessions = async (classId: number) => {
    try {
      setLoadingTrialSessions(true)
      const sessions = await getTrialLessonInfo(classId)

      if (sessions && sessions.length > 0) {
        setTrialSessions(sessions)
      } else {
        setTrialSessions([])
        toast({
          title: t('booking.trial.noSessionsTitle'),
          description: t('booking.trial.noSessionsDesc'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error fetching trial sessions:', error)
      toast({
        title: t('booking.common.error'),
        description: t('booking.trial.errorLoadingSessions'),
        variant: 'destructive',
      })
    } finally {
      setLoadingTrialSessions(false)
    }
  }

  //  Handle book trial lesson
  const handleBookTrialLesson = async () => {
    if (!selectedClass || !selectedTrialSession) {
      toast({
        title: t('booking.trial.selectionRequired'),
        description: t('booking.trial.selectSessionFirst'),
        variant: 'destructive',
      })
      return
    }

    try {
      setBookingTrial(true)
      const result = await bookTrailLesson(
        courseId,
        selectedClass,
        selectedTrialSession
      )

      if (result) {
        toast({
          title: t('booking.trial.successTitle'),
          description: t('booking.trial.successDesc'),
        })

        //  Callback để parent component xử lý (navigate, refresh, etc.)
        onBookingSuccess?.()
      } else {
        throw new Error('Book trial lesson returned null')
      }
    } catch (error: any) {
      console.error('Error booking trial lesson:', error)

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        t('booking.trial.errorBooking')

      toast({
        title: t('booking.common.error'),
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setBookingTrial(false)
    }
  }

  //  Helper functions
  const formatSafeDate = (dateString: string, formatStr: string): string => {
    try {
      const date = new Date(dateString)
      if (isValidDate(date)) {
        return format(date, formatStr)
      }
      return dateString
    } catch (error) {
      console.error('Error formatting date:', error)
      return dateString
    }
  }

  const checkFutureDate = (dateString: string): boolean => {
    const date = new Date(dateString)
    return date > new Date()
  }

  const selectedClassInfo = bookingInfo.joinableClasses.find(
    c => c.id === selectedClass
  )

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-blue-900 font-bold">
          {t('booking.join.availableClasses')}
        </AlertTitle>
        <AlertDescription className="text-blue-700">
          {t('booking.join.selectClassDescription')}
        </AlertDescription>
      </Alert>

      {/* Class Selection */}
      <Card>
        <CardHeader>
          <CardTitle>{t('booking.join.selectClass')}</CardTitle>
          <CardDescription>{t('booking.join.selectClassHint')}</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={selectedClass?.toString() || ''}
            onValueChange={value => {
              onClassSelect(parseInt(value))
              setSelectedTrialSession(null)
            }}
          >
            <div className="space-y-3">
              {bookingInfo.joinableClasses
                .filter(cls => (cls.currentStudents || 0) < (cls.maxStudents || 0) && cls.sessionsLeft > 0)
                .length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="font-medium">
                      {t('booking.join.noAvailableClasses')}
                    </p>
                    <p className="text-sm">
                      {t('booking.join.noAvailableClassesHint')}
                    </p>
                  </div>
                ) : bookingInfo.joinableClasses
                .filter(cls => (cls.currentStudents || 0) < (cls.maxStudents || 0) && cls.sessionsLeft > 0)
                .map(cls => (
                  <div
                    key={cls.id}
                    className={`p-4 border-2 rounded-xl transition-all cursor-pointer ${selectedClass === cls.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                      }`}
                    onClick={() => {
                      onClassSelect(cls.id)
                      setSelectedTrialSession(null)
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <RadioGroupItem
                        value={cls.id.toString()}
                        id={`class-${cls.id}`}
                      />
                      <Label
                        htmlFor={`class-${cls.id}`}
                        className="flex-1 cursor-pointer"
                      >
                        <div className="font-bold text-gray-900 text-lg mb-2">
                          {cls.title || t('booking.join.untitled')}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {cls.currentStudents || 0}/{cls.maxStudents || 0}{' '}
                            {t('booking.join.students')}
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4" />
                            {cls.sessionsLeft || 0}{' '}
                            {t('booking.join.sessionsLeft')}
                          </span>
                          <Badge
                            variant={
                              (cls.currentStudents || 0) >= (cls.maxStudents || 0)
                                ? 'destructive'
                                : 'default'
                            }
                            className={
                              (cls.currentStudents || 0) >= (cls.maxStudents || 0)
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }
                          >
                            {(cls.currentStudents || 0) >= (cls.maxStudents || 0)
                              ? t('booking.join.full')
                              : t('booking.join.spotsLeft', {
                                spots:
                                  (cls.maxStudents || 0) -
                                  (cls.currentStudents || 0),
                              })}
                          </Badge>
                        </div>
                      </Label>
                    </div>
                  </div>
                ))}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/*  Tabs: Regular vs Trial Booking */}
      {selectedClass && (
        <Tabs
          value={bookingType}
          onValueChange={v => setBookingType(v as 'REGULAR' | 'TRIAL')}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="REGULAR"
              onClick={() => onRegistrationTypeChange('REGULAR')}
            >
              {t('booking.regular.title')}
            </TabsTrigger>
            <TabsTrigger
              value="TRIAL"
              onClick={() => onRegistrationTypeChange('TRIAL')}
            >
              {t('booking.trial.title')}
            </TabsTrigger>
          </TabsList>

          {/*  TAB 1: Regular Booking (existing code) */}
          <TabsContent value="REGULAR" className="space-y-6 mt-6">
            {/* Class Details */}
            <Card>
              <CardHeader>
                <CardTitle>{t('booking.join.classDetails')}</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingClassDetails ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
                    <span className="ml-3 text-gray-600">
                      {t('booking.join.loadingClassDetails')}
                    </span>
                  </div>
                ) : classDetails ? (
                  <div className="space-y-4">
                    {/* Class Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-gray-600">
                          {t('booking.join.tutor')}
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {classDetails.tutor?.firstName || ''}{' '}
                          {classDetails.tutor?.lastName || ''}
                        </p>
                      </div>

                      <div>
                        <Label className="text-sm text-gray-600">
                          {t('booking.join.startDate')}
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {classDetails.startDate
                            ? formatSafeDate(
                              classDetails.startDate,
                              'dd/MM/yyyy'
                            )
                            : t('booking.common.notAvailable')}
                        </p>
                      </div>

                      <div>
                        <Label className="text-sm text-gray-600">
                          {t('booking.join.endDate')}
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {classDetails.endDate
                            ? formatSafeDate(classDetails.endDate, 'dd/MM/yyyy')
                            : t('booking.common.notAvailable')}
                        </p>
                      </div>

                      <div>
                        <Label className="text-sm text-gray-600">
                          {t('booking.join.totalSessions')}
                        </Label>
                        <p className="font-semibold text-gray-900">
                          {classDetails.sessions?.length || 0}{' '}
                          {t('booking.join.sessions')}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    {/* Sessions List */}
                    <div>
                      <Label className="text-sm font-medium text-gray-900 mb-3 block">
                        {t('booking.join.upcomingSessions')}
                      </Label>

                      {classDetails.sessions?.length > 0 ? (
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {classDetails.sessions?.map(
                            (session: any, index: number) => {
                              const sessionId = session.id || index
                              const sessionNumber =
                                session.sessionNumber || index + 1
                              const topic =
                                session.topic || t('booking.common.untitled')
                              const sessionDate = session.sessionDate
                                ? formatSafeDate(
                                  session.sessionDate,
                                  'dd/MM/yyyy'
                                )
                                : t('booking.common.notAvailable')

                              return (
                                <div
                                  key={sessionId}
                                  className={`p-3 ${checkFutureDate(session.sessionDate) ? 'bg-green-50' : 'bg-gray-50'} rounded-lg border border-gray-200`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <Badge
                                          variant="outline"
                                          className="text-xs"
                                        >
                                          {t('booking.join.session')}{' '}
                                          {sessionNumber}
                                        </Badge>
                                        <span className="font-medium text-gray-900 text-sm">
                                          {topic}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3 text-xs text-gray-600">
                                        <span className="flex items-center gap-1">
                                          <Calendar className="h-3 w-3" />
                                          {sessionDate}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <Clock className="h-3 w-3" />
                                          {SlotTIME_MAP[session.slotNumber] ||
                                            t('booking.common.notAvailable')}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            }
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          {t('booking.join.noUpcomingSessions')}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {t('booking.join.noClassDetailsAvailable')}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pricing & Sessions (Regular) */}
            {selectedClassInfo && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('booking.join.pricingAndSessions')}</CardTitle>
                  <CardDescription>
                    {course.type === 'SELF_PACED'
                      ? t('booking.join.selfPacedPricingDesc')
                      : t('booking.join.onlinePricingDesc')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {course.type === 'SELF_PACED' ? (
                    <div className="space-y-4">
                      <Alert className="bg-blue-50 border-blue-200">
                        <Info className="h-4 w-4 text-blue-600" />
                        <AlertDescription className="text-blue-700 text-sm">
                          {t('booking.join.selfPacedInfo', {
                            price: course.price || 0,
                          })}
                        </AlertDescription>
                      </Alert>

                      <div className="p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">
                            {t('booking.join.totalPrice')}
                          </span>
                          <span className="text-2xl font-bold text-gray-900">
                            {(course.price || 0).toLocaleString()} VND
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Total Calculation */}
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">
                            {t('booking.join.totalCoursePrice')}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {(course?.price || 0).toLocaleString()} VND
                          </span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">
                            {t('booking.join.requestedSessions')}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {providedSession}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">
                            {t('booking.join.totalSessions')}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {selectedClassInfo.sessionsLeft}
                          </span>
                        </div>
                        <Separator className="my-2" />
                        <div className="flex items-center justify-between">
                          <span className="text-base font-medium text-gray-900">
                            {t('booking.join.yourPrice')}
                          </span>
                          <span className="text-2xl font-bold text-orange-600">
                            {Math.round(
                              ((course?.price || 0) * providedSession) /
                              (classDetails?.sessions?.length || 1)
                            ).toLocaleString()}{' '}
                            VND
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/*  TAB 2: Trial Booking (NEW) */}
          <TabsContent value="TRIAL" className="space-y-6 mt-6">
            <Alert className="bg-amber-50 border-amber-200">
              <Info className="h-5 w-5 text-amber-600" />
              <AlertTitle className="text-amber-900 font-bold">
                {t('booking.trial.infoTitle')}
              </AlertTitle>
              <AlertDescription className="text-amber-700">
                {t('booking.trial.infoDesc')}
              </AlertDescription>
            </Alert>

            {/* Trial Sessions Selection */}
            <Card>
              <CardHeader>
                <CardTitle>{t('booking.trial.selectSession')}</CardTitle>
                <CardDescription>
                  {t('booking.trial.selectSessionDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingTrialSessions ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
                    <span className="ml-3 text-gray-600">
                      {t('booking.trial.loadingSessions')}
                    </span>
                  </div>
                ) : trialSessions.length > 0 ? (
                  <RadioGroup
                    value={selectedTrialSession?.toString() || ''}
                    onValueChange={value =>
                      setSelectedTrialSession(parseInt(value))
                    }
                  >
                    <div className="space-y-3">
                      {trialSessions.map(session => (
                        <div
                          key={session.sessionId}
                          className={`p-4 border-2 rounded-xl transition-all cursor-pointer ${selectedTrialSession === session.sessionId
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                            }`}
                          onClick={() =>
                            setSelectedTrialSession(session.sessionId)
                          }
                        >
                          <div className="flex items-center gap-4">
                            <RadioGroupItem
                              value={session.sessionId.toString()}
                              id={`trial-session-${session.sessionId}`}
                            />
                            <Label
                              htmlFor={`trial-session-${session.sessionId}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {t('booking.join.session')}{' '}
                                  {session.sessionNumber}
                                </Badge>
                                <span className="font-bold text-gray-900 text-base">
                                  {session.topic ||
                                    t('booking.common.untitled')}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  {formatSafeDate(
                                    session.sessionDate,
                                    'dd/MM/yyyy'
                                  )}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {session.timeRange}
                                </span>
                                <Badge variant="secondary">
                                  {session.dayOfWeek}
                                </Badge>
                              </div>
                            </Label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="font-medium">
                      {t('booking.trial.noSessions')}
                    </p>
                    <p className="text-sm">
                      {t('booking.trial.noSessionsHint')}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Trial Booking Summary */}
            {selectedTrialSession && (
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-900">
                    <CheckCircle2 className="h-5 w-5" />
                    {t('booking.trial.summaryTitle')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {t('booking.trial.selectedSession')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {trialSessions.find(
                          s => s.sessionId === selectedTrialSession
                        )?.topic || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {t('booking.trial.date')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {formatSafeDate(
                          trialSessions.find(
                            s => s.sessionId === selectedTrialSession
                          )?.sessionDate || '',
                          'dd/MM/yyyy'
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {t('booking.trial.time')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {trialSessions.find(
                          s => s.sessionId === selectedTrialSession
                        )?.timeRange || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">
                      {t('booking.trial.price')}
                    </span>
                    <span className="text-2xl font-bold text-green-600">
                      {t('booking.trial.free')}
                    </span>
                  </div>

                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    size="lg"
                    onClick={handleBookTrialLesson}
                    disabled={bookingTrial}
                  >
                    {bookingTrial ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('booking.trial.booking')}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        {t('booking.trial.bookNow')}
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-gray-600">
                    {t('booking.trial.terms')}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
