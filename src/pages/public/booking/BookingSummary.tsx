import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, User, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CourseDetails } from '@/models/course'
import type { CourseBookingInfo } from '@/models/booking'

// UI Constants
const MAX_TEXT_WIDTH = 'max-w-[200px]'
const MAX_SCHEDULE_HEIGHT = 'max-h-[200px]'

const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
]

const TIME_SLOTS = [
  { value: 1, label: '7:00 - 8:30' },
  { value: 2, label: '8:30 - 10:00' },
  { value: 3, label: '10:00 - 11:30' },
  { value: 4, label: '11:30 - 13:00' },
  { value: 5, label: '13:00 - 14:30' },
  { value: 6, label: '14:30 - 16:00' },
  { value: 7, label: '16:00 - 17.30' },
  { value: 8, label: '17:30 - 19:00' },
  { value: 9, label: '19:00 - 20:30' },
  { value: 10, label: '20:30 - 22:00' },
]

interface BookingSummaryProps {
  course: CourseDetails
  bookingInfo: CourseBookingInfo
  activeTab: 'join' | 'create'

  // Create tab props
  groupType?: 'INDIVIDUAL' | 'GROUP'
  registrationType?: 'REGULAR' | 'TRIAL'
  lessons?: number
  memberCount?: number
  selectedDays?: { [key: number]: number[] }

  // Join tab props
  selectedClass?: number | null
  providedSession?: number
  totalSessions?: number // Total sessions in the class
  loadingClassDetails?: boolean // Loading state for join tab

  submitting: boolean
  onSubmit: () => void
}

