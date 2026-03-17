import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { tutorBookingMissing } from '@/services/api/tutorApi'
import type { TutorBookingRequest } from '@/models/booking'
import { toast } from '@/hooks/useToast'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Loader2, Users, BookOpen, FileText } from 'lucide-react'

const TutorBookingRequests = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [bookingRequests, setBookingRequests] = useState<TutorBookingRequest[]>(
    []
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchBookingRequests()
  }, [])

  const fetchBookingRequests = async () => {
    setIsLoading(true)
    try {
      const data = await tutorBookingMissing()
      setBookingRequests(data)
    } catch (error) {
      console.error('Error fetching booking requests:', error)
      toast({
        title: t('tutorBookingRequests.toast.error'),
        description: t('tutorBookingRequests.toast.loadFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getRegistrationTypeLabel = (type: string): string => {
    return type === 'TRIAL'
      ? t('tutorBookingRequests.registrationType.trial')
      : t('tutorBookingRequests.registrationType.official')
  }

  const getGroupTypeLabel = (type: string): string => {
    return type === 'INDIVIDUAL'
      ? t('tutorBookingRequests.groupType.individual')
      : t('tutorBookingRequests.groupType.group')
  }

  // Parse schedule description to extract day-slot matrix and total lessons
  const parseScheduleDescription = (
    description: string | null | undefined
  ): {
    scheduleMatrix: { [day: number]: number[] }
    totalLessons: number
    isJoinClass: boolean
    classId?: string
  } => {
    if (!description) {
      return { scheduleMatrix: {}, totalLessons: 0, isJoinClass: false }
    }

    // Check if it's a join class request or contains class ID
    // Support formats: "join class X" or "Class:35" or "class:35"
    const joinClassMatch = description.match(/join class (\w+)/i)
    const classIdMatch = description.match(/class:(\d+)/i)

    if (joinClassMatch || classIdMatch) {
      const classId = joinClassMatch?.[1] || classIdMatch?.[1] || ''
      return {
        scheduleMatrix: {},
        totalLessons: 0,
        isJoinClass: true,
        classId: classId,
      }
    }

    // Parse schedule format: "Monday: 16:00-17:30, 17:30-19:00 | Thursday: 16:00-17:30, 17:30-19:00 | Total Lessons: 9"
    const scheduleMatrix: { [day: number]: number[] } = {}
    let totalLessons = 0

    // Extract total lessons
    const totalLessonsMatch = description.match(/Total Lessons?:\s*(\d+)/i)
    if (totalLessonsMatch) {
      totalLessons = parseInt(totalLessonsMatch[1])
    }

    // Map day names to numbers (0 = Sunday, 1 = Monday, etc.)
    const dayMap: { [key: string]: number } = {
      sunday: 0,
      'chủ nhật': 0,
      monday: 1,
      'thứ 2': 1,
      'thứ hai': 1,
      tuesday: 2,
      'thứ 3': 2,
      'thứ ba': 2,
      wednesday: 3,
      'thứ 4': 3,
      'thứ tư': 3,
      thursday: 4,
      'thứ 5': 4,
      'thứ năm': 4,
      friday: 5,
      'thứ 6': 5,
      'thứ sáu': 5,
      saturday: 6,
      'thứ 7': 6,
      'thứ bảy': 6,
    }

    // Split by day sections (separated by |)
    const daySections = description
      .split('|')
      .filter(s => !s.match(/Total Lessons?/i))

    daySections.forEach(section => {
      // Extract day and time slots
      const dayMatch = section.match(
        /(monday|tuesday|wednesday|thursday|friday|saturday|sunday|thứ\s*\d+|thứ\s*hai|thứ\s*ba|thứ\s*tư|thứ\s*năm|thứ\s*sáu|thứ\s*bảy|chủ\s*nhật)/i
      )
      if (!dayMatch) return

      const dayName = dayMatch[1].toLowerCase().trim()
      const dayNumber = dayMap[dayName]
      if (dayNumber === undefined) return

      // Extract time slots (e.g., "16:00-17:30, 17:30-19:00")
      const timeSlotsText = section.split(':').slice(1).join(':').trim()
      const timeSlots = timeSlotsText
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)

      // Convert time ranges to slot numbers
      const slotNumbers: number[] = []
      timeSlots.forEach(timeRange => {
        const startTimeMatch = timeRange.match(/^(\d{1,2}):(\d{2})/)
        if (startTimeMatch) {
          const hours = parseInt(startTimeMatch[1])
          const minutes = parseInt(startTimeMatch[2])

          // Calculate slot number based on 90-minute slots starting at 7:00
          // Slot 1: 7:00-8:30, Slot 2: 8:30-10:00, etc.
          const totalMinutes = hours * 60 + minutes
          const slotNumber = Math.floor((totalMinutes - 7 * 60) / 90) + 1

          if (
            slotNumber >= 1 &&
            slotNumber <= 10 &&
            !slotNumbers.includes(slotNumber)
          ) {
            slotNumbers.push(slotNumber)
          }
        }
      })

      if (slotNumbers.length > 0) {
        scheduleMatrix[dayNumber] = slotNumbers.sort((a, b) => a - b)
      }
    })

    return { scheduleMatrix, totalLessons, isJoinClass: false }
  }

  const handleCreateClass = (booking: TutorBookingRequest) => {
    // If SELF_PACED course, navigate to class list
    if (booking.course.type === 'SELF_PACED') {
      navigate('/dashboard/tutor/class/list')
      return
    }

    // For ONLINE courses, parse schedule
    const parsedSchedule = parseScheduleDescription(booking.scheduleDescription)
    const memberCount = booking.members?.length || 0

    // If this is a join class request with a classId, navigate to that class detail
    if (parsedSchedule.isJoinClass && parsedSchedule.classId) {
      navigate(`/dashboard/tutor/class/${parsedSchedule.classId}`)
      return
    }

    // Otherwise, navigate to create a new class
    navigate('/dashboard/class-register', {
      state: {
        fromBooking: true,
        bookingId: booking.id,
        courseId: booking.course.id,
        courseName: booking.course.name,
        scheduleDescription: booking.scheduleDescription,
        scheduleMatrix: parsedSchedule.scheduleMatrix,
        totalLessons: parsedSchedule.totalLessons,
        maxStudents: memberCount,
      },
    })
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
          <p className="text-sm text-muted-foreground">
            {t('tutorBookingRequests.loadingRequests')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
            <Calendar className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('tutorBookingRequests.title')}
            </h1>
            <p className="text-gray-600 mt-1">
              {t('tutorBookingRequests.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Booking Cards */}
      {bookingRequests.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="py-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {t('tutorBookingRequests.emptyState.title')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('tutorBookingRequests.emptyState.description')}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookingRequests.map(booking => {
            const memberCount = booking.members?.length || 0
            const parsed = parseScheduleDescription(booking.scheduleDescription)

            return (
              <Card
                key={booking.id}
                className="group overflow-hidden border border-gray-200/80 hover:border-[#5943e3]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#5943e3]/5"
              >
                {/* Gradient Header Bar */}
                <div className="h-1.5 " />
                
                <CardContent className="p-0">
                  <div className="flex flex-col lg:flex-row">
                    {/* Left Section: Course Info */}
                    <div className="lg:w-[35%] p-5 bg-gradient-to-br from-gray-50/80 to-white border-b lg:border-b-0 lg:border-r border-gray-100">
                      {/* Course Name & Type */}
                      <div className="flex items-start gap-3 mb-4">
                        <div className="flex items-center justify-center w-10 h-10 bg-[#5943e3]/10 rounded-xl flex-shrink-0">
                          <BookOpen className="h-5 w-5 text-[#5943e3]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-gray-900 leading-tight line-clamp-2 group-hover:text-[#5943e3] transition-colors">
                            {booking.course.name}
                          </h3>
                          <Badge
                            variant={
                              booking.course.type === 'ONLINE'
                                ? 'blue'
                                : 'indigo'
                            }
                            className="text-xs mt-2"
                          >
                            {booking.course.type === 'ONLINE'
                              ? t('tutorBookingRequests.courseType.online')
                              : t('tutorBookingRequests.courseType.selfPaced')}
                          </Badge>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        {/* Lessons Info (only for ONLINE) */}
                        {booking.course.type === 'ONLINE' && (
                          <div className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-gray-100">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-50 rounded-lg">
                              <Calendar className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[10px] uppercase tracking-wide text-gray-500 font-medium">
                                {t('tutorBookingRequests.labels.totalLessons')}
                              </span>
                              <span className="font-bold text-gray-900 text-sm">
                                {booking.registrationType === 'TRIAL'
                                  ? 1
                                  : (parsed.totalLessons || 0)}{' '}
                                {t('tutorBookingRequests.labels.lessons')}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Students Count */}
                        <div className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-gray-100">
                          <div className="flex items-center justify-center w-8 h-8 bg-green-50 rounded-lg">
                            <Users className="h-4 w-4 text-green-600" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wide text-gray-500 font-medium">
                              {t('tutorBookingRequests.labels.totalStudents')}
                            </span>
                            <span className="font-bold text-gray-900 text-sm">
                              {memberCount}{' '}
                              {memberCount === 1
                                ? t('tutorBookingRequests.labels.student')
                                : t('tutorBookingRequests.labels.students')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Middle Section: Booking Details */}
                    <div className="lg:w-[45%] p-5 space-y-4">
                      {/* Booking Type Pills */}
                      <div className="flex flex-wrap gap-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#5943e3]/5 rounded-full border border-[#5943e3]/10">
                          <span className="text-xs text-gray-500">
                            {t('tutorBookingRequests.labels.groupType')}:
                          </span>
                          <span className="text-xs font-semibold text-[#5943e3]">
                            {getGroupTypeLabel(booking.groupType)}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ff710b]/5 rounded-full border border-[#ff710b]/10">
                          <span className="text-xs text-gray-500">
                            {t('tutorBookingRequests.labels.registrationType')}:
                          </span>
                          <span className="text-xs font-semibold text-[#ff710b]">
                            {getRegistrationTypeLabel(booking.registrationType)}
                          </span>
                        </div>
                      </div>

                      {/* Member List */}
                      {memberCount > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            {t('tutorBookingRequests.labels.members', {
                              count: memberCount,
                            })}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {booking.members?.map((member, index) => (
                              <span
                                key={member.userId || index}
                                className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-md"
                              >
                                {member.name || member.userId}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Schedule Description - Only for ONLINE courses */}
                      {booking.course.type === 'ONLINE' &&
                        booking.scheduleDescription && (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                              <FileText className="h-3.5 w-3.5" />
                              {t('tutorBookingRequests.labels.scheduleDetails')}
                            </p>
                            <div className="text-xs text-gray-600 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-3 rounded-lg border border-amber-100/50 max-h-24 overflow-y-auto">
                              {booking.scheduleDescription
                                .split('|')
                                .filter(line => !line.match(/Total Lessons?:/i))
                                .join(' | ')
                                .trim()}
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Right Section: Actions */}
                    <div className="lg:w-[20%] p-5 flex items-center justify-center bg-gradient-to-bl from-gray-50/50 to-white border-t lg:border-t-0 lg:border-l border-gray-100">
                      <Button
                        onClick={() => handleCreateClass(booking)}
                        className="w-full bg-gradient-to-r from-[#ff710b] to-[#ff8832] hover:from-[#e56000] hover:to-[#ff710b] text-white font-semibold shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all duration-300 transform hover:scale-[1.02]"
                        size="default"
                      >
                        <BookOpen className="h-4 w-4 mr-2" />
                        {booking.registrationType === 'TRIAL'
                          ? t('tutorBookingRequests.actions.goToClass')
                          : booking.course.type === 'SELF_PACED'
                            ? t('tutorBookingRequests.actions.viewClass')
                            : t('tutorBookingRequests.actions.createClass')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default TutorBookingRequests
