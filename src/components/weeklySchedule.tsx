import { useState } from 'react'
import { format, parseISO, startOfDay, isBefore } from 'date-fns'
import { cn } from '@/lib/utils'
import {
  Loader2,
  Check,
  AlertCircle,
  Calendar,
  BookOpen,
  CheckCircle,
  FileText,
  Clock,
} from 'lucide-react'
import { TIME_SLOTS } from '@/components/timeTable'
import type {
  AvailabilityData,
  SlotData,
  ClassData,
  ScheduleChange,
} from '@/models/schedule'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Day labels
const DAY_LABELS = {
  0: 'Chủ nhật',
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
}

const DAY_LABELS_SHORT = {
  0: 'CN',
  1: 'T2',
  2: 'T3',
  3: 'T4',
  4: 'T5',
  5: 'T6',
  6: 'T7',
}

interface CellData {
  type: 'available' | 'booked' | 'exception' | 'makeup' | 'empty'
  slotData?: SlotData
  classData?: ClassData & { sessionId: number; sessionNumber: number }
  makeupData?: ScheduleChange
  date: string
  dayOfWeek: number
  slotNumber: number
}

interface WeeklyScheduleProps {
  availabilityData: AvailabilityData | null
  scheduleData?: ClassData[]
  makeupSessions?: ScheduleChange[]
  selectedSlots?: { [day: string]: number[] }
  currentWeekStart: Date
  onSlotToggle?: (day: number, slot: number) => void
  onCreateException?: (
    sessionId: number,
    reason: string,
    makeupInfo: any
  ) => void
  // Add new prop for registering available slots
  onRegisterAvailableSlot?: (date: string, slot: number) => void
  isLoading?: boolean
  showLegend?: boolean
  readOnly?: boolean
}