export const BookingSummary = ({
  course,
  bookingInfo,
  activeTab,
  groupType,
  registrationType,
  lessons = 1,
  memberCount = 0,
  selectedDays = {},
  selectedClass,
  providedSession = 1,
  totalSessions = 1,
  loadingClassDetails = false,
  submitting,
  onSubmit,
}: BookingSummaryProps) => {
  const { t } = useTranslation()

  const getTotalSelectedSlots = () => {
    return Object.values(selectedDays).flat().length
  }

  //  Memoized: Create booking price = course price × number of members
  const totalPrice = useMemo(() => {
    const price = course?.price || 0
    const count = memberCount || 1
    return price * count
  }, [course?.price, memberCount])

  //  Memoized: Join booking calculates based on % of remaining sessions
  const joinTotalPrice = useMemo(() => {
    if (!course) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Course is null in calculateJoinTotalPrice')
      }
      return 0
    }

    // Self-paced courses use full price
    if (course.type === 'SELF_PACED') {
      return course.price || 0
    }

    // Online courses: calculate price based on % of total sessions
    if (course.type === 'ONLINE') {
      const requestedSessions = providedSession || 1
      const total = totalSessions || 1
      const coursePrice = course.price || 0
      // Calculate proportional price: (coursePrice × requestedSessions) / totalSessions
      return Math.round((coursePrice * requestedSessions) / total)
    }

    // Fallback for unknown course type
    if (process.env.NODE_ENV === 'development') {
      console.warn(`Unknown course type: ${course.type}`)
    }
    return 0
  }, [course, providedSession, totalSessions])

  const canSubmit = () => {
    if (activeTab === 'join') {
      return (selectedClass ?? null) !== null && providedSession > 0
    }

    if (course?.type === 'SELF_PACED') {
      return true
    }

    return getTotalSelectedSlots() > 0 && lessons > 0
  }

  const getSelectedClassName = (): string => {
    if ((selectedClass ?? null) === null || !bookingInfo) {
      return t('booking.summary.notSelected')
    }

    const foundClass = bookingInfo.joinableClasses.find(
      c => c.id === selectedClass
    )

    return foundClass?.title || t('booking.summary.notSelected')
  }

  //  Helper: Get price display based on context
  const getTotalPriceDisplay = () => {
    if (registrationType === 'TRIAL') {
      return null // Don't show price for trial
    }

    if (activeTab === 'create') {
      return `${totalPrice.toLocaleString()} VND`
    }

    return `${joinTotalPrice.toLocaleString()} VND`
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle>{t('booking.summary.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Course Info */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t('booking.summary.course')}</span>
            <span
              className={`font-semibold text-right ${MAX_TEXT_WIDTH} truncate`}
            >
              {course?.name || t('common.notAvailable')}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {t('booking.summary.instructor')}
            </span>
            <span className="font-semibold">
              {course?.tutor?.firstName || ''} {course?.tutor?.lastName || ''}
            </span>
          </div>
        </div>

        <Separator />

        {activeTab === 'create' ? (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                {t('booking.summary.groupType')}
              </span>
              <Badge
                className={
                  groupType === 'GROUP'
                    ? 'bg-purple-100 text-purple-700 flex items-center gap-1.5'
                    : 'bg-blue-100 text-blue-700 flex items-center gap-1.5'
                }
              >
                {groupType === 'GROUP' ? (
                  <Users className="h-3.5 w-3.5" />
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                {groupType === 'GROUP'
                  ? t('booking.create.group')
                  : t('booking.create.individual')}
              </Badge>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                {t('booking.summary.coursePrice')}
              </span>
              <span className="font-semibold">
                {(course?.price || 0).toLocaleString()} VND
              </span>
            </div>

            {course.type !== 'SELF_PACED' && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {t('booking.summary.lessons')}
                </span>
                <span className="font-semibold">{lessons}</span>
              </div>
            )}

            {groupType === 'GROUP' && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {t('booking.summary.members')}
                </span>
                <span className="font-semibold">{memberCount}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                {t('booking.summary.sessionsPerWeek')}
              </span>
              <span className="font-semibold">
                {getTotalSelectedSlots()} {t('booking.summary.sessions')}
              </span>
            </div>

            {getTotalSelectedSlots() > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900">
                    {t('booking.summary.selectedSchedule')}
                  </p>
                  <div
                    className={`space-y-2 ${MAX_SCHEDULE_HEIGHT} overflow-y-auto`}
                  >
                    {Object.entries(selectedDays)
                      .filter(([_, slots]) => slots.length > 0)
                      .map(([day, slots]) => (
                        <div
                          key={day}
                          className="text-sm p-2 bg-gray-50 rounded"
                        >
                          <div className="font-medium text-gray-900">
                            {
                              DAYS_OF_WEEK.find(d => d.value === parseInt(day))
                                ?.label
                            }
                          </div>
                          <div className="text-xs text-gray-600">
                            {slots
                              .sort((a, b) => a - b)
                              .map(
                                slot =>
                                  TIME_SLOTS.find(s => s.value === slot)?.label
                              )
                              .join(', ')}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {/*  Join tab summary */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                {t('booking.summary.class')}
              </span>
              <span
                className={`font-semibold text-right ${MAX_TEXT_WIDTH} truncate`}
              >
                {getSelectedClassName()}
              </span>
            </div>

            {course?.type === 'ONLINE' && registrationType != 'TRIAL' && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {t('booking.summary.totalCoursePrice')}
                </span>
                <span className="font-semibold">
                  {(course?.price || 0).toLocaleString()} VND
                </span>
              </div>
            )}
            {registrationType != 'TRIAL' && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {t('booking.summary.sessions')}
                </span>
                <span className="font-semibold">{providedSession}</span>
              </div>
            )}
          </>
        )}

        <Separator />

        {/*  Only show price and button for non-TRIAL bookings */}
        {registrationType !== 'TRIAL' && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">
                {t('booking.summary.total')}
              </span>
              {loadingClassDetails && activeTab === 'join' ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
                  <span className="text-sm text-gray-500">
                    {t('booking.summary.calculating')}
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-orange-600">
                  {getTotalPriceDisplay()}
                </span>
              )}
            </div>

            <Button
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              size="lg"
              onClick={onSubmit}
              disabled={submitting || !canSubmit()}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('booking.summary.processing')}
                </>
              ) : (
                t('booking.summary.confirmEnrollment')
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
