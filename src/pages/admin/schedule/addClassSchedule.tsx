import { useState, useEffect } from 'react'
import { format, startOfWeek} from 'date-fns'
import { useNavigate, useLocation } from 'react-router-dom'
import WeekSelector from '@/components/WeekSelector'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'
import {
  Loader2,
  Check,
  Calendar as CalendarIcon,
  BookOpen,
  Clock,
  Info,
  X,
} from 'lucide-react'

import { TIME_SLOTS } from '@/components/timeTable'
import axios from '@/services/axios'
import { fetchWeeklyAvailabilityData } from '@/services/api/tutorApi'
import type { AvailabilityData } from '@/models/schedule'

import { getCourseByTutorId } from '@/services/api/courseApi'
import type { CourseSummary } from '@/models/course'

import type { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'

import { getDayLabels, getDayLabelsShort } from './utils/scheduleUtils'
import { useTranslation } from 'react-i18next'

interface WeeklySchedule {
  dayOfWeek: number
  slotNumbers: number[]
}

interface WeeklySchedule {
  dayOfWeek: number
  slotNumbers: number[]
}

interface ClassScheduleFormData {
  courseId: number
  title: string
  description: string
  maxStudents: number
  startDate: string
  totalSessions: number
  weeklySchedules: WeeklySchedule[]
}

export default function AddClassSchedule() {
  const { t, i18n } = useTranslation()
  const dayLabels = getDayLabels(t)
  const dayLabelsShort = getDayLabelsShort(t)
  const navigate = useNavigate()
  const location = useLocation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingCourses, setIsLoadingCourses] = useState(false)
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false)
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [availabilityData, setAvailabilityData] =
    useState<AvailabilityData | null>(null)
  
  // Current week state - default to next week (Monday)
  const [currentWeek, setCurrentWeek] = useState<Date>(() => {
    const now = new Date()
    const dayOfWeek = now.getDay()
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(now)
    monday.setDate(now.getDate() + diff + 7) // Next week Monday
    return startOfWeek(monday, { weekStartsOn: 1 })
  })
  const [showBookingAlert, setShowBookingAlert] = useState(false)

  // Check for pre-filled data from booking request
  const bookingData = location.state as {
    fromBooking?: boolean
    bookingId?: number
    courseId?: number
    courseName?: string
    maxStudents?: number
    title?: string
    scheduleDescription?: string
    scheduleMatrix?: { [day: number]: number[] }
    totalLessons?: number
  } | null

  // Form data
  const [formData, setFormData] = useState<ClassScheduleFormData>({
    courseId: bookingData?.courseId || 0,
    title: '',
    description: '',
    maxStudents: bookingData?.maxStudents || 10,
    startDate: '',
    totalSessions: bookingData?.totalLessons || 5,
    weeklySchedules: [],
  })

  // State for selected slots (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const [selectedSlots, setSelectedSlots] = useState<{
    [day: string]: number[]
  }>({
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  })
  const currentUser = useSelector((state: RootState) => state.user.currentUser)

  // Show booking alert if data was pre-filled
  useEffect(() => {
    if (bookingData?.fromBooking) {
      setShowBookingAlert(true)

      // Pre-fill time slots if scheduleMatrix is provided
      if (bookingData.scheduleMatrix) {
        const newSelectedSlots: { [day: string]: number[] } = {
          0: [],
          1: [],
          2: [],
          3: [],
          4: [],
          5: [],
          6: [],
        }

        // Copy schedule matrix to selected slots
        Object.entries(bookingData.scheduleMatrix).forEach(([day, slots]) => {
          newSelectedSlots[day] = [...slots]
        })

        setSelectedSlots(newSelectedSlots)
      }
    }
  }, [])

  // Fetch courses on component mount
  useEffect(() => {
    fetchCourses()
  }, [])

  // Calculate start date when slots or selected week change
  useEffect(() => {
    if (Object.values(selectedSlots).some(slots => slots.length > 0)) {
      const calculatedStartDate = calculateStartDate()
      if (calculatedStartDate) {
        setFormData(prev => ({ ...prev, startDate: calculatedStartDate }))
      }
    }
  }, [selectedSlots, currentWeek])

  // Fetch availability data when currentWeek changes
  useEffect(() => {
    const startDate = format(currentWeek, 'yyyy-MM-dd')
    fetchAvailabilityData(startDate)
  }, [currentWeek])

  // Handle week change from WeekSelector
  const handleWeekChange = (week: Date) => {
    setCurrentWeek(startOfWeek(week, { weekStartsOn: 1 }))
    // Reset selected slots when changing week
    setSelectedSlots({
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    })
    // Also reset start date
    setFormData(prev => ({ ...prev, startDate: '' }))
  }

  // Fetch available courses
  const fetchCourses = async () => {
    setIsLoadingCourses(true)
    try {
      const course = await getCourseByTutorId(currentUser?.userId || '')
      if (course) {
        setCourses(course.filter(course => course.type === 'ONLINE'))
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.toast.coursesFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsLoadingCourses(false)
    }
  }

  // Fetch tutor availability data
  const fetchAvailabilityData = async (startDateValue: string) => {
    setIsLoadingAvailability(true)
    try {
      const data = await fetchWeeklyAvailabilityData(startDateValue)

      if (data) {
        setAvailabilityData(data)

        // Clear selected slots that are no longer available
        setSelectedSlots(prev => {
          const updatedSlots: { [day: string]: number[] } = {
            0: [],
            1: [],
            2: [],
            3: [],
            4: [],
            5: [],
            6: [],
          }

          Object.entries(prev).forEach(([day, slots]) => {
            const dayData = data.days.find(d => d.dayOfWeek === parseInt(day))

            if (dayData && dayData.isWorkDay) {
              updatedSlots[day] = slots.filter(slotNumber => {
                const slotData = dayData.slots.find(
                  s => s.slotNumber === slotNumber
                )
                return slotData?.isAvailable && !slotData?.isBooked
              })
            }
          })

          return updatedSlots
        })
      }
    } catch (error) {
      console.error('Failed to fetch availability data:', error)
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.toast.availabilityFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsLoadingAvailability(false)
    }
  }

  // Calculate start date based on nearest future session from selected slots in selected week
  const calculateStartDate = (): string => {
    // Use the selected week (currentWeek) as the reference point - it's already Monday of that week
    const mondayOfSelectedWeek = new Date(currentWeek)

    // Get all selected day-slot combinations
    const selectedDaySlots: {
      day: number
      slot: number
      startMinutes: number
    }[] = []
    Object.entries(selectedSlots).forEach(([day, slots]) => {
      slots.forEach(slotNumber => {
        const slot = TIME_SLOTS.find(s => s.slotNumber === slotNumber)
        if (slot) {
          const [hours, minutes] = slot.startTime.split(':').map(Number)
          const startMinutes = hours * 60 + minutes
          selectedDaySlots.push({
            day: parseInt(day),
            slot: slotNumber,
            startMinutes,
          })
        }
      })
    })

    if (selectedDaySlots.length === 0) return ''

    // Find the earliest session in the week (starting from Monday)
    let nearestSession: {
      day: number
      slot: number
      startMinutes: number
    } | null = null
    let minDaysFromMonday = Infinity

    selectedDaySlots.forEach(({ day, slot, startMinutes }) => {
      // Calculate days from Monday (Mon=0, Tue=1, ..., Sun=6)
      let daysFromMonday = day === 0 ? 6 : day - 1

      // If this session is sooner in the week than the current nearest, update
      if (
        daysFromMonday < minDaysFromMonday ||
        (daysFromMonday === minDaysFromMonday &&
          nearestSession &&
          startMinutes < nearestSession.startMinutes)
      ) {
        minDaysFromMonday = daysFromMonday
        nearestSession = { day, slot, startMinutes }
      }
    })

    if (!nearestSession) return ''

    // Calculate the actual date based on the selected week's Monday
    const startDate = new Date(mondayOfSelectedWeek)
    startDate.setDate(startDate.getDate() + minDaysFromMonday)

    return format(startDate, 'yyyy-MM-dd')
  }

  // Check if a day in the selected week is in the past (before today)
  const isPastDay = (dayOfWeek: number): boolean => {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Reset to start of day
    
    // Calculate the date for this day in the selected week
    const mondayOfSelectedWeek = new Date(currentWeek)
    // dayOfWeek: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    // We need to convert to offset from Monday (Monday = 0, ..., Sunday = 6)
    const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    const targetDate = new Date(mondayOfSelectedWeek)
    targetDate.setDate(mondayOfSelectedWeek.getDate() + daysFromMonday)
    targetDate.setHours(0, 0, 0, 0)
    
    return targetDate <= today
  }

  // Check if a slot is available
  const isSlotAvailable = (day: number, slotNumber: number): boolean => {
    if (!availabilityData) return false
    
    // If this day is in the past, it's not available
    if (isPastDay(day)) return false

    const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
    if (!dayData || !dayData.isWorkDay) return false

    const slotData = dayData.slots.find(s => s.slotNumber === slotNumber)
    return (slotData?.isAvailable && !slotData?.isBooked) || false
  }

  // Check if a slot is already booked
  const isSlotBooked = (day: number, slotNumber: number): boolean => {
    if (!availabilityData) return false

    const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
    if (!dayData) return false

    const slotData = dayData.slots.find(s => s.slotNumber === slotNumber)
    return slotData?.isBooked || false
  }

  // Get booking information for tooltip
  const getSlotStatus = (day: number, slotNumber: number): string => {
    if (!availabilityData) return t('addClassSchedule.slotStatus.noData')

    const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
    if (!dayData) return t('addClassSchedule.slotStatus.noDayData')

    if (!dayData.isWorkDay) return t('addClassSchedule.slotStatus.notWorkDay')

    const slotData = dayData.slots.find(s => s.slotNumber === slotNumber)
    if (!slotData) return t('addClassSchedule.slotStatus.noSlotData')

    if (slotData.isBooked) {
      return t('addClassSchedule.slotStatus.booked', {
        classId: slotData.classId,
        sessionNumber: slotData.sessionNumber,
      })
    }

    if (!slotData.isAvailable) {
      return t('addClassSchedule.slotStatus.unavailable')
    }

    return t('addClassSchedule.slotStatus.available')
  }

  // Handle slot toggle
  const handleSlotToggle = (day: number, slot: number) => {
    if (!isSlotAvailable(day, slot)) {
      toast({
        title: t('addClassSchedule.toast.cannotSelect'),
        description: getSlotStatus(day, slot),
        variant: 'destructive',
      })
      return
    }

    setSelectedSlots(prev => {
      const dayKey = day.toString()
      const currentSlots = prev[dayKey] || []

      if (currentSlots.includes(slot)) {
        return {
          ...prev,
          [dayKey]: currentSlots.filter(s => s !== slot),
        }
      } else {
        return {
          ...prev,
          [dayKey]: [...currentSlots, slot].sort((a, b) => a - b),
        }
      }
    })
  }

  // Handle form field changes
  const handleInputChange = (
    field: keyof ClassScheduleFormData,
    value: any
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Validate form
  const validateForm = (): boolean => {
    if (!formData.courseId) {
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.validation.selectCourse'),
        variant: 'destructive',
      })
      return false
    }

    if (!formData.title.trim()) {
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.validation.enterTitle'),
        variant: 'destructive',
      })
      return false
    }

    if (formData.maxStudents < 1) {
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.validation.minStudents'),
        variant: 'destructive',
      })
      return false
    }

    if (formData.totalSessions < 5) {
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.validation.minSessions'),
        variant: 'destructive',
      })
      return false
    }

    const hasSlots = Object.values(selectedSlots).some(
      slots => slots.length > 0
    )
    if (!hasSlots) {
      toast({
        title: t('addClassSchedule.toast.error'),
        description: t('addClassSchedule.validation.selectSlots'),
        variant: 'destructive',
      })
      return false
    }

    return true
  }

  // Submit form
  const handleSubmit = async () => {
    if (!validateForm()) return

    const weeklySchedules: WeeklySchedule[] = []
    Object.entries(selectedSlots).forEach(([day, slots]) => {
      if (slots.length > 0) {
        weeklySchedules.push({
          dayOfWeek: parseInt(day),
          slotNumbers: slots,
        })
      }
    })

    const payload: ClassScheduleFormData = {
      ...formData,
      weeklySchedules,
    }

    try {
      setIsSubmitting(true)
      const response = await axios.post('/tutor/classes', payload)

      if (response.data.code === 1000) {
        toast({
          title: t('addClassSchedule.toast.success'),
          description: t('addClassSchedule.toast.scheduleCreated'),
        })
        setTimeout(() => {
          navigate('/dashboard/tutor/class/list')
        }, 2000)
      } else {
        throw new Error(
          response.data.message || t('addClassSchedule.toast.createFailed')
        )
      }
    } catch (error: any) {
      console.error('Failed to create class schedule:', error)
      toast({
        title: t('addClassSchedule.toast.error'),
        description:
          error.response?.data?.message ||
          t('addClassSchedule.toast.createFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-7xl">
      <Card className="shadow-sm border-0 ring-1 ring-gray-200">
        <CardHeader className="space-y-1 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <CalendarIcon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">
                {t('addClassSchedule.title')}
              </CardTitle>
              <CardDescription className="text-sm mt-1">
                {t('addClassSchedule.subtitle')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {/* Booking Pre-fill Alert */}
        {showBookingAlert && bookingData?.fromBooking && (
          <div className="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  {t('addClassSchedule.bookingAlert.title')}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  {t('addClassSchedule.bookingAlert.description', {
                    bookingId: bookingData.bookingId,
                  })}
                </p>
              </div>
              <button
                onClick={() => setShowBookingAlert(false)}
                className="text-blue-600 hover:text-blue-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <CardContent className="space-y-6">
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              {t('addClassSchedule.basicInfo.title')}
            </h3>

            {/* Form Layout - 3 Rows */}
            <div className="space-y-4">
              {/* Row 1: Class Title (50%) | Course (50%) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Class Title */}
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">
                    {t('addClassSchedule.classTitle.label')}{' '}
                    <span className="text-red-500">
                      {t('addClassSchedule.classTitle.required')}
                    </span>
                  </Label>
                  <Input
                    id="title"
                    placeholder={t('addClassSchedule.classTitle.placeholder')}
                    value={formData.title}
                    onChange={e => handleInputChange('title', e.target.value)}
                    className="h-10"
                  />
                </div>

                {/* Course Selection */}
                <div className="space-y-2">
                  <Label htmlFor="course" className="text-sm font-medium">
                    {t('addClassSchedule.course.label')}{' '}
                    <span className="text-red-500">
                      {t('addClassSchedule.course.required')}
                    </span>
                  </Label>
                  {isLoadingCourses ? (
                    <div className="flex items-center text-sm text-muted-foreground h-10 px-3 border rounded-md bg-gray-50">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      {t('addClassSchedule.course.loading')}
                    </div>
                  ) : courses.length > 0 ? (
                    <Select
                      value={
                        formData.courseId > 0
                          ? formData.courseId.toString()
                          : undefined
                      }
                      onValueChange={value =>
                        handleInputChange('courseId', parseInt(value))
                      }
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue
                          placeholder={t('addClassSchedule.course.placeholder')}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {courses.map(course => (
                          <SelectItem
                            key={course.id}
                            value={course.id.toString()}
                          >
                            {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="text-sm text-red-500">
                      {t('addClassSchedule.course.noCourses')}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Start Date (33%) | Total Sessions (33%) | Max Students (33%) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Start Date */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    {t('addClassSchedule.startDate.label')}
                  </Label>
                  <div className="relative h-10 px-3 rounded-md border border-gray-300 bg-gray-50 flex items-center justify-between cursor-not-allowed text-center">
                    <span className="text-sm text-gray-600 flex-1 truncate">
                      {formData.startDate
                        ? format(new Date(formData.startDate), 'dd/MM/yyyy')
                        : t('addClassSchedule.startDate.selectSlot')}
                    </span>
                    <CalendarIcon className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
                  </div>
                  {formData.startDate && (
                    <p className="text-xs text-muted-foreground">
                      {t('addClassSchedule.startDate.autoNote')}
                    </p>
                  )}
                </div>

                {/* Total Sessions */}
                <div className="space-y-2">
                  <Label
                    htmlFor="total-sessions"
                    className="text-sm font-medium"
                  >
                    {t('addClassSchedule.totalSessions.label')}{' '}
                    <span className="text-red-500">
                      {t('addClassSchedule.totalSessions.required')}
                    </span>
                  </Label>
                  <Input
                    id="total-sessions"
                    type="number"
                    min="1"
                    max="20"
                    placeholder={t(
                      'addClassSchedule.totalSessions.placeholder'
                    )}
                    value={formData.totalSessions}
                    onChange={e =>
                      handleInputChange(
                        'totalSessions',
                        parseInt(e.target.value) || 1
                      )
                    }
                    className="h-10 text-center"
                  />
                </div>

                {/* Max Students */}
                <div className="space-y-2">
                  <Label htmlFor="maxStudents" className="text-sm font-medium">
                    {t('addClassSchedule.maxStudents.label')}{' '}
                    <span className="text-red-500">
                      {t('addClassSchedule.maxStudents.required')}
                    </span>
                  </Label>
                  <Input
                    id="maxStudents"
                    type="number"
                    min="1"
                    max="50"
                    placeholder={t('addClassSchedule.maxStudents.placeholder')}
                    value={formData.maxStudents}
                    onChange={e =>
                      handleInputChange(
                        'maxStudents',
                        parseInt(e.target.value) || 1
                      )
                    }
                    className="h-10 text-center"
                  />
                </div>
              </div>

              {/* Row 3: Description (Full Width) */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  {t('addClassSchedule.description.label')}
                </Label>
                <Textarea
                  id="description"
                  placeholder={t('addClassSchedule.description.placeholder')}
                  value={formData.description}
                  onChange={e =>
                    handleInputChange('description', e.target.value)
                  }
                  rows={6}
                  className="resize-none"
                />
              </div>
            </div>
          </div>

          {/* Weekly Schedule Section */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {t('addClassSchedule.weeklySchedule.title')}{' '}
                    <span className="text-red-500">
                      {t('addClassSchedule.weeklySchedule.required')}
                    </span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t('addClassSchedule.weeklySchedule.description')}
                  </p>
                </div>

              {/* Legend - Compact Version */}
              <div className="hidden lg:flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="h-4 w-4 bg-blue-500 rounded flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                  <span className="text-gray-600">
                    {t('addClassSchedule.legend.selected')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-4 w-4 bg-white border-2 border-gray-300 rounded"></div>
                  <span className="text-gray-600">
                    {t('addClassSchedule.legend.available')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-4 w-4 bg-orange-50 border-2 border-orange-300 rounded"></div>
                  <span className="text-gray-600">
                    {t('addClassSchedule.legend.booked')}
                  </span>
                </div>
              </div>
              </div>

              {/* Week Selector */}
              
                <WeekSelector
                  currentWeek={currentWeek}
                  onWeekChange={handleWeekChange}
                  disabled={isLoadingAvailability}
                  showLabel={false}
                  className="mb-4 sm:mb-6"
                  minWeek={new Date()} // Don't allow selecting weeks before current week
                />
              
              
            </div>

            {isLoadingAvailability ? (
              <div className="flex justify-center items-center py-12 bg-gray-50 rounded-lg">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                <span className="ml-3 text-sm text-gray-500">
                  {t('addClassSchedule.loading.availability')}
                </span>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border bg-white">
                <table className="w-full min-w-[700px] border-collapse table-fixed">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="py-2 px-3 text-xs font-semibold text-gray-700 w-[100px] text-center">
                        {t('addClassSchedule.slotLabel')}
                      </th>
                      {[1, 2, 3, 4, 5, 6, 0].map(day => (
                        <th
                          key={day}
                          className="py-2 px-2 text-center text-xs font-semibold text-gray-700 w-[calc((100%-100px)/7)]"
                        >
                          <div className="hidden sm:block">
                            {dayLabels[day as keyof typeof dayLabels]}
                          </div>
                          <div className="sm:hidden">
                            {dayLabelsShort[day as keyof typeof dayLabelsShort]}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {TIME_SLOTS.map((slot, index) => (
                      <tr
                        key={slot.slotNumber}
                        className={cn(
                          'border-b last:border-b-0 hover:bg-gray-50/50 transition-colors',
                          index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                        )}
                      >
                        <td className="py-2 px-3">
                          <div className="flex flex-col">
                            <div className="text-xs font-semibold text-gray-900 text-center">
                              {i18n.language === 'en'
                                ? slot.slotName
                                : slot.name}
                            </div>
                            <div className="text-[10px] text-gray-500 mt-0.5 text-center">
                              {slot.startTime.substring(0, 5)} -{' '}
                              {slot.endTime.substring(0, 5)}
                            </div>
                          </div>
                        </td>

                        {[1, 2, 3, 4, 5, 6, 0].map(day => {
                          const isSelected = selectedSlots[day]?.includes(
                            slot.slotNumber
                          )
                          const isAvailable = isSlotAvailable(
                            day,
                            slot.slotNumber
                          )
                          const isBooked = isSlotBooked(day, slot.slotNumber)
                          const slotStatus = getSlotStatus(day, slot.slotNumber)

                          if (isBooked) {
                            return (
                              <td key={day} className="p-1" title={slotStatus}>
                                <div className="h-12 w-full flex items-center justify-center bg-orange-50 border border-orange-200 rounded cursor-not-allowed">
                                  <CalendarIcon className="h-4 w-4 text-orange-500" />
                                </div>
                              </td>
                            )
                          }

                          if (!isAvailable) {
                            return (
                              <td key={day} className="p-1" title={slotStatus}>
                                <div className="h-12 w-full flex items-center justify-center bg-gray-100 rounded cursor-not-allowed opacity-40">
                                  <span className="text-[10px] text-gray-400 font-medium">
                                    N/A
                                  </span>
                                </div>
                              </td>
                            )
                          }

                          return (
                            <td key={day} className="p-1" title={slotStatus}>
                              <div
                                className={cn(
                                  'h-12 w-full flex items-center justify-center rounded cursor-pointer transition-all duration-200',
                                  isSelected
                                    ? 'bg-blue-500 hover:bg-blue-600 shadow-sm scale-95'
                                    : 'bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300'
                                )}
                                onClick={() =>
                                  handleSlotToggle(day, slot.slotNumber)
                                }
                              >
                                {isSelected && (
                                  <Check className="h-5 w-5 text-white font-bold" />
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
            )}

            {/* Legend - Mobile Version */}
            <div className="lg:hidden grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 bg-blue-500 rounded flex items-center justify-center flex-shrink-0">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-gray-600">
                  {t('addClassSchedule.legend.selected')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 bg-white border-2 border-gray-300 rounded flex-shrink-0"></div>
                <span className="text-gray-600">
                  {t('addClassSchedule.legend.available')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 bg-gray-100 rounded flex-shrink-0 opacity-40"></div>
                <span className="text-gray-600">
                  {t('addClassSchedule.legend.unavailable')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 bg-orange-50 border-2 border-orange-300 rounded flex-shrink-0"></div>
                <span className="text-gray-600">
                  {t('addClassSchedule.legend.bookedShort')}
                </span>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col flex-end sm:flex-row gap-3 border-t bg-gray-50/50 p-4">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
            className="w-full sm:w-auto order-2 sm:order-1"
          >
            {t('addClassSchedule.buttons.cancel')}
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={isSubmitting || isLoadingAvailability}
            className="w-full sm:w-auto text-white bg-blue-600 hover:bg-blue-700 order-1 sm:order-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('addClassSchedule.buttons.creating')}
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                {t('addClassSchedule.buttons.create')}
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