export default function WeeklySchedule({
  availabilityData,
  scheduleData = [],
  makeupSessions = [],
  selectedSlots = {},
  currentWeekStart,
  onSlotToggle,
  onCreateException,
  onRegisterAvailableSlot,
  isLoading = false,
  showLegend = true,
  readOnly = false,
}: WeeklyScheduleProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCell, setSelectedCell] = useState<CellData | null>(null)
  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false)
  const [exceptionReason, setExceptionReason] = useState('')
  const [makeupDate, setMakeupDate] = useState('')
  const [makeupSlot, setMakeupSlot] = useState('')
  const [makeupReason, setMakeupReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Add state for available slot registration
  const [isRegisterAvailableModalOpen, setIsRegisterAvailableModalOpen] =
    useState(false)
  const [registerReason, setRegisterReason] = useState('')
  const [registerSubmitting, setRegisterSubmitting] = useState(false)

  // Helper function to check if session is in the future
  const isFutureSession = (sessionDate: Date): boolean => {
    const today = startOfDay(new Date())
    const sessionDay = startOfDay(new Date(sessionDate))
    return !isBefore(sessionDay, today)
  }

  // Get cell data for a specific day and slot
  const getCellData = (day: number, slotNumber: number): CellData => {
    // Calculate the date for this cell
    const daysOffset = day === 0 ? 6 : day - 1
    const cellDate = new Date(currentWeekStart)
    cellDate.setDate(cellDate.getDate() + daysOffset)
    const dateStr = format(cellDate, 'yyyy-MM-dd')

    // Check for makeup sessions first (highest priority)
    const makeupSession = makeupSessions.find(
      makeup => makeup.newDate === dateStr && makeup.newSlot === slotNumber
    )
    if (makeupSession) {
      return {
        type: 'makeup',
        makeupData: makeupSession,
        date: dateStr,
        dayOfWeek: day,
        slotNumber,
      }
    }

    // Get slot data from availability
    const dayData = availabilityData?.days.find(d => d.dayOfWeek === day)
    const slotData = dayData?.slots.find(s => s.slotNumber === slotNumber)

    // Check for exception (second priority)
    if (slotData?.slotStatus === 'EXCEPTION') {
      return {
        type: 'exception',
        slotData,
        date: dateStr,
        dayOfWeek: day,
        slotNumber,
      }
    }

    // Check for booked class (third priority)
    if (slotData?.slotStatus === 'BOOKED') {
      // Find the class and session details
      for (const classItem of scheduleData) {
        const session = classItem.sessions.find(
          s => s.sessionDate === dateStr && s.slotNumber === slotNumber
        )
        if (session) {
          return {
            type: 'booked',
            slotData,
            classData: {
              ...classItem,
              sessionId: session.id,
              sessionNumber: session.sessionNumber,
            },
            date: dateStr,
            dayOfWeek: day,
            slotNumber,
          }
        }
      }
    }

    // Check if slot is available (last priority)
    if (slotData?.slotStatus === 'AVAILABLE' && dayData?.isWorkDay) {
      return {
        type: 'available',
        slotData,
        date: dateStr,
        dayOfWeek: day,
        slotNumber,
      }
    }

    return {
      type: 'empty',
      date: dateStr,
      dayOfWeek: day,
      slotNumber,
    }
  }

  // Handle cell click - updated to support available slot registration
  const handleCellClick = (cellData: CellData) => {
    if (cellData.type === 'available' && !readOnly) {
      if (onSlotToggle) {
        onSlotToggle(cellData.dayOfWeek, cellData.slotNumber)
      } else if (onRegisterAvailableSlot) {
        // Open modal to register this available slot
        setSelectedCell(cellData)
        setIsRegisterAvailableModalOpen(true)
      }
      return
    }

    if (
      cellData.type === 'booked' ||
      cellData.type === 'exception' ||
      cellData.type === 'makeup'
    ) {
      setSelectedCell(cellData)
      setIsModalOpen(true)
    }
  }

  // Handle create exception
  const handleCreateException = async () => {
    if (!selectedCell?.classData?.sessionId || !onCreateException) return

    if (!exceptionReason.trim() || exceptionReason.length < 10) {
      return
    }

    if (!makeupDate || !makeupSlot || !makeupReason.trim()) {
      return
    }

    try {
      setSubmitting(true)
      await onCreateException(
        selectedCell.classData.sessionId,
        exceptionReason,
        {
          date: makeupDate,
          slot: parseInt(makeupSlot),
          reason: makeupReason,
        }
      )

      setIsExceptionModalOpen(false)
      setExceptionReason('')
      setMakeupDate('')
      setMakeupSlot('')
      setMakeupReason('')
      setIsModalOpen(false)
    } catch (error) {
      console.error('Failed to create exception:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle register available slot
  const handleRegisterAvailableSlot = async () => {
    if (!selectedCell || !onRegisterAvailableSlot) return

    if (!registerReason.trim() || registerReason.length < 10) {
      return
    }

    try {
      setRegisterSubmitting(true)
      await onRegisterAvailableSlot(selectedCell.date, selectedCell.slotNumber)

      setIsRegisterAvailableModalOpen(false)
      setRegisterReason('')
    } catch (error) {
      console.error('Failed to register available slot:', error)
    } finally {
      setRegisterSubmitting(false)
    }
  }

  // Get minimum makeup date
  const getMinMakeupDate = () => {
    if (selectedCell?.date) {
      const exceptionDate = parseISO(selectedCell.date)
      const nextDay = new Date(exceptionDate)
      nextDay.setDate(nextDay.getDate() + 1)
      const today = new Date()
      return format(nextDay > today ? nextDay : nextDay, 'yyyy-MM-dd')
    }
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return format(tomorrow, 'yyyy-MM-dd')
  }

  // Render cell content based on type
  const renderCell = (cellData: CellData) => {
    const isSelected = selectedSlots[cellData.dayOfWeek]?.includes(
      cellData.slotNumber
    )

    switch (cellData.type) {
      case 'booked':
        return (
          <div
            className="h-12 sm:h-16 w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 cursor-pointer hover:shadow-md transition-all p-1"
            onClick={() => handleCellClick(cellData)}
            title="Click để xem chi tiết"
          >
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 mb-0.5" />
            <span className="text-[10px] font-medium text-blue-800 text-center line-clamp-1">
              Lớp học
            </span>
          </div>
        )

      case 'exception':
        return (
          <div
            className="h-12 sm:h-16 w-full flex flex-col items-center justify-center bg-amber-50 border-2 border-amber-300 cursor-pointer hover:shadow-md transition-all p-1"
            onClick={() => handleCellClick(cellData)}
            title="Click để xem chi tiết"
          >
            <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-amber-600 mb-0.5" />
            <span className="text-[10px] font-medium text-amber-800 text-center line-clamp-1">
              Xin nghỉ
            </span>
          </div>
        )

      case 'makeup':
        return (
          <div
            className="h-12 sm:h-16 w-full flex flex-col items-center justify-center bg-green-50 border-2 border-green-400 cursor-pointer hover:shadow-md transition-all p-1"
            onClick={() => handleCellClick(cellData)}
            title="Click để xem chi tiết"
          >
            <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 mb-0.5" />
            <span className="text-[10px] font-medium text-green-800 text-center line-clamp-1">
              Dạy bù
            </span>
          </div>
        )

      case 'available':
        return (
          <div
            className={cn(
              'h-12 sm:h-16 w-full flex items-center justify-center transition-all duration-200 relative',
              !readOnly && 'cursor-pointer',
              isSelected
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-white border-2 border-transparent',
              !readOnly &&
                !isSelected &&
                'hover:bg-green-50 hover:border-green-200',
              !readOnly && isSelected && 'hover:bg-green-600',
              // Add special styling if we can register
              !readOnly &&
                onRegisterAvailableSlot &&
                !isSelected &&
                'hover:bg-blue-50 hover:border-blue-200'
            )}
            onClick={() => handleCellClick(cellData)}
            title={
              readOnly
                ? undefined
                : onRegisterAvailableSlot
                  ? 'Click để đăng ký lịch dạy'
                  : 'Click để chọn/bỏ chọn'
            }
          >
            {isSelected ? (
              <Check className="h-4 w-4 sm:h-6 sm:w-6 text-white font-bold" />
            ) : onRegisterAvailableSlot ? (
              <div className="flex flex-col items-center">
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                <span className="text-[10px] text-blue-600 mt-0.5">
                  Đăng ký
                </span>
              </div>
            ) : null}
          </div>
        )

      default:
        return (
          <div className="h-12 sm:h-16 w-full bg-gray-100 cursor-not-allowed"></div>
        )
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-gray-500" />
        <span className="ml-3 text-sm sm:text-base text-gray-500">
          Đang tải lịch dạy...
        </span>
      </div>
    )
  }

  return (
    <>
      <div>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden rounded-lg border">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="sticky left-0 z-10 bg-muted/50 p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm w-16 sm:w-24">
                      Ca học
                    </th>
                    {[1, 2, 3, 4, 5, 6, 0].map(day => (
                      <th
                        key={day}
                        className="p-1.5 sm:p-2 border text-center font-medium text-xs sm:text-sm min-w-[48px] sm:min-w-[80px]"
                      >
                        <div className="flex flex-col items-center justify-center">
                          <span className="hidden sm:inline">
                            {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                          </span>
                          <span className="sm:hidden">
                            {
                              DAY_LABELS_SHORT[
                                day as keyof typeof DAY_LABELS_SHORT
                              ]
                            }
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
                        slot.slotNumber % 2 === 0
                          ? 'bg-background'
                          : 'bg-muted/10'
                      )}
                    >
                      <td className="sticky left-0 z-10 bg-background p-1.5 sm:p-2 border text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="font-medium text-xs sm:text-sm">
                            {slot.name}
                          </div>
                          <div className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                            {slot.startTime.substring(0, 5)} -{' '}
                            {slot.endTime.substring(0, 5)}
                          </div>
                        </div>
                      </td>

                      {[1, 2, 3, 4, 5, 6, 0].map(day => {
                        const cellData = getCellData(day, slot.slotNumber)
                        return (
                          <td
                            key={day}
                            className="p-0 border min-w-[48px] sm:min-w-[80px]"
                          >
                            {renderCell(cellData)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {showLegend && (
          <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 text-xs sm:text-sm">
            <div className="flex items-center">
              <div className="h-5 w-5 sm:h-6 sm:w-6 bg-green-500 rounded flex items-center justify-center mr-2">
                <Check className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
              </div>
              <span>Đã chọn có thể dạy</span>
            </div>
            <div className="flex items-center">
              <div className="h-5 w-5 sm:h-6 sm:w-6 bg-white border-2 border-gray-300 rounded mr-2"></div>
              <span>Chưa chọn</span>
            </div>
            <div className="flex items-center">
              <div className="h-5 w-5 sm:h-6 sm:w-6 bg-blue-50 border-2 border-blue-300 rounded flex items-center justify-center mr-2">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
              </div>
              <span>Lớp học</span>
            </div>
            <div className="flex items-center">
              <div className="h-5 w-5 sm:h-6 sm:w-6 bg-amber-50 border-2 border-amber-300 rounded flex items-center justify-center mr-2">
                <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-amber-600" />
              </div>
              <span>Xin nghỉ</span>
            </div>
            <div className="flex items-center">
              <div className="h-5 w-5 sm:h-6 sm:w-6 bg-green-50 border-2 border-green-400 rounded flex items-center justify-center mr-2">
                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
              </div>
              <span>Buổi dạy bù</span>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md max-w-[90vw] rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {selectedCell?.type === 'booked'
                ? 'Chi tiết buổi học'
                : selectedCell?.type === 'exception'
                  ? 'Chi tiết buổi xin nghỉ'
                  : 'Chi tiết buổi dạy bù'}
            </DialogTitle>
            <DialogDescription>
              {selectedCell?.type === 'booked'
                ? 'Thông tin chi tiết về buổi học'
                : selectedCell?.type === 'exception'
                  ? 'Thông tin về đơn xin nghỉ'
                  : 'Thông tin chi tiết về buổi dạy bù'}
            </DialogDescription>
          </DialogHeader>

          {selectedCell?.type === 'booked' && selectedCell.classData && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium text-base">
                  {selectedCell.classData.title}
                </h3>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {format(parseISO(selectedCell.date), 'EEEE, dd/MM/yyyy')}
                  </span>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.startTime.substring(0, 5)}{' '}
                    -{' '}
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.endTime.substring(0, 5)}
                  </span>
                  <Badge className="ml-2 bg-blue-100 text-blue-800 border-0">
                    {
                      TIME_SLOTS.find(
                        s => s.slotNumber === selectedCell.slotNumber
                      )?.name
                    }
                  </Badge>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <BookOpen className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>Khóa học: {selectedCell.classData.course.name}</span>
                  <Badge variant="outline" className="ml-2 border-blue-200">
                    Buổi #{selectedCell.classData.sessionNumber}
                  </Badge>
                </div>

                {selectedCell.classData.description && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center text-sm mb-1">
                      <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="font-medium">Mô tả:</span>
                    </div>
                    <p className="text-sm text-muted-foreground pl-6">
                      {selectedCell.classData.description}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                {isFutureSession(parseISO(selectedCell.date)) &&
                  onCreateException && (
                    <Button
                      onClick={() => {
                        setIsModalOpen(false)
                        setIsExceptionModalOpen(true)
                      }}
                      variant="destructive"
                      className="w-full sm:w-auto"
                    >
                      <AlertCircle className="h-4 w-4 mr-2" />
                      Xin nghỉ buổi này
                    </Button>
                  )}
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto"
                >
                  Đóng
                </Button>
              </DialogFooter>
            </div>
          )}

          {selectedCell?.type === 'exception' && selectedCell.slotData && (
            <div className="space-y-4">
              <div className="space-y-2 p-4 rounded-lg border bg-amber-50 border-amber-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2 text-amber-600" />
                    <span className="font-medium text-amber-900">
                      Đã xin nghỉ buổi này
                    </span>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-amber-100 text-amber-800"
                  >
                    Exception
                  </Badge>
                </div>

                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {format(parseISO(selectedCell.date), 'EEEE, dd/MM/yyyy')}
                  </span>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.startTime.substring(0, 5)}{' '}
                    -{' '}
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.endTime.substring(0, 5)}
                  </span>
                  <Badge className="ml-2 bg-amber-100 text-amber-800 border-0">
                    {selectedCell.slotData.slotName}
                  </Badge>
                </div>

                {selectedCell.slotData.exceptionReason && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center text-sm mb-1">
                      <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="font-medium">Lý do xin nghỉ:</span>
                    </div>
                    <p className="text-sm text-muted-foreground pl-6">
                      {selectedCell.slotData.exceptionReason}
                    </p>
                  </div>
                )}

                {selectedCell.slotData.hasScheduleChange &&
                  selectedCell.slotData.scheduleChangeInfo && (
                    <div className="pt-2 border-t">
                      <div className="flex items-center text-sm mb-1 text-green-800">
                        <CheckCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="font-medium">
                          Lịch dạy bù đã đăng ký:
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground pl-6 space-y-1">
                        <p>
                          Ngày:{' '}
                          {format(
                            parseISO(
                              selectedCell.slotData.scheduleChangeInfo.newDate
                            ),
                            'dd/MM/yyyy'
                          )}
                        </p>
                        <p>
                          Ca học: Slot{' '}
                          {selectedCell.slotData.scheduleChangeInfo.newSlot}
                        </p>
                        {selectedCell.slotData.scheduleChangeInfo.content && (
                          <p>
                            Lý do:{' '}
                            {selectedCell.slotData.scheduleChangeInfo.content}
                          </p>
                        )}
                        <Badge className="bg-yellow-100 text-yellow-800 mt-2">
                          Chờ duyệt
                        </Badge>
                      </div>
                    </div>
                  )}
              </div>

              <DialogFooter>
                <Button onClick={() => setIsModalOpen(false)}>Đóng</Button>
              </DialogFooter>
            </div>
          )}

          {selectedCell?.type === 'makeup' && selectedCell.makeupData && (
            <div className="space-y-4">
              <div className="space-y-2 p-4 rounded-lg border bg-green-50 border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                    <span className="font-medium text-green-900">
                      Buổi dạy bù
                    </span>
                  </div>
                  <Badge variant="default" className="bg-green-600">
                    Đã duyệt
                  </Badge>
                </div>

                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {format(parseISO(selectedCell.date), 'EEEE, dd/MM/yyyy')}
                  </span>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.startTime.substring(0, 5)}{' '}
                    -{' '}
                    {TIME_SLOTS.find(
                      s => s.slotNumber === selectedCell.slotNumber
                    )?.endTime.substring(0, 5)}
                  </span>
                  <Badge className="ml-2 bg-blue-100 text-blue-800 border-0">
                    {
                      TIME_SLOTS.find(
                        s => s.slotNumber === selectedCell.slotNumber
                      )?.name
                    }
                  </Badge>
                </div>

                {selectedCell.makeupData.oldDate && (
                  <div className="pt-2 border-t text-sm text-muted-foreground">
                    <span className="font-medium">Buổi học gốc: </span>
                    {format(
                      parseISO(selectedCell.makeupData.oldDate),
                      'dd/MM/yyyy'
                    )}
                  </div>
                )}

                {selectedCell.makeupData.content && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center text-sm mb-1">
                      <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="font-medium">Lý do:</span>
                    </div>
                    <p className="text-sm text-muted-foreground pl-6">
                      {selectedCell.makeupData.content}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button onClick={() => setIsModalOpen(false)}>Đóng</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Exception Request Modal */}
      {onCreateException && (
        <Dialog
          open={isExceptionModalOpen}
          onOpenChange={setIsExceptionModalOpen}
        >
          <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
                Tạo đơn xin nghỉ
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed">
                Khi xin nghỉ buổi học, bạn bắt buộc phải đăng ký lịch dạy bù.
                Vui lòng điền đầy đủ thông tin bên dưới.
              </DialogDescription>
            </DialogHeader>

            {selectedCell && (
              <div className="space-y-6 py-4">
                {/* Session Info */}
                <div className="relative overflow-hidden rounded-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/30 rounded-full -mr-16 -mt-16" />
                  <div className="relative p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-white" />
                      </div>
                      <h4 className="font-semibold text-blue-900 text-base">
                        Thông tin buổi học xin nghỉ
                      </h4>
                    </div>
                    <div className="space-y-2.5 pl-10">
                      <div className="flex items-start gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-blue-900 font-medium">Ngày học</p>
                          <p className="text-blue-700">
                            {format(
                              parseISO(selectedCell.date),
                              'EEEE, dd/MM/yyyy'
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 text-sm">
                        <Clock className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-blue-900 font-medium">Thời gian</p>
                          <p className="text-blue-700">
                            {TIME_SLOTS.find(
                              s => s.slotNumber === selectedCell.slotNumber
                            )?.startTime.substring(0, 5)}{' '}
                            -{' '}
                            {TIME_SLOTS.find(
                              s => s.slotNumber === selectedCell.slotNumber
                            )?.endTime.substring(0, 5)}{' '}
                            (
                            {
                              TIME_SLOTS.find(
                                s => s.slotNumber === selectedCell.slotNumber
                              )?.name
                            }
                            )
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Exception Reason */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="reason"
                      className="text-base font-semibold flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4" />
                      Lý do xin nghỉ
                      <span className="text-red-500">*</span>
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {exceptionReason.length}/500
                    </span>
                  </div>
                  <Textarea
                    id="reason"
                    value={exceptionReason}
                    onChange={e =>
                      setExceptionReason(e.target.value.slice(0, 500))
                    }
                    placeholder="Ví dụ: Có việc gia đình đột xuất, cần xin nghỉ buổi học này..."
                    rows={3}
                    className="resize-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                  {exceptionReason.length < 10 &&
                    exceptionReason.length > 0 && (
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Vui lòng nhập lý do chi tiết hơn (tối thiểu 10 ký tự)
                      </p>
                    )}
                </div>

                {/* Makeup Session Section */}
                <div className="space-y-4 p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-amber-300 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-amber-600 flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-amber-900 text-base mb-1 flex items-center gap-2">
                        Đăng ký lịch dạy bù
                        <Badge variant="destructive" className="text-xs">
                          Bắt buộc
                        </Badge>
                      </h4>
                      <p className="text-sm text-amber-800 leading-relaxed">
                        Chọn ngày và ca học để dạy bù buổi học bạn xin nghỉ.
                        Lịch dạy bù cần được phê duyệt.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="makeup-date"
                        className="flex items-center gap-2 font-medium"
                      >
                        <Calendar className="h-4 w-4 text-amber-700" />
                        Ngày dạy bù
                        <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="makeup-date"
                        type="date"
                        value={makeupDate}
                        onChange={e => setMakeupDate(e.target.value)}
                        min={getMinMakeupDate()}
                        className="w-full border-amber-300 focus:border-amber-500 focus:ring-amber-500 bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="makeup-slot"
                        className="flex items-center gap-2 font-medium"
                      >
                        <Clock className="h-4 w-4 text-amber-700" />
                        Ca học dạy bù
                        <span className="text-red-500">*</span>
                      </Label>
                      <Select value={makeupSlot} onValueChange={setMakeupSlot}>
                        <SelectTrigger className="border-amber-300 focus:border-amber-500 focus:ring-amber-500 bg-white">
                          <SelectValue placeholder="Chọn ca học phù hợp" />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_SLOTS.map(slot => (
                            <SelectItem
                              key={slot.slotNumber}
                              value={slot.slotNumber.toString()}
                            >
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant="outline"
                                  className="font-mono text-xs"
                                >
                                  {slot.name}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {slot.startTime.substring(0, 5)} -{' '}
                                  {slot.endTime.substring(0, 5)}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor="makeup-reason"
                          className="flex items-center gap-2 font-medium"
                        >
                          <FileText className="h-4 w-4 text-amber-700" />
                          Lý do đăng ký dạy bù
                          <span className="text-red-500">*</span>
                        </Label>
                        <span className="text-xs text-muted-foreground">
                          {makeupReason.length}/500
                        </span>
                      </div>
                      <Textarea
                        id="makeup-reason"
                        value={makeupReason}
                        onChange={e =>
                          setMakeupReason(e.target.value.slice(0, 500))
                        }
                        placeholder="Ví dụ: Đăng ký dạy bù vào thứ 7 để đảm bảo tiến độ học..."
                        rows={3}
                        className="resize-none border-amber-300 focus:border-amber-500 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                {exceptionReason &&
                  makeupDate &&
                  makeupSlot &&
                  makeupReason && (
                    <div className="p-4 bg-green-50 rounded-lg border-2 border-green-300">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <h5 className="font-semibold text-green-900">
                          Xác nhận thông tin
                        </h5>
                      </div>
                      <div className="space-y-2 text-sm text-green-800 pl-7">
                        <p>✓ Đã nhập lý do xin nghỉ</p>
                        <p>
                          ✓ Đã chọn ngày dạy bù:{' '}
                          {format(parseISO(makeupDate), 'dd/MM/yyyy')}
                        </p>
                        <p>
                          ✓ Đã chọn ca học:{' '}
                          {
                            TIME_SLOTS.find(
                              s => s.slotNumber.toString() === makeupSlot
                            )?.name
                          }
                        </p>
                        <p>✓ Đã nhập lý do đăng ký dạy bù</p>
                      </div>
                    </div>
                  )}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setIsExceptionModalOpen(false)
                  setExceptionReason('')
                  setMakeupDate('')
                  setMakeupSlot('')
                  setMakeupReason('')
                }}
                disabled={submitting}
                className="flex-1 sm:flex-initial"
              >
                Hủy bỏ
              </Button>
              <Button
                onClick={handleCreateException}
                disabled={
                  submitting ||
                  !exceptionReason.trim() ||
                  exceptionReason.length < 10 ||
                  !makeupDate ||
                  !makeupSlot ||
                  !makeupReason.trim() ||
                  makeupReason.length < 10
                }
                className="flex-1 sm:flex-initial bg-blue-600 hover:bg-blue-700"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Gửi đơn & Đăng ký
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Available Slot Registration Modal */}
      {onRegisterAvailableSlot && (
        <Dialog
          open={isRegisterAvailableModalOpen}
          onOpenChange={setIsRegisterAvailableModalOpen}
        >
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                Đăng ký lịch dạy
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed">
                Đăng ký slot trống này để có thể dạy học. Lịch dạy cần được phê
                duyệt trước khi có hiệu lực.
              </DialogDescription>
            </DialogHeader>

            {selectedCell && (
              <div className="space-y-6 py-4">
                {/* Slot Info */}
                <div className="relative overflow-hidden rounded-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/30 rounded-full -mr-16 -mt-16" />
                  <div className="relative p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                      <h4 className="font-semibold text-blue-900 text-base">
                        Thông tin slot đăng ký
                      </h4>
                    </div>
                    <div className="space-y-2.5 pl-10">
                      <div className="flex items-start gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-blue-900 font-medium">Ngày</p>
                          <p className="text-blue-700">
                            {format(
                              parseISO(selectedCell.date),
                              'EEEE, dd/MM/yyyy'
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 text-sm">
                        <Clock className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-blue-900 font-medium">Thời gian</p>
                          <p className="text-blue-700">
                            {TIME_SLOTS.find(
                              s => s.slotNumber === selectedCell.slotNumber
                            )?.startTime.substring(0, 5)}{' '}
                            -{' '}
                            {TIME_SLOTS.find(
                              s => s.slotNumber === selectedCell.slotNumber
                            )?.endTime.substring(0, 5)}{' '}
                            (
                            {
                              TIME_SLOTS.find(
                                s => s.slotNumber === selectedCell.slotNumber
                              )?.name
                            }
                            )
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Registration Reason */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="register-reason"
                      className="text-base font-semibold flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4" />
                      Lý do đăng ký
                      <span className="text-red-500">*</span>
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {registerReason.length}/500
                    </span>
                  </div>
                  <Textarea
                    id="register-reason"
                    value={registerReason}
                    onChange={e =>
                      setRegisterReason(e.target.value.slice(0, 500))
                    }
                    placeholder="Ví dụ: Muốn đăng ký thêm giờ dạy để tăng thu nhập, có kinh nghiệm dạy vào khung giờ này..."
                    rows={4}
                    className="resize-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                  {registerReason.length < 10 && registerReason.length > 0 && (
                    <p className="text-xs text-amber-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Vui lòng nhập lý do chi tiết hơn (tối thiểu 10 ký tự)
                    </p>
                  )}
                </div>

                {/* Confirmation */}
                {registerReason.length >= 10 && (
                  <div className="p-4 bg-green-50 rounded-lg border-2 border-green-300">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <h5 className="font-semibold text-green-900">
                        Sẵn sàng đăng ký
                      </h5>
                    </div>
                    <p className="text-sm text-green-800 pl-7">
                      Lịch dạy của bạn sẽ được gửi đến quản trị viên để phê
                      duyệt. Bạn sẽ nhận được thông báo khi lịch được duyệt.
                    </p>
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setIsRegisterAvailableModalOpen(false)
                  setRegisterReason('')
                }}
                disabled={registerSubmitting}
                className="flex-1 sm:flex-initial"
              >
                Hủy bỏ
              </Button>
              <Button
                onClick={handleRegisterAvailableSlot}
                disabled={
                  registerSubmitting ||
                  !registerReason.trim() ||
                  registerReason.length < 10
                }
                className="flex-1 sm:flex-initial bg-blue-600 hover:bg-blue-700"
              >
                {registerSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Xác nhận đăng ký
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
