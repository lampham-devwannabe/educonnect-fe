import { useState, useEffect } from 'react'
import { XCircle, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useTranslation } from 'react-i18next'

interface RejectProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (reason: string) => Promise<void>
  submitting: boolean
}

const RejectProfileDialog = ({
  open,
  onOpenChange,
  onSubmit,
  submitting,
}: RejectProfileDialogProps) => {
  const { t } = useTranslation()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setReason('')
      setError('')
    }
  }, [open])

  const handleSubmit = async () => {
    // Validate
    if (!reason.trim()) {
      setError(t('verification.detail.toast.enterRejectionReason'))
      return
    }
    setError('')

    await onSubmit(reason.trim())
  }

  const handleClose = () => {
    onOpenChange(false)
    setReason('')
    setError('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {t('verification.rejectProfileDialog.title')}
          </DialogTitle>
          <DialogDescription>
            {t('verification.rejectProfileDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>
              {t('verification.rejectProfileDialog.reasonLabel')}{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={reason}
              onChange={e => {
                setReason(e.target.value)
                if (error) setError('')
              }}
              placeholder={t('verification.rejectProfileDialog.placeholder')}
              rows={3}
              className="mt-2"
            />
            {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t('verification.rejectProfileDialog.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            variant="destructive"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('verification.rejectProfileDialog.submitting')}
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                {t('verification.rejectProfileDialog.reject')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { RejectProfileDialog }
