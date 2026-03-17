import { cn } from '@/lib/utils'
import { TIME_SLOTS } from '@/components/timeTable'
import { endOfWeek, isBefore, startOfDay } from 'date-fns'
import {
  getDayLabels,
  getDayLabelsShort,
  getDateForDay,
} from '../utils/scheduleUtils'
import ScheduleTableCell from './scheduleTableCell'
import type {
  AvailabilityData,
  ClassData,
  ScheduleChange,
} from '@/models/schedule'
import { useTranslation } from 'react-i18next'

interface ScheduleTableProps {
  mode: 'view' | 'edit'
  currentWeek: Date
  availabilityData: AvailabilityData | null
  scheduleData: ClassData[]
  makeupSessions: ScheduleChange[]
  selectedSlots: { [day: string]: number[] }
  getSlotData: (day: number, slotNumber: number) => any
  getClassData: (day: number, slotNumber: number) => any
  getMakeupSession: (day: number, slotNumber: number) => any
  getSlotInfo: (day: number, slotNumber: number) => string | null
  handleSlotClick: (day: number, slot: number) => void
}

const scheduleTable = ({
  mode,
  currentWeek,
  selectedSlots,
  getSlotData,
  getClassData,
  getMakeupSession,
  getSlotInfo,
  handleSlotClick,
}: ScheduleTableProps) => {
  const { t, i18n } = useTranslation()
  const dayLabels = getDayLabels(t)
  const dayLabelsShort = getDayLabelsShort(t)

  // Check if the current week is in the past
  const isPastWeek = isBefore(
    endOfWeek(currentWeek, { weekStartsOn: 1 }),
    startOfDay(new Date())
  )

  return (
    <div className="overflow-x-auto -mx-4 sm:mx-0">
      <div className="inline-block min-w-full align-middle">
        <div className="overflow-hidden rounded-lg border">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-muted/50">
                <th className="sticky left-0 z-10 bg-muted/50 p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm w-16 sm:w-24">
                  {t('scheduleTable.slot')}
                </th>
                {/* Display days starting from Monday (1) to Sunday (0) */}
                {[1, 2, 3, 4, 5, 6, 0].map(day => (
                  <th
                    key={day}
                    className="p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm min-w-[48px] sm:min-w-[80px]"
                  >
                    <div className="flex flex-col items-center justify-center gap-0.5">
                      <span className="hidden sm:inline">
                        {dayLabels[day as keyof typeof dayLabels]}
                      </span>
                      <span className="sm:hidden font-medium">
                        {dayLabelsShort[day as keyof typeof dayLabelsShort]}
                      </span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground font-normal">
                        {getDateForDay(currentWeek, day)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map(slot => (
                <tr
                  key={slot.slotNumber}
                  className={cn(
                    'transition-colors',
                    slot.slotNumber % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                  )}
                >
                  <td className="sticky left-0 z-10 bg-background p-1.5 sm:p-2 border text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="font-medium text-xs sm:text-sm">
                        {i18n.language === 'en' ? slot.slotName : slot.name}
                      </div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                        {slot.startTime.substring(0, 5)} -{' '}
                        {slot.endTime.substring(0, 5)}
                      </div>
                    </div>
                  </td>

                  {/* Display days starting from Monday (1) to Sunday (0) */}
                  {[1, 2, 3, 4, 5, 6, 0].map(day => {
                    const slotData = getSlotData(day, slot.slotNumber)
                    const classData = getClassData(day, slot.slotNumber)
                    const makeupSession = getMakeupSession(day, slot.slotNumber)
                    const isSelected = selectedSlots[day]?.includes(
                      slot.slotNumber
                    )
                    const slotInfo = getSlotInfo(day, slot.slotNumber)

                    return (
                      <ScheduleTableCell
                        key={day}
                        day={day}
                        slotNumber={slot.slotNumber}
                        mode={mode}
                        slotData={slotData}
                        classData={classData}
                        makeupSession={makeupSession}
                        isSelected={isSelected}
                        slotInfo={slotInfo}
                        isPastWeek={isPastWeek}
                        handleSlotClick={handleSlotClick}
                      />
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default scheduleTable
