import { useState } from 'react'
import { startOfDay, endOfWeek, isWithinInterval, parseISO } from 'date-fns'
import {
  fetchWeeklyAvailabilityData,
  fetchWeeklyScheduleData,
  getScheduleChanges,
} from '@/services/api/tutorApi'
import type {
  AvailabilityData,
  ClassData,
  ScheduleChange,
} from '@/models/schedule'
import { toast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'

export const useScheduleData = (currentWeek: Date) => {
  const { t } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)
  const [availabilityData, setAvailabilityData] =
    useState<AvailabilityData | null>(null)
  const [scheduleData, setScheduleData] = useState<ClassData[]>([])
  const [makeupSessions, setMakeupSessions] = useState<ScheduleChange[]>([])
  const [scheduleChanges, setScheduleChanges] = useState<ScheduleChange[]>([])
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

  // Function to fetch tutor availability data
  const fetchAvailabilityData = async (startDateValue: string) => {
    try {
      const data = await fetchWeeklyAvailabilityData(startDateValue)

      if (data) {
        setAvailabilityData(data)

        // Pre-populate selected slots from API data
        const newSelectedSlots: { [day: string]: number[] } = {
          0: [],
          1: [],
          2: [],
          3: [],
          4: [],
          5: [],
          6: [],
        }

        data.days.forEach(day => {
          if (day.isWorkDay) {
            const dayKey = day.dayOfWeek.toString()

            day.slots.forEach(slot => {
              // Only mark as selected if status is AVAILABLE (not BOOKED or EXCEPTION)
              if (slot.isAvailable && slot.slotStatus === 'AVAILABLE') {
                if (!newSelectedSlots[dayKey]) {
                  newSelectedSlots[dayKey] = []
                }
                newSelectedSlots[dayKey].push(slot.slotNumber)
              }
            })
          }
        })

        setSelectedSlots(newSelectedSlots)
      }
    } catch (error) {
      console.error('Failed to fetch availability data:', error)
    }
  }

  // Function to fetch schedule data (booked classes)
  const fetchScheduleDataForWeek = async (startDate: string) => {
    try {
      const data = await fetchWeeklyScheduleData(startDate)

      if (data) {
        setScheduleData(data)
      } else {
        setScheduleData([])
      }
    } catch (error) {
      console.error('Failed to fetch schedule data:', error)
      setScheduleData([])
    }
  }

  // Function to fetch schedule changes for the week
  const fetchScheduleChangesData = async (startDate: string) => {
    try {
      // Fetch all schedule changes for the week (no status filter)
      const allChanges = await getScheduleChanges(undefined, startDate)
      setScheduleChanges(allChanges)

      // Filter only approved sessions for makeup display on the calendar
      const weekStartDay = startOfDay(currentWeek)
      const weekEndDay = endOfWeek(currentWeek, { weekStartsOn: 1 })

      const approvedSessions = allChanges.filter(session => {
        if (session.status !== 'APPROVED') return false
        const sessionDate = startOfDay(parseISO(session.newDate))
        return isWithinInterval(sessionDate, {
          start: weekStartDay,
          end: weekEndDay,
        })
      })

      setMakeupSessions(approvedSessions)
    } catch (error) {
      console.error('Failed to fetch schedule changes:', error)
      setScheduleChanges([])
      setMakeupSessions([])
    }
  }

  // Combined function to fetch all data
  const fetchAllData = async (startDateValue: string) => {
    setIsLoading(true)
    try {
      await Promise.all([
        fetchAvailabilityData(startDateValue),
        fetchScheduleDataForWeek(startDateValue),
        fetchScheduleChangesData(startDateValue),
      ])
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({
        title: t('useScheduleData.toast.error'),
        description: t('useScheduleData.toast.fetchError'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return {
    isLoading,
    availabilityData,
    scheduleData,
    makeupSessions,
    scheduleChanges,
    selectedSlots,
    setSelectedSlots,
    fetchAllData,
  }
}
