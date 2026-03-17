import { useState } from 'react'
import { FileText, CheckCircle, XCircle, Send, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Document {
  id: number
  fileName: string
  type: string
}

interface DocumentReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  document: Document | null
  onSubmit: (status: 'APPROVED' | 'REJECTED', reason: string) => Promise<void>
  submitting: boolean
}

const DocumentReviewDialog = ({
  open,
  onOpenChange,
  document,
  onSubmit,
  submitting,
}: DocumentReviewDialogProps) => {
  const { t } = useTranslation()
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'REJECTED'>(
    'APPROVED'
  )
  const [rejectionReason, setRejectionReason] = useState('')

  const handleSubmit = async () => {
    await onSubmit(reviewStatus, rejectionReason)
    // Reset state after successful submission
    setReviewStatus('APPROVED')
    setRejectionReason('')
  }

  const handleClose = () => {
    onOpenChange(false)
    setReviewStatus('APPROVED')
    setRejectionReason('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t('verification.detail.documentReview.title')}
          </DialogTitle>
          <DialogDescription>
            {t('verification.detail.documentReview.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {document && (
            <div className="border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{document.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {document.type}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div>
            <Label>
              {t('verification.detail.documentReview.reviewStatus')}
            </Label>
            <Select
              value={reviewStatus}
              onValueChange={(value: 'APPROVED' | 'REJECTED') =>
                setReviewStatus(value)
              }
            >
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="APPROVED">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>
                      {t('verification.detail.documentReview.approve')}
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value="REJECTED">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span>
                      {t('verification.detail.documentReview.reject')}
                    </span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {reviewStatus === 'REJECTED' && (
            <div>
              <Label>
                {t('verification.detail.documentReview.rejectionReason')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                placeholder={t(
                  'verification.detail.documentReview.rejectionPlaceholder'
                )}
                rows={4}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {t('verification.detail.documentReview.rejectionNote')}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            {t('verification.detail.documentReview.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('verification.detail.documentReview.processing')}
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {t('verification.detail.documentReview.confirm')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { DocumentReviewDialog }
