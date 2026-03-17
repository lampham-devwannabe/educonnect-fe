import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertCircle,
  Mail,
  User,
  UserPlus,
  Users,
  X,
  Check,
  CalendarCheck2,
  Loader2,
  Trash2,
} from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { NumberInput } from '@/components/ui/numberInput'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/useToast'
import type { CourseDetails } from '@/models/course'
import type { AvailabilityData } from '@/models/schedule'
import { format, startOfWeek, addDays, addWeeks } from 'date-fns'
import { formatCurrency } from '@/utils/formatCurrency'

const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
  { value: 0, label: 'Sunday', short: 'Sun' },
]

const TIME_SLOTS = [
  { value: 1, label: '7:00 - 8:30', short: '7-8.30' },
  { value: 2, label: '8:30 - 10:00', short: '8.30-10' },
  { value: 3, label: '10:00 - 11:30', short: '10-11.30' },
  { value: 4, label: '11:30 - 13:00', short: '11.30-13' },
  { value: 5, label: '13:00 - 14:30', short: '13-14.30' },
  { value: 6, label: '14:30 - 16:00', short: '14.30-16' },
  { value: 7, label: '16:00 - 17.30', short: '16-17.30' },
  { value: 8, label: '17:30 - 19:00', short: '17.30-19' },
  { value: 9, label: '19:00 - 20:30', short: '19-20.30' },
  { value: 10, label: '20:30 - 22:00', short: '20.30-22' },
]

interface CreateBookingTabProps {
  course: CourseDetails
  groupType: 'INDIVIDUAL' | 'GROUP'
  onGroupTypeChange: (type: 'INDIVIDUAL' | 'GROUP') => void
  lessons: number
  onLessonsChange: (lessons: number) => void
  memberEmails: string[]
  onAddMember: (email: string, userId: string) => void
  onRemoveMember: (index: number) => void
  selectedDays: { [key: number]: number[] }
  onTimeSlotToggle: (day: number, slot: number) => void
  onClearSchedule: () => void
  availabilityData: AvailabilityData | null
  loadingAvailability: boolean
  scheduleError: string | null
  currentUser: any
  onCheckEmail: (email: string) => Promise<string | null>
}

