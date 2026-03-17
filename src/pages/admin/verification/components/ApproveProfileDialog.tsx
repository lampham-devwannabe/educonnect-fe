import { useState, useEffect } from 'react'
import { CheckCircle, Loader2 } from 'lucide-react'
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

interface ApproveProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (comments: string) => Promise<void>
  submitting: boolean
}

const ApproveProfileDialog = ({
  open,
  onOpenChange,
  onSubmit,
  submitting,
}: ApproveProfileDialogProps) => {
  const { t } = useTranslation()
  const [comments, setComments] = useState('')
  const [error, setError] = useState('')

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setComments('')
      setError('')
    }
  }, [open])

  const handleSubmit = async () => {
    // Validate
    if (!comments.trim()) {
      setError(t('verification.detail.toast.enterComment'))
      return
    }
    setError('')

    await onSubmit(comments.trim())
  }

  const handleClose = () => {
    onOpenChange(false)
    setComments('')
    setError('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t('verification.detail.approveProfile.title')}
          </DialogTitle>
          <DialogDescription>
            {t('verification.detail.approveProfile.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>
              {t('verification.detail.approveProfile.comments')}{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={comments}
              onChange={e => {
                setComments(e.target.value)
                if (error) setError('')
              }}
              placeholder={t('verification.detail.approveProfile.placeholder')}
              rows={3}
              className="mt-2"
            />
            {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t('verification.detail.approveProfile.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('verification.detail.approveProfile.processing')}
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {t('verification.detail.approveProfile.approve')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { ApproveProfileDialog }
