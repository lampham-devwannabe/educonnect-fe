import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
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
import { Badge } from '@/components/ui/badge'
import {
  Loader2,
  AlertCircle,
  Calendar,
  BookOpen,
  Clock,
  FileText,
  CheckCircle,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { TIME_SLOTS } from '@/components/timeTable'
import { formatSessionDate } from '../utils/scheduleUtils'

interface ExceptionModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedEvent: any
  exceptionReason: string
  setExceptionReason: (reason: string) => void
  makeupDate: string
  setMakeupDate: (date: string) => void
  makeupSlot: string
  setMakeupSlot: (slot: string) => void
  makeupReason: string
  setMakeupReason: (reason: string) => void
  submitting: boolean
  handleCreateException: () => void
  getMinMakeupDate: () => string
  isMakeupOnly?: boolean
}

const exceptionModal = ({
  isOpen,
  onOpenChange,
  selectedEvent,
  exceptionReason,
  setExceptionReason,
  makeupDate,
  setMakeupDate,
  makeupSlot,
  setMakeupSlot,
  makeupReason,
  setMakeupReason,
  submitting,
  handleCreateException,
  getMinMakeupDate,
  isMakeupOnly = false,
}: ExceptionModalProps) => {
  const { t } = useTranslation()
  const handleClose = () => {
    onOpenChange(false)
    setExceptionReason('')
    setMakeupDate('')
    setMakeupSlot('')
    setMakeupReason('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <div
              className={`h-10 w-10 rounded-full flex items-center justify-center ${isMakeupOnly ? 'bg-amber-100' : 'bg-red-100'}`}
            >
              {isMakeupOnly ? (
                <Calendar className="h-5 w-5 text-amber-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
            </div>
            {isMakeupOnly
              ? t('exceptionModal.title.makeup')
              : t('exceptionModal.title.exception')}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {isMakeupOnly
              ? t('exceptionModal.description.makeup')
              : t('exceptionModal.description.exception')}
          </DialogDescription>
        </DialogHeader>

        {selectedEvent && (
          <div className="space-y-6 py-4">
            {/* Session Info */}
            <div className="relative overflow-hidden rounded-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50">
              <div className="relative p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-blue-900 text-base">
                    {t('exceptionModal.sessionInfo.title')}
                  </h4>
                </div>
                <div className="space-y-2.5 pl-10">
                  <div className="flex items-start gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-900 font-medium">
                        {t('exceptionModal.sessionInfo.date')}
                      </p>
                      <p className="text-blue-700">
                        {formatSessionDate(selectedEvent.start)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <Clock className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-900 font-medium">
                        {t('exceptionModal.sessionInfo.time')}
                      </p>
                      <p className="text-blue-700">
                        {format(selectedEvent.start, 'HH:mm')} -{' '}
                        {format(selectedEvent.end, 'HH:mm')} (
                        {selectedEvent.slotName})
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Exception Reason - only show when creating exception */}
            {!isMakeupOnly && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="reason"
                    className="text-base font-semibold flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    {t('exceptionModal.exceptionReason.label')}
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
                  placeholder={t('exceptionModal.exceptionReason.placeholder')}
                  rows={3}
                  className="resize-none"
                />
              </div>
            )}

            {/* Makeup Session */}
            <div className="space-y-4 p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-amber-300">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-amber-600 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-amber-900 text-base mb-1 flex items-center gap-2">
                    {t('exceptionModal.makeupSection.title')}
                    <Badge variant="destructive" className="text-xs">
                      {t('exceptionModal.makeupSection.required')}
                    </Badge>
                  </h4>
                  <p className="text-sm text-amber-800 leading-relaxed">
                    {t('exceptionModal.makeupSection.description')}
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="makeup-date"
                    className="flex items-center gap-2 font-medium"
                  >
                    <Calendar className="h-4 w-4" />
                    {t('exceptionModal.makeupForm.dateLabel')}{' '}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="makeup-date"
                    type="date"
                    value={makeupDate}
                    onChange={e => setMakeupDate(e.target.value)}
                    min={getMinMakeupDate()}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="makeup-slot"
                    className="flex items-center gap-2 font-medium"
                  >
                    <Clock className="h-4 w-4" />
                    {t('exceptionModal.makeupForm.slotLabel')}{' '}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Select value={makeupSlot} onValueChange={setMakeupSlot}>
                    <SelectTrigger id="makeup-slot">
                      <SelectValue
                        placeholder={t(
                          'exceptionModal.makeupForm.slotPlaceholder'
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map(slot => (
                        <SelectItem
                          key={slot.slotNumber}
                          value={slot.slotNumber.toString()}
                        >
                          {slot.name} ({slot.startTime.substring(0, 5)} -{' '}
                          {slot.endTime.substring(0, 5)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="makeup-reason"
                    className="flex items-center gap-2 font-medium"
                  >
                    <FileText className="h-4 w-4" />
                    {t('exceptionModal.makeupForm.reasonLabel')}{' '}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="makeup-reason"
                    value={makeupReason}
                    onChange={e =>
                      setMakeupReason(e.target.value.slice(0, 500))
                    }
                    placeholder={t(
                      'exceptionModal.makeupForm.reasonPlaceholder'
                    )}
                    rows={3}
                    className="resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            {t('exceptionModal.actions.cancel')}
          </Button>
          <Button
            onClick={handleCreateException}
            disabled={
              submitting ||
              (!isMakeupOnly && !exceptionReason.trim()) ||
              !makeupDate ||
              !makeupSlot ||
              !makeupReason.trim()
            }
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('exceptionModal.actions.sending')}
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {isMakeupOnly
                  ? t('exceptionModal.actions.submitMakeup')
                  : t('exceptionModal.actions.submitException')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default exceptionModal
