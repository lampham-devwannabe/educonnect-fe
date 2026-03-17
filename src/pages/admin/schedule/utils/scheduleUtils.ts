import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import type {
  AvailabilityData,
  SlotData,
  ClassData,
  ScheduleChange,
} from '@/models/schedule'
import { TIME_SLOTS } from '@/components/timeTable'
import type { TFunction } from 'i18next'

// Day labels (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
export const getDayLabels = (t: TFunction) => ({
  0: t('scheduleUtils.days.sunday'),
  1: t('scheduleUtils.days.monday'),
  2: t('scheduleUtils.days.tuesday'),
  3: t('scheduleUtils.days.wednesday'),
  4: t('scheduleUtils.days.thursday'),
  5: t('scheduleUtils.days.friday'),
  6: t('scheduleUtils.days.saturday'),
})

// Short day labels for mobile
export const getDayLabelsShort = (t: TFunction) => ({
  0: t('scheduleUtils.daysShort.sunday'),
  1: t('scheduleUtils.daysShort.monday'),
  2: t('scheduleUtils.daysShort.tuesday'),
  3: t('scheduleUtils.daysShort.wednesday'),
  4: t('scheduleUtils.daysShort.thursday'),
  5: t('scheduleUtils.daysShort.friday'),
  6: t('scheduleUtils.daysShort.saturday'),
})

// Get slot data for a specific day and slot number
export const getSlotData = (
  availabilityData: AvailabilityData | null,
  day: number,
  slotNumber: number
): SlotData | null => {
  if (!availabilityData) return null

  const dayData = availabilityData.days.find(d => d.dayOfWeek === day)
  if (!dayData) return null
  const result = dayData.slots.find(s => s.slotNumber === slotNumber) || null
  if (result && result.slotStatus === 'AVAILABLE' && !dayData.isWorkDay)
    return null
  return result
}

// Get class data for a specific day and slot
export const getClassData = (
  scheduleData: ClassData[],
  currentWeek: Date,
  day: number,
  slotNumber: number
) => {
  let dayDate = new Date(currentWeek)
  let daysOffset: number
  if (day === 0) {
    daysOffset = 6
  } else {
    daysOffset = day - 1
  }
  dayDate = addDays(dayDate, daysOffset)
  const dateStr = format(dayDate, 'yyyy-MM-dd')

  for (const classItem of scheduleData) {
    const session = classItem.sessions.find(
      s => s.sessionDate === dateStr && s.slotNumber === slotNumber
    )
    if (session) {
      return {
        classItem,
        session,
      }
    }
  }
  return null
}

// Get makeup session for a specific day and slot
export const getMakeupSession = (
  makeupSessions: ScheduleChange[],
  currentWeek: Date,
  day: number,
  slotNumber: number
) => {
  let dayDate = new Date(currentWeek)
  let daysOffset: number
  if (day === 0) {
    daysOffset = 6
  } else {
    daysOffset = day - 1
  }
  dayDate = addDays(dayDate, daysOffset)
  const dateStr = format(dayDate, 'yyyy-MM-dd')

  return makeupSessions.find(
    m => m.newDate === dateStr && m.newSlot === slotNumber
  )
}

// Check if session is in the future
export const isFutureSession = (
  currentWeek: Date,
  day: number,
  slotNumber: number
): boolean => {
  let dayDate = new Date(currentWeek)
  let daysOffset: number
  if (day === 0) {
    daysOffset = 6
  } else {
    daysOffset = day - 1
  }
  dayDate = addDays(dayDate, daysOffset)

  const slotInfo = TIME_SLOTS.find(s => s.slotNumber === slotNumber)
  if (!slotInfo) return false

  const sessionDateTime = new Date(
    `${format(dayDate, 'yyyy-MM-dd')}T${slotInfo.startTime}`
  )
  return !isBefore(sessionDateTime, new Date())
}

// Get booking/exception information for tooltip
export const getSlotInfo = (
  availabilityData: AvailabilityData | null,
  scheduleData: ClassData[],
  makeupSessions: ScheduleChange[],
  currentWeek: Date,
  day: number,
  slotNumber: number,
  t: TFunction
): string | null => {
  const slotData = getSlotData(availabilityData, day, slotNumber)
  const classData = getClassData(scheduleData, currentWeek, day, slotNumber)
  const makeupSession = getMakeupSession(
    makeupSessions,
    currentWeek,
    day,
    slotNumber
  )

  if (makeupSession) {
    return t('scheduleUtils.slotInfo.makeupApproved')
  }

  if (!slotData) return null

  if (slotData.slotStatus === 'BOOKED' && classData) {
    return `${classData.classItem.title} - ${classData.session.topic}`
  }

  if (slotData.slotStatus === 'EXCEPTION') {
    return (
      slotData.exceptionReason || t('scheduleUtils.slotInfo.exceptionReason')
    )
  }

  if (slotData.slotStatus === 'MOVED_TO') {
    return t('scheduleUtils.slotInfo.movedSlot')
  }

  return null
}

// Format session date
export const formatSessionDate = (date: Date): string => {
  return format(date, 'dd/MM/yyyy (EEEE)', { locale: vi })
}

// Helper function to get date for a specific day of week
export const getDateForDay = (currentWeek: Date, day: number): string => {
  let dayDate = new Date(currentWeek)
  let daysOffset: number
  if (day === 0) {
    daysOffset = 6 // Sunday is at the end
  } else {
    daysOffset = day - 1 // Monday = 0, Tuesday = 1, etc.
  }
  dayDate = addDays(dayDate, daysOffset)
  return format(dayDate, 'dd/MM')
}

// Get minimum makeup date (day after exception)
export const getMinMakeupDate = (exceptionStart?: Date): string => {
  if (exceptionStart) {
    const exceptionDate = startOfDay(new Date(exceptionStart))
    const nextDay = addDays(exceptionDate, 1)
    const today = startOfDay(new Date())
    return format(nextDay > today ? nextDay : today, 'yyyy-MM-dd')
  }
  return format(new Date(), 'yyyy-MM-dd')
}
