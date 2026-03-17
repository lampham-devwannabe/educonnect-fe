import { cn } from '@/lib/utils'
import {
  CalendarSync,
  CalendarCheck,
  CalendarX2,
  CalendarCheck2,
} from 'lucide-react'
import type { SlotData, ClassData, ScheduleChange } from '@/models/schedule'
import { useTranslation } from 'react-i18next'

interface ScheduleTableCellProps {
  day: number
  slotNumber: number
  mode: 'view' | 'edit'
  slotData: SlotData | null
  classData: { classItem: ClassData; session: any } | null
  makeupSession: ScheduleChange | undefined
  isSelected: boolean
  slotInfo: string | null
  isPastWeek: boolean
  handleSlotClick: (day: number, slot: number) => void
}

const scheduleTableCell = ({
  day,
  slotNumber,
  mode,
  slotData,
  classData,
  makeupSession,
  isSelected,
  slotInfo,
  isPastWeek,
  handleSlotClick,
}: ScheduleTableCellProps) => {
  const { t } = useTranslation()

  // Makeup session (MOVED_TO) - highest priority
  if (makeupSession) {
    return (
      <td
        key={day}
        className="p-0.5 sm:p-1 border min-w-[60px] sm:min-w-[140px]"
        title={slotInfo || t('scheduleTableCell.makeupSession')}
      >
        <div
          className={cn(
            'h-14 sm:h-16 w-full rounded flex items-center border-2 transition-colors',
            isPastWeek
              ? 'bg-gray-100 border-gray-300'
              : 'bg-purple-50 border-purple-300',
            'justify-center sm:justify-start',
            mode === 'view'
              ? isPastWeek
                ? 'cursor-pointer hover:bg-gray-200'
                : 'cursor-pointer hover:bg-purple-100'
              : 'cursor-not-allowed'
          )}
          onClick={() => mode === 'view' && handleSlotClick(day, slotNumber)}
        >
          <CalendarSync className={cn('w-5 h-5 flex-shrink-0 sm:hidden', isPastWeek ? 'text-gray-500' : 'text-purple-600')} />
          <div className="hidden sm:flex items-center gap-1.5 px-2 w-full">
            <CalendarSync className={cn('w-5 h-5 flex-shrink-0', isPastWeek ? 'text-gray-500' : 'text-purple-600')} />
            <div className="flex flex-col items-start flex-1 min-w-0">
              <span className={cn('text-xs font-semibold truncate w-full leading-tight', isPastWeek ? 'text-gray-600' : 'text-purple-900')}>
                {t('scheduleTableCell.makeupLabel')}
              </span>
            </div>
          </div>
        </div>
      </td>
    )
  }

  // BOOKED status
  if (slotData?.slotStatus === 'BOOKED') {
    return (
      <td
        key={day}
        className="p-0.5 sm:p-1 border min-w-[60px] sm:min-w-[140px] max-w-[60px] sm:max-w-[140px]"
        title={slotInfo || t('scheduleTableCell.bookedSlot')}
      >
        <div
          className={cn(
            'h-14 sm:h-16 w-full rounded flex items-center border-2 transition-colors',
            isPastWeek
              ? 'bg-gray-100 border-gray-300'
              : 'bg-blue-50 border-blue-300',
            'justify-center sm:justify-start',
            mode === 'view'
              ? isPastWeek
                ? 'cursor-pointer hover:bg-gray-200'
                : 'cursor-pointer hover:bg-blue-100'
              : 'cursor-not-allowed'
          )}
          onClick={() => mode === 'view' && handleSlotClick(day, slotNumber)}
        >
          <CalendarCheck className={cn('w-5 h-5 flex-shrink-0 sm:hidden', isPastWeek ? 'text-gray-500' : 'text-blue-600')} />
          {classData && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 w-full overflow-hidden">
              <CalendarCheck className={cn('w-5 h-5 flex-shrink-0', isPastWeek ? 'text-gray-500' : 'text-blue-600')} />
              <div className="flex flex-col items-start flex-1 min-w-0 overflow-hidden">
                <span
                  className={cn('text-[12px] font-semibold w-full leading-tight truncate', isPastWeek ? 'text-gray-600' : 'text-blue-900')}
                  title={classData.classItem.course.name}
                >
                  {classData.classItem.course.name}
                </span>
                <span
                  className={cn('text-[10px] w-full font-medium truncate', isPastWeek ? 'text-gray-500' : 'text-blue-600')}
                  title={classData.classItem.title}
                >
                  {classData.classItem.title}
                </span>
              </div>
            </div>
          )}
        </div>
      </td>
    )
  }

  // EXCEPTION status
  if (slotData?.slotStatus === 'EXCEPTION') {
    return (
      <td
        key={day}
        className="p-0.5 sm:p-1 border min-w-[60px] sm:min-w-[140px] max-w-[60px] sm:max-w-[140px]"
        title={slotInfo || t('scheduleTableCell.exceptionSlot')}
      >
        <div
          className={cn(
            'h-14 sm:h-16 w-full rounded flex items-center border-2 transition-colors',
            isPastWeek
              ? 'bg-gray-100 border-gray-300'
              : 'bg-amber-50 border-amber-300',
            'justify-center sm:justify-start',
            mode === 'view'
              ? isPastWeek
                ? 'cursor-pointer hover:bg-gray-200'
                : 'cursor-pointer hover:bg-amber-100'
              : 'cursor-not-allowed'
          )}
          onClick={() => mode === 'view' && handleSlotClick(day, slotNumber)}
        >
          <CalendarX2 className={cn('w-5 h-5 flex-shrink-0 sm:hidden', isPastWeek ? 'text-gray-500' : 'text-amber-600')} />
          <div className="hidden sm:flex items-center gap-1.5 px-2 w-full overflow-hidden">
            <CalendarX2 className={cn('w-5 h-5 flex-shrink-0', isPastWeek ? 'text-gray-500' : 'text-amber-600')} />
            <div className="flex flex-col items-start flex-1 min-w-0 overflow-hidden">
              <span className={cn('text-xs font-semibold leading-tight truncate w-full', isPastWeek ? 'text-gray-600' : 'text-amber-900')}>
                {t('scheduleTableCell.exceptionLabel')}
              </span>
              {slotData.exceptionReason && (
                <span
                  className={cn('text-[10px] w-full font-medium truncate', isPastWeek ? 'text-gray-500' : 'text-amber-600')}
                  title={slotData.exceptionReason}
                >
                  {slotData.exceptionReason}
                </span>
              )}
            </div>
          </div>
        </div>
      </td>
    )
  }

  // AVAILABLE status
  return (
    <td
      key={day}
      className="p-0.5 sm:p-1 border min-w-[60px] sm:min-w-[140px]"
      title={
        mode === 'edit'
          ? t('scheduleTableCell.clickToToggle')
          : t('scheduleTableCell.clickToView')
      }
    >
      <div
        className={cn(
          'h-14 sm:h-16 w-full rounded flex items-center justify-center cursor-pointer transition-all duration-200 relative',
          isPastWeek
            ? 'bg-gray-100 hover:bg-gray-200 border-2 border-gray-300'
            : mode === 'edit'
              ? isSelected
                ? 'bg-green-500 hover:bg-green-600 shadow-sm'
                : 'bg-white hover:bg-green-50 border-2 border-dashed border-gray-300 hover:border-green-300'
              : slotData?.slotStatus === 'AVAILABLE'
                ? 'bg-green-50 hover:bg-green-100 border-2 border-green-200'
                : 'bg-white hover:bg-gray-50 border-2 border-dashed border-gray-200 hover:border-gray-300'
        )}
        onClick={() => handleSlotClick(day, slotNumber)}
      >
        {mode === 'edit' && isSelected && !isPastWeek && (
          <CalendarCheck2 className="h-5 w-5 sm:h-6 sm:w-6 text-white drop-shadow-sm" />
        )}
        {mode === 'view' && slotData?.slotStatus === 'AVAILABLE' && (
          <CalendarCheck2 className={cn('h-5 w-5 sm:h-6 sm:w-6', isPastWeek ? 'text-gray-500' : 'text-green-600')} />
        )}
      </div>
    </td>
  )
}

export default scheduleTableCell