export const CreateBookingTab = ({
  course,
  groupType,
  onGroupTypeChange,
  lessons,
  onLessonsChange,
  memberEmails,
  onAddMember,
  onRemoveMember,
  selectedDays,
  onTimeSlotToggle,
  onClearSchedule,
  availabilityData,
  loadingAvailability,
  scheduleError,
  currentUser,
  onCheckEmail,
}: CreateBookingTabProps) => {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [checkingEmail, setCheckingEmail] = useState(false)
  const [emailError, setEmailError] = useState('')

  // Reset schedule when lessons count changes
  useEffect(() => {
    onClearSchedule()
  }, [lessons])

  // Calculate next week for date display
  const currentWeek = startOfWeek(new Date(), { weekStartsOn: 1 })
  const nextWeek = addWeeks(currentWeek, 1)

  const getTotalSelectedSlots = () => {
    return Object.values(selectedDays).flat().length
  }

  const getDateForDay = (day: number): string => {
    let dayDate = new Date(nextWeek)
    const daysOffset = day === 0 ? 6 : day - 1
    dayDate = addDays(dayDate, daysOffset)
    return format(dayDate, 'dd/MM')
  }

  const getSlotData = (day: number, slotNumber: number) => {
    if (!availabilityData) return null
    const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
    if (!dayData) return null
    const slotData = dayData.slots.find(s => s.slotNumber === slotNumber)
    if (!slotData) return null
    if (slotData.slotStatus === 'AVAILABLE' && dayData.isWorkDay) {
      return slotData
    }
    return null
  }

  const isSlotAvailable = (day: number, slotNumber: number): boolean => {
    return getSlotData(day, slotNumber) !== null
  }

  const isTimeSlotSelected = (day: number, slot: number): boolean => {
    return selectedDays[day]?.includes(slot) || false
  }

  const handleAddMemberByEmail = async () => {
    if (!newMemberEmail.trim()) {
      setEmailError(t('booking.create.enterEmail'))
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(newMemberEmail.trim())) {
      setEmailError(t('booking.create.invalidEmail'))
      return
    }

    if (memberEmails.length >= 4) {
      setEmailError(t('booking.create.maxMembersReached'))
      return
    }

    try {
      setCheckingEmail(true)
      setEmailError('')

      const userId = await onCheckEmail(newMemberEmail.trim())

      if (userId) {
        if (memberEmails.includes(newMemberEmail.trim())) {
          setEmailError(t('booking.create.alreadyAdded'))
          return
        }

        if (userId === currentUser?.id || userId === currentUser?.userId) {
          setEmailError(t('booking.create.cannotAddSelf'))
          return
        }

        onAddMember(newMemberEmail.trim(), userId)
        setNewMemberEmail('')
      } else {
        setEmailError(t('booking.create.userNotFound'))
      }
    } catch (error) {
      console.error('Error checking email:', error)
      setEmailError(t('booking.create.emailCheckError'))
    } finally {
      setCheckingEmail(false)
    }
  }

  const handleTimeSlotToggle = (day: number, slot: number) => {
    if (!isSlotAvailable(day, slot)) {
      toast({
        title: t('booking.create.tutorNotAvailable'),
        description: t('booking.create.tutorNotAvailableDescription'),
        variant: 'destructive',
      })
      return
    }

    const isCurrentlySelected = isTimeSlotSelected(day, slot)

    if (!isCurrentlySelected && getTotalSelectedSlots() >= lessons) {
      toast({
        title: t('booking.create.maxSlotsReached'),
        description: t('booking.create.maxSlotsDescription', { max: lessons }),
        variant: 'destructive',
      })
      return
    }

    onTimeSlotToggle(day, slot)
  }

  return (
    <div className="space-y-6">
      {/* Group Type */}
      <Card>
        <CardHeader>
          <CardTitle>{t('booking.create.groupType')}</CardTitle>
          {course?.type === 'SELF_PACED' && (
            <p className="text-sm text-gray-600 mt-1">
              {t('booking.create.selfPacedIndividualOnly')}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={groupType}
            onValueChange={value =>
              onGroupTypeChange(value as 'INDIVIDUAL' | 'GROUP')
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${groupType === 'INDIVIDUAL'
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-orange-300'
                  }`}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem value="INDIVIDUAL" id="individual" />
                  <Label htmlFor="individual" className="flex-1 cursor-pointer">
                    <div className="font-bold text-gray-900 mb-1">
                      {t('booking.create.individual')}
                    </div>
                    <p className="text-sm text-gray-600">
                      {t('booking.create.individualDesc')}
                    </p>
                  </Label>
                </div>
              </div>

              <div
                className={`p-4 border-2 rounded-xl transition-all ${course?.type === 'SELF_PACED'
                  ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-100'
                  : groupType === 'GROUP'
                    ? 'border-orange-500 bg-orange-50 cursor-pointer'
                    : 'border-gray-200 hover:border-orange-300 cursor-pointer'
                  }`}
                onClick={e => {
                  if (course?.type === 'SELF_PACED') {
                    e.preventDefault()
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem
                    value="GROUP"
                    id="group"
                    disabled={course?.type === 'SELF_PACED'}
                  />
                  <Label
                    htmlFor="group"
                    className={`flex-1 ${course?.type === 'SELF_PACED'
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                      }`}
                  >
                    <div className="font-bold text-gray-900 mb-1">
                      {t('booking.create.group')}
                    </div>
                    <p className="text-sm text-gray-600">
                      {course?.type === 'SELF_PACED'
                        ? t('booking.create.groupNotAvailableForSelfPaced')
                        : t('booking.create.groupDesc')}
                    </p>
                  </Label>
                </div>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Pricing & Lessons */}
      <Card>
        <CardHeader>
          <CardTitle>{t('booking.create.pricingTitle')}</CardTitle>
          <CardDescription>
            {course?.type === 'SELF_PACED'
              ? t('booking.create.fixedPriceOnline')
              : t('booking.create.enterPriceAndLessons')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/*  Side-by-side layout for ONLINE courses: Price on left, Lessons input on right */}
          {course?.type === 'ONLINE' ? (
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left: Total Course Price */}
              <div className="flex-1">
                <div className="p-6 bg-gradient-to-br from-orange-50 via-orange-50 to-red-50 rounded-xl border-2 border-orange-300 shadow-sm h-full">
                  <div className="flex flex-col gap-3">
                    <span className="text-base font-semibold text-gray-800">
                      {t('booking.create.totalCoursePrice')}
                    </span>
                    <div className="text-left">
                      <span className="text-4xl font-bold text-orange-600">
                        {formatCurrency(course?.price || 0)}
                      </span>
                      <span className="text-xl font-semibold text-orange-500 ml-2">
                        VND
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {t('booking.create.fixedPriceNotice')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Number of Lessons Input */}
              <div className="flex-1">
                <div className="space-y-3">
                  <Label
                    htmlFor="lessons"
                    className="text-base font-semibold text-gray-900 block"
                  >
                    {t('booking.create.numberOfLessons')}
                  </Label>

                  <div className="flex flex-col gap-4">
                    <div className="w-full">
                      <NumberInput
                        id="lessons"
                        value={lessons}
                        onChange={onLessonsChange}
                        min={Math.max(1, (course?.totalLessons || 1) - 2)}
                        max={(course?.totalLessons || 1) + 2}
                        disabled={true}
                        defaultValue={course?.totalLessons || 1}
                        placeholder={(course?.totalLessons || 1).toString()}
                        className="h-14 text-2xl font-bold text-center border-2 border-orange-400 focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /*  Display only price for SELF_PACED courses */
            <div className="p-6 bg-gradient-to-br from-orange-50 via-orange-50 to-red-50 rounded-xl border-2 border-orange-300 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-2 sm:gap-0 mb-2">
                <span className="text-base font-semibold text-gray-800">
                  {t('booking.create.totalCoursePrice')}
                </span>
                <div className="text-right">
                  <span className="text-4xl font-bold text-orange-600">
                    {formatCurrency(course?.price || 0)}
                  </span>
                  <span className="text-xl font-semibold text-orange-500 ml-2">
                    VND
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                {t('booking.create.fixedPriceNotice')}
              </p>
            </div>
          )}

          {getTotalSelectedSlots() > lessons && (
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-700 text-sm">
                {t('booking.create.slotsExceedWarning', {
                  slots: getTotalSelectedSlots(),
                  lessons,
                })}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Group Members */}
      {groupType === 'GROUP' && (
        <Card>
          <CardHeader>
            <CardTitle>{t('booking.create.groupMembers')}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {t('booking.create.addMembersDesc')}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="memberEmail">
                {t('booking.create.memberEmail')}
              </Label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="memberEmail"
                    type="email"
                    value={newMemberEmail}
                    onChange={e => {
                      setNewMemberEmail(e.target.value)
                      setEmailError('')
                    }}
                    placeholder={t('booking.create.enterMemberEmail')}
                    className={`pl-10 ${emailError ? 'border-red-500' : ''}`}
                    onKeyPress={e => {
                      if (e.key === 'Enter') {
                        handleAddMemberByEmail()
                      }
                    }}
                    disabled={checkingEmail}
                  />
                </div>
                <Button
                  onClick={handleAddMemberByEmail}
                  variant="outline"
                  type="button"
                  disabled={
                    checkingEmail ||
                    !newMemberEmail.trim() ||
                    memberEmails.length >= 4
                  }
                >
                  {checkingEmail ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {emailError && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailError}
                </p>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700">
                  {t('booking.create.groupMembersList', {
                    count: memberEmails.length + 1,
                  })}
                </Label>
                <Badge
                  variant="secondary"
                  className={
                    memberEmails.length >= 4
                      ? 'bg-orange-100 text-orange-700'
                      : ''
                  }
                >
                  {memberEmails.length + 1}/5
                </Badge>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {/* Current user */}
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          {currentUser?.email || 'You'}
                        </span>
                        <Badge variant="default" className="text-xs">
                          {t('booking.create.owner')}
                        </Badge>
                      </div>
                      <p className="text-xs text-blue-600 mt-0.5">
                        {t('booking.create.groupCreator')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Members */}
                {memberEmails.map((email, index) => (
                  <div
                    key={email}
                    className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg group hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{email}</span>
                          <Badge variant="secondary" className="text-xs">
                            {t('booking.create.member')}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {t('booking.create.addedToGroup')}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => onRemoveMember(index)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {memberEmails.length === 0 && (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 mt-4">
                <Users className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">
                  {t('booking.create.noMembersYet')}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t('booking.create.startAddingMembers')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Weekly Schedule - Hidden for SELF_PACED courses */}
      {course?.type !== 'SELF_PACED' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <CardTitle>{t('booking.create.weeklySchedule')}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  {t('booking.create.weeklyScheduleDesc')}
                </p>
              </div>
              {getTotalSelectedSlots() > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClearSchedule}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('common.clearAll')}
                </Button>
              )}
            </div>
            {loadingAvailability && (
              <div className="flex items-center gap-2 text-sm text-blue-600 mt-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('booking.create.loadingAvailability')}
              </div>
            )}
          </CardHeader>
          <CardContent>
            {scheduleError ? (
              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-700">
                  {scheduleError}
                </AlertDescription>
              </Alert>
            ) : (
              <>
                {/* Note about course starting next week */}
                <Alert className="mb-4 bg-blue-50 border-blue-200">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                  <AlertTitle className="text-blue-900 font-bold">
                    {t('booking.create.courseStartsNextWeek')}
                  </AlertTitle>
                  <AlertDescription className="text-blue-700">
                    {t('booking.create.courseStartsNextWeekDesc')}
                  </AlertDescription>
                </Alert>

                <div className="border-2 border-gray-200 rounded-xl overflow-hidden">
                  {/* Header */}
                  <div className="grid grid-cols-8 bg-[#6750db]">
                    <div className="p-3 text-center text-white font-bold text-sm border-r border-white/20">
                      {t('booking.create.time')}
                    </div>
                    {DAYS_OF_WEEK.map(day => (
                      <div
                        key={day.value}
                        className="p-3 text-center text-white font-bold text-sm border-r border-white/20 last:border-r-0"
                      >
                        <div className="flex flex-col items-center">
                          <span>{day.short}</span>
                          <span className="text-xs font-normal opacity-90">
                            {getDateForDay(day.value)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Body */}
                  <div className="max-h-[50vh] overflow-y-auto">
                    {TIME_SLOTS.map((slot, slotIndex) => (
                      <div
                        key={slot.value}
                        className={`grid grid-cols-8 ${slotIndex % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                          }`}
                      >
                        <div className="p-3 text-center text-sm font-semibold text-gray-700 border-r border-gray-200 flex items-center justify-center">
                          <span>{slot.short}</span>
                        </div>
                        {DAYS_OF_WEEK.map(day => {
                          const isSelected = isTimeSlotSelected(
                            day.value,
                            slot.value
                          )
                          const isAvailable = isSlotAvailable(
                            day.value,
                            slot.value
                          )
                          const limitReached =
                            getTotalSelectedSlots() >= lessons
                          const canSelect = isSelected || !limitReached

                          return (
                            <div
                              key={`${day.value}-${slot.value}`}
                              onClick={() =>
                                handleTimeSlotToggle(day.value, slot.value)
                              }
                              className={cn(
                                'p-2 border-r border-gray-200 last:border-r-0 transition-all',
                                isAvailable && canSelect
                                  ? 'cursor-pointer'
                                  : 'cursor-not-allowed opacity-40'
                              )}
                              title={
                                !isAvailable
                                  ? t('booking.create.tutorNotAvailable')
                                  : limitReached && !isSelected
                                    ? t('booking.create.limitReached')
                                    : t('booking.create.clickToSelect')
                              }
                            >
                              <div
                                className={cn(
                                  'w-full h-10 rounded-lg flex items-center justify-center transition-all',
                                  isSelected && isAvailable
                                    ? 'bg-green-500'
                                    : isAvailable && canSelect
                                      ? 'bg-green-50 border-2 border-dashed border-green-300 hover:bg-green-100'
                                      : 'bg-gray-100 border-2 border-dashed border-gray-200'
                                )}
                              >
                                {isSelected && isAvailable && (
                                  <Check className="h-5 w-5 text-white font-bold" />
                                )}
                                {isAvailable && !isSelected && canSelect && (
                                  <CalendarCheck2 className="h-4 w-4 text-green-600 opacity-50" />
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="text-sm text-gray-600 text-center bg-blue-50 p-3 rounded-lg">
                    <span className="font-semibold text-blue-900">
                      {t('booking.create.selectedSlots', {
                        count: getTotalSelectedSlots(),
                      })}
                    </span>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-3 text-xs sm:text-sm justify-center">
                    <div className="flex items-center">
                      <div className="h-5 w-5 bg-green-500 rounded flex items-center justify-center mr-2">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                      <span>{t('booking.create.selected')}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="h-5 w-5 bg-green-50 border-2 border-dashed border-green-300 rounded mr-2"></div>
                      <span>{t('booking.create.available')}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="h-5 w-5 bg-gray-100 border-2 border-dashed border-gray-200 rounded mr-2 opacity-40"></div>
                      <span>{t('booking.create.unavailable')}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
