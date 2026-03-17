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
import { formatSessionDate } from '../utils/scheduleUtils'

interface LeaveRequestModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedEvent: any
  exceptionReason: string
  setExceptionReason: (reason: string) => void
  submitting: boolean
  handleCreateException: () => void
}

const leaveRequestModal = ({
  isOpen,
  onOpenChange,
  selectedEvent,
  exceptionReason,
  setExceptionReason,
  submitting,
  handleCreateException,
}: LeaveRequestModalProps) => {
  const { t } = useTranslation()

  const handleClose = () => {
    onOpenChange(false)
    setExceptionReason('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <div className="h-10 w-10 rounded-full flex items-center justify-center bg-red-100">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            {t('exceptionModal.title.exception')}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t('exceptionModal.description.exception')}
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

            {/* Exception Reason */}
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
                onChange={e => setExceptionReason(e.target.value.slice(0, 500))}
                placeholder={t('exceptionModal.exceptionReason.placeholder')}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            {t('exceptionModal.actions.cancel')}
          </Button>
          <Button
            onClick={handleCreateException}
            disabled={submitting || !exceptionReason.trim()}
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
                {t('exceptionModal.actions.submitException')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default leaveRequestModal
