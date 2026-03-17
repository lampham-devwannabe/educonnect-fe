import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ArrowLeft, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/useToast'

import {
  getCourseBookingInfo,
  createBooking,
  joinBooking,
  getInvitedInfo,
} from '@/services/api/bookingApi'
import { getCourseByID } from '@/services/api/courseApi'
import { getTutorSchedule } from '@/services/api/studentApi'
import type { CourseDetails } from '@/models/course'
import type {
  BookingRequest,
  CourseBookingInfo,
  JoinBookingRequest,
} from '@/models/booking'
import type { AvailabilityData } from '@/models/schedule'
import { startOfWeek, format, addWeeks } from 'date-fns'
import { JoinClassTab } from './JoinClassTab'
import { CreateBookingTab } from './CreateBookingTab'
import { BookingSummary } from './BookingSummary'
import { useTranslation } from 'react-i18next'

export default function PublicBooking() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()
  const currentUser = useSelector((state: any) => state.user.currentUser)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [course, setCourse] = useState<CourseDetails | null>(null)
  const [bookingInfo, setBookingInfo] = useState<CourseBookingInfo | null>(null)
  const [activeTab, setActiveTab] = useState<'join' | 'create'>('create')

  // Create booking states
  const [groupType, setGroupType] = useState<'INDIVIDUAL' | 'GROUP'>(
    'INDIVIDUAL'
  )
  const [registrationType, setRegistrationType] = useState<'REGULAR' | 'TRIAL'>(
    'REGULAR'
  )
  const [lessons, setLessons] = useState<number>(1)
  const [memberIds, setmemberIds] = useState<string[]>([])
  const [memberEmails, setMemberEmails] = useState<string[]>([])
  const [selectedDays, setSelectedDays] = useState<{ [key: number]: number[] }>(
    {}
  )

  // Join class states
  const [selectedClass, setSelectedClass] = useState<number | null>(null)
  const [providedSession, setProvidedSession] = useState<number>(1)
  const [totalSessions, setTotalSessions] = useState<number>(1) // Total sessions in the class
  const [loadingClassDetails, setLoadingClassDetails] = useState(false) // Loading state for price calculation

  // Availability data
  const [availabilityData, setAvailabilityData] =
    useState<AvailabilityData | null>(null)
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [scheduleError, setScheduleError] = useState<string | null>(null)

  useEffect(() => {
    if (courseId) {
      loadData()
    }
  }, [courseId])

  useEffect(() => {
    if (course?.type === 'SELF_PACED') {
      setLessons(0)
      //  Force INDIVIDUAL mode for SELF_PACED courses
      setGroupType('INDIVIDUAL')
    } else if (course?.type === 'ONLINE' && course?.totalLessons) {
      setLessons(course.totalLessons)
    }
  }, [course])

  useEffect(() => {
    if (course?.tutor?.userId) {
      fetchTutorAvailability()
    }
  }, [course?.tutor?.userId])

  // Reset members when switching between GROUP and INDIVIDUAL
  useEffect(() => {
    if (groupType === 'INDIVIDUAL') {
      setmemberIds([])
      setMemberEmails([])
    }
  }, [groupType])

  const loadData = async () => {
    if (!courseId) return

    try {
      setLoading(true)
      const [courseData, bookingData] = await Promise.all([
        getCourseByID(courseId),
        getCourseBookingInfo(Number(courseId)),
      ])

      if (courseData) {
        setCourse(courseData)
      }

      if (bookingData) {
        setBookingInfo(bookingData)
        if (courseData?.type === 'SELF_PACED') {
          setActiveTab('create')
        } else if (
          bookingData.joinableClasses.filter(
            cls => (cls.currentStudents || 0) < (cls.maxStudents || 0) && cls.sessionsLeft > 0
          ).length > 0
        ) {
          setActiveTab('join')
        } else {
          setActiveTab('create')
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
      toast({
        title: t('admin.booking.common.error'),
        description: t('admin.booking.common.courseNotFoundDesc'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchTutorAvailability = async () => {
    if (!course?.tutor?.userId) return

    try {
      setLoadingAvailability(true)
      setScheduleError(null)
      // Fetch schedule for next week instead of current week
      const currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
      const nextWeekStart = addWeeks(currentWeekStart, 1)
      const startDateStr = format(nextWeekStart, 'yyyy-MM-dd')
      const data = await getTutorSchedule(course.tutor.userId, startDateStr)
      if (data) {
        setAvailabilityData(data)
      }
    } catch (error: any) {
      const errorCode = error.response?.data?.code
      if (errorCode === 1018) {
        setScheduleError(t('booking.create.tutorNoSchedule'))
      } else {
        toast({
          title: t('common.error'),
          description: error.response?.data?.message,
          variant: 'destructive',
        })
      }
    } finally {
      setLoadingAvailability(false)
    }
  }

  const handleTimeSlotToggle = (day: number, slot: number) => {
    setSelectedDays(prev => {
      const daySlots = prev[day] || []
      const isSelected = daySlots.includes(slot)
      if (isSelected) {
        return { ...prev, [day]: daySlots.filter(s => s !== slot) }
      } else {
        return { ...prev, [day]: [...daySlots, slot] }
      }
    })
  }

  const handleClearSchedule = () => {
    setSelectedDays({})
  }

  const handleCheckEmail = async (email: string): Promise<string | null> => {
    try {
      const userId = await getInvitedInfo(email, Number(courseId))
      return userId
    } catch (error) {
      console.error('Error checking email:', error)
      return null
    }
  }

  const handleAddMember = (email: string, userId: string) => {
    setmemberIds([...memberIds, userId])
    setMemberEmails([...memberEmails, email])
    toast({
      title: t('booking.create.add'),
      description: `${email} ${t('booking.create.alreadyAdded')}`,
    })
  }

  const handleRemoveMember = (index: number) => {
    setmemberIds(memberIds.filter((_, i) => i !== index))
    setMemberEmails(memberEmails.filter((_, i) => i !== index))
  }

  const handleCreateBooking = async () => {
    if (!courseId) return

    const weeklySchedules = Object.entries(selectedDays)
      .filter(([_, slots]) => slots.length > 0)
      .map(([day, slots]) => ({
        dayOfWeek: parseInt(day),
        slotNumbers: slots,
      }))

    //  Skip schedule validation for SELF_PACED courses
    if (course?.type !== 'SELF_PACED' && weeklySchedules.length === 0) {
      toast({
        title: t('booking.create.scheduleRequired'),
        description: t('booking.create.selectAtLeastOneSlot'),
        variant: 'destructive',
      })
      return
    }

    if (groupType === 'GROUP' && memberIds.length === 0) {
      toast({
        title: t('booking.create.missingMembers'),
        description: t('booking.create.addAtLeastOneMember'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      const requestData: BookingRequest = {
        courseId: Number(courseId),
        groupType,
        registrationType,
        lessons,
        memberIds: memberIds,
        weeklySchedules,
      }
      console.log(requestData)
      const result = await createBooking(requestData)

      if (result) {
        toast({
          title: t('booking.create.bookingSuccess'),
          description: t('booking.create.bookingSuccessDesc', {
            course: course?.name,
          }),
        })
        setTimeout(() => {
          navigate('/profile')
        }, 2000)
      }
      setTimeout(() => {
        setSubmitting(false)
      }, 2000)
    } catch (error: any) {
      console.error('Error creating booking:', error)
      toast({
        title: t('booking.create.bookingFailed'),
        description:
          error.response?.data?.message ||
          t('booking.create.bookingFailedDesc'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  //  Update handleJoinBooking with better validation
  const handleJoinBooking = async () => {
    //  Validate selectedClass
    if (!selectedClass || !courseId) {
      toast({
        title: t('booking.join.classRequired'),
        description: t('booking.join.selectClassFirst'),
        variant: 'destructive',
      })
      return
    }

    //  Validate course exists
    if (!course) {
      toast({
        title: t('common.error'),
        description: t('booking.join.courseNotFound'),
        variant: 'destructive',
      })
      return
    }

    //  Validate providedSession
    if (!providedSession || providedSession <= 0) {
      toast({
        title: t('booking.join.sessionsRequired'),
        description: t('booking.join.enterValidSessions'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      //  Prepare request data based on course type with safe fallbacks
      const requestData: JoinBookingRequest = {
        classId: selectedClass,
        lessons: providedSession,
      }

      //  Log request data để debug
      console.log('Joining booking with data:', requestData)

      const result = await joinBooking(requestData)

      if (result) {
        toast({
          title: t('booking.join.success'),
          description: t('booking.join.successMessage'),
        })
        setTimeout(() => {
          navigate('/profile')
        }, 2000)
      } else {
        throw new Error('Join booking returned null')
      }
    } catch (error: any) {
      console.error('Error joining class:', error)

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        t('booking.join.errorMessage')

      toast({
        title: t('booking.join.error'),
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleTrialBookingSuccess = () => {
    setTimeout(() => {
      navigate('/profile')
    }, 1000)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (!bookingInfo || !course) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {t('admin.booking.common.courseNotFound')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('admin.booking.common.courseNotFoundDesc')}
            </p>
            <Button onClick={() => navigate('/courses')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('admin.booking.common.backToCourses')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const hasJoinableClasses = bookingInfo.joinableClasses.filter(
    cls => (cls.currentStudents || 0) < (cls.maxStudents || 0) && cls.sessionsLeft > 0
  ).length > 0

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.booking.common.backToCourse')}
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {t('admin.booking.common.enrollIn')} {course.name}
          </h1>
          <p className="text-gray-600 text-lg">
            {t('admin.booking.common.selectSchedule')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {hasJoinableClasses && course?.type !== 'SELF_PACED' ? (
              <Tabs
                value={activeTab}
                onValueChange={v => setActiveTab(v as 'join' | 'create')}
              >
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger
                    value="join"
                    onClick={() => setRegistrationType('REGULAR')}
                  >
                    {t('booking.tabs.joinClass')}
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    onClick={() => setRegistrationType('REGULAR')}
                  >
                    {t('booking.tabs.createBooking')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="join">
                  {bookingInfo.alreadyJoined === false &&
                    bookingInfo.joinableClasses.filter(
                      cls => (cls.currentStudents || 0) < (cls.maxStudents || 0)
                    ).length > 0 ? (
                    <JoinClassTab
                      bookingInfo={bookingInfo}
                      course={course}
                      courseId={Number(courseId)}
                      selectedClass={selectedClass}
                      onClassSelect={setSelectedClass}
                      providedSession={providedSession}
                      onSessionChange={setProvidedSession}
                      onTotalSessionsChange={setTotalSessions}
                      onLoadingChange={setLoadingClassDetails}
                      onBookingSuccess={handleTrialBookingSuccess}
                      onRegistrationTypeChange={setRegistrationType}
                    />
                  ) : (
                    <Alert className="mb-6 bg-yellow-50 border-yellow-200">
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                      <AlertTitle className="text-yellow-900 font-bold">
                        {t('admin.booking.common.youAlreadyEnrolledClass')}
                      </AlertTitle>
                      <AlertDescription className="text-yellow-700">
                        {t('admin.booking.common.youAlreadyEnrolledCourse')}
                      </AlertDescription>
                    </Alert>
                  )}
                </TabsContent>

                <TabsContent value="create">
                  {bookingInfo.alreadyJoined === false ? (
                    <CreateBookingTab
                      course={course}
                      groupType={groupType}
                      onGroupTypeChange={setGroupType}
                      lessons={lessons}
                      onLessonsChange={setLessons}
                      memberEmails={memberEmails}
                      onAddMember={handleAddMember}
                      onRemoveMember={handleRemoveMember}
                      selectedDays={selectedDays}
                      onTimeSlotToggle={handleTimeSlotToggle}
                      onClearSchedule={handleClearSchedule}
                      availabilityData={availabilityData}
                      loadingAvailability={loadingAvailability}
                      scheduleError={scheduleError}
                      currentUser={currentUser}
                      onCheckEmail={handleCheckEmail}
                    />
                  ) : (
                    <Alert className="mb-6 bg-yellow-50 border-yellow-200">
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                      <AlertTitle className="text-yellow-900 font-bold">
                        {t('admin.booking.common.alreadyEnrolled')}
                      </AlertTitle>
                      <AlertDescription className="text-yellow-700">
                        {t('admin.booking.common.alreadyEnrolledDesc')}
                      </AlertDescription>
                    </Alert>
                  )}
                </TabsContent>
              </Tabs>
            ) : (
              <>
                {bookingInfo.alreadyJoined === false ? (
                  <CreateBookingTab
                    course={course}
                    groupType={groupType}
                    onGroupTypeChange={setGroupType}
                    lessons={lessons}
                    onLessonsChange={setLessons}
                    memberEmails={memberEmails}
                    onAddMember={handleAddMember}
                    onRemoveMember={handleRemoveMember}
                    selectedDays={selectedDays}
                    onTimeSlotToggle={handleTimeSlotToggle}
                    onClearSchedule={handleClearSchedule}
                    availabilityData={availabilityData}
                    loadingAvailability={loadingAvailability}
                    scheduleError={scheduleError}
                    currentUser={currentUser}
                    onCheckEmail={handleCheckEmail}
                  />
                ) : (
                  <Alert className="mb-6 bg-yellow-50 border-yellow-200">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <AlertTitle className="text-yellow-900 font-bold">
                      {t('admin.booking.common.alreadyEnrolled')}
                    </AlertTitle>
                    <AlertDescription className="text-yellow-700">
                      {t('admin.booking.common.alreadyEnrolledDesc')}
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-1">
            <BookingSummary
              course={course}
              bookingInfo={bookingInfo}
              activeTab={activeTab}
              groupType={groupType}
              registrationType={registrationType}
              lessons={lessons}
              memberCount={memberIds.length + 1}
              selectedDays={selectedDays}
              selectedClass={selectedClass}
              providedSession={providedSession}
              totalSessions={totalSessions}
              loadingClassDetails={loadingClassDetails}
              submitting={submitting}
              onSubmit={
                activeTab === 'join' ? handleJoinBooking : handleCreateBooking
              }
            />
          </div>
        </div>
      </div>

      {/* Full-screen Loading Overlay */}
      {submitting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-2xl">
            <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {t('admin.booking.common.processingBooking')}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {t('admin.booking.common.pleaseWait')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
