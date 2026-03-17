import { useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { BookOpen, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

// Time slots definition
export const TIME_SLOTS = [
  {
    slotNumber: 1,
    name: 'Ca 1',
    slotName: 'Slot 1',
    startTime: '07:00',
    endTime: '08:30',
  },
  {
    slotNumber: 2,
    name: 'Ca 2',
    slotName: 'Slot 2',
    startTime: '08:30',
    endTime: '10:00',
  },
  {
    slotNumber: 3,
    name: 'Ca 3',
    slotName: 'Slot 3',
    startTime: '10:00',
    endTime: '11:30',
  },
  {
    slotNumber: 4,
    name: 'Ca 4',
    slotName: 'Slot 4',
    startTime: '11:30',
    endTime: '13:00',
  },
  {
    slotNumber: 5,
    name: 'Ca 5',
    slotName: 'Slot 5',
    startTime: '13:00',
    endTime: '14:30',
  },
  {
    slotNumber: 6,
    name: 'Ca 6',
    slotName: 'Slot 6',
    startTime: '14:30',
    endTime: '16:00',
  },
  {
    slotNumber: 7,
    name: 'Ca 7',
    slotName: 'Slot 7',
    startTime: '16:00',
    endTime: '17:30',
  },
  {
    slotNumber: 8,
    name: 'Ca 8',
    slotName: 'Slot 8',
    startTime: '17:30',
    endTime: '19:00',
  },
  {
    slotNumber: 9,
    name: 'Ca 9',
    slotName: 'Slot 9',
    startTime: '19:00',
    endTime: '20:30',
  },
  {
    slotNumber: 10,
    name: 'Ca 10',
    slotName: 'Slot 10',
    startTime: '20:30',
    endTime: '22:00',
  },
]

interface ScheduleCalendarProps {
  events: any[]
  initialDate: Date
  loading?: boolean
  onEventClick?: (info: any) => void
  eventContent?: (info: any) => React.ReactNode
}

export const ScheduleCalendar = ({
  events,
  initialDate,
  onEventClick,
  eventContent,
}: ScheduleCalendarProps) => {
  const calendarRef = useRef<FullCalendar>(null)

  // Business hours for background highlighting
  const getBusinessHours = () => {
    return TIME_SLOTS.map(slot => ({
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      startTime: slot.startTime,
      endTime: slot.endTime,
      display: 'background',
      backgroundColor: 'rgba(240, 240, 240, 0.3)',
    }))
  }

  // Default event content if none is provided
  const defaultEventContent = (eventInfo: any) => (
    <div className="p-0.5 sm:p-1 h-full w-full overflow-hidden flex flex-col rounded-md border border-white/30 shadow-sm">
      <div className="font-medium text-[10px] sm:text-xs mb-0.5 truncate flex items-center">
        <BookOpen className="h-2.5 w-2.5 mr-0.5 sm:h-3 sm:w-3 sm:mr-1 inline flex-shrink-0" />
        <span className="truncate">{eventInfo.event.title}</span>
      </div>
      <div className="text-[10px] sm:text-xs opacity-90 truncate flex items-center">
        <Clock className="h-2.5 w-2.5 mr-0.5 sm:h-3 sm:w-3 sm:mr-1 inline flex-shrink-0" />
        <span>{eventInfo.event.extendedProps.slotName}</span>
      </div>
      <div className="mt-auto text-[10px] sm:text-xs opacity-90 truncate pt-0 sm:pt-0.5">
        <Badge
          variant="outline"
          className="bg-white/30 text-[8px] sm:text-[10px] px-1 py-0 font-normal truncate max-w-full"
        >
          {eventInfo.event.extendedProps.courseName}
        </Badge>
      </div>
    </div>
  )

  return (
    <div className="calendar-container-wrapper">
      <div className="calendar-scroll-container">
        <div className="min-h-[500px] min-w-[700px]">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            headerToolbar={false}
            weekends={true}
            allDaySlot={false}
            slotMinTime="07:00:00"
            slotMaxTime="22:00:00"
            events={events}
            initialDate={initialDate}
            height="auto"
            slotDuration="01:30:00"
            slotLabelInterval="01:30:00"
            views={{
              timeGridWeek: {
                dayHeaderFormat: {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'numeric',
                },
              },
            }}
            slotLabelContent={args => {
              const slotTime = args.date.toTimeString().substring(0, 5)
              const slot = TIME_SLOTS.find(s => s.startTime === slotTime)

              if (!slot) return null

              return {
                html: `
                <div class="simple-slot-container">
                  <div class="simple-time">
                    <span class="md:inline">${slot.startTime} - ${slot.endTime}</span>
                  </div>
                </div>
              `,
              }
            }}
            firstDay={1}
            eventContent={eventContent || defaultEventContent}
            eventClick={onEventClick}
            businessHours={getBusinessHours()}
            stickyHeaderDates={true}
            nowIndicator={false}
          />
        </div>
      </div>
    </div>
  )
}
