import { useState, useEffect } from 'react'
import { RotateCcw, Loader2 } from 'lucide-react'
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

interface RequestRevisionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (notes: string) => Promise<void>
  submitting: boolean
}

const RequestRevisionDialog = ({
  open,
  onOpenChange,
  onSubmit,
  submitting,
}: RequestRevisionDialogProps) => {
  const { t } = useTranslation()
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setNotes('')
      setError('')
    }
  }, [open])

  const handleSubmit = async () => {
    // Validate
    if (!notes.trim()) {
      setError(t('verification.detail.toast.enterRevisionNotes'))
      return
    }
    setError('')

    await onSubmit(notes.trim())
  }

  const handleClose = () => {
    onOpenChange(false)
    setNotes('')
    setError('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {t('verification.requestRevisionDialog.title')}
          </DialogTitle>
          <DialogDescription>
            {t('verification.requestRevisionDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>
              {t('verification.requestRevisionDialog.notesLabel')}{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={notes}
              onChange={e => {
                setNotes(e.target.value)
                if (error) setError('')
              }}
              placeholder={t('verification.requestRevisionDialog.placeholder')}
              rows={4}
              className="mt-2"
            />
            {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t('verification.requestRevisionDialog.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('verification.requestRevisionDialog.submitting')}
              </>
            ) : (
              <>
                <RotateCcw className="h-4 w-4 mr-2" />
                {t('verification.requestRevisionDialog.submit')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { RequestRevisionDialog }
