import { useState, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTranslation } from 'react-i18next'

interface Document {
  id: number
  type: string
  fileName: string
  status: string
}

interface AddCommentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (
    text: string,
    type: string,
    isVisibleToTutor: boolean,
    documentId?: number
  ) => Promise<void>
  submitting: boolean
  documents?: Document[]
}

const AddCommentDialog = ({
  open,
  onOpenChange,
  onSubmit,
  submitting,
  documents = [],
}: AddCommentDialogProps) => {
  const { t } = useTranslation()
  const [commentText, setCommentText] = useState('')
  const [commentType, setCommentType] = useState<'GENERAL' | string>('GENERAL')
  const [isVisibleToTutor, setIsVisibleToTutor] = useState(false)
  const [selectedDocumentId, setSelectedDocumentId] = useState<
    number | undefined
  >(undefined)

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setCommentText('')
      setCommentType('GENERAL')
      setIsVisibleToTutor(false)
      setSelectedDocumentId(undefined)
    }
  }, [open])

  // Reset selectedDocumentId when commentType is not DOCUMENT_ISSUE
  useEffect(() => {
    if (commentType !== 'DOCUMENT_ISSUE') {
      setSelectedDocumentId(undefined)
    }
  }, [commentType])

  const handleSubmit = async () => {
    await onSubmit(
      commentText.trim(),
      commentType,
      isVisibleToTutor,
      selectedDocumentId
    )
  }

  const handleClose = () => {
    onOpenChange(false)
    setCommentText('')
    setCommentType('GENERAL')
    setIsVisibleToTutor(false)
    setSelectedDocumentId(undefined)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('verification.detail.addComment.title')}</DialogTitle>
          <DialogDescription>
            {t('verification.detail.addComment.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>
              {t('verification.detail.addComment.content')}{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder={t('verification.detail.addComment.placeholder')}
              rows={4}
              className="mt-2"
            />
          </div>

          <div>
            <Label>{t('verification.detail.addComment.type')}</Label>
            <Select value={commentType} onValueChange={setCommentType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GENERAL" defaultChecked={true}>
                  {t('verification.detail.addComment.types.general')}
                </SelectItem>
                <SelectItem value="DOCUMENT_ISSUE">
                  {t('verification.detail.addComment.types.documentIssue')}
                </SelectItem>
                <SelectItem value="PROFILE_ISSUE">
                  {t('verification.detail.addComment.types.profileIssue')}
                </SelectItem>
                <SelectItem value="APPROVAL_NOTE">
                  {t('verification.detail.addComment.types.approvalNote')}
                </SelectItem>
                <SelectItem value="REJECTION_REASON">
                  {t('verification.detail.addComment.types.rejectionReason')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {commentType === 'DOCUMENT_ISSUE' && documents.length > 0 && (
            <div>
              <Label>
                {t('verification.detail.addComment.selectDocument')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={selectedDocumentId?.toString()}
                onValueChange={value => setSelectedDocumentId(Number(value))}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue
                    placeholder={t(
                      'verification.detail.addComment.selectDocumentPlaceholder'
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {documents.map(doc => (
                    <SelectItem key={doc.id} value={doc.id.toString()}>
                      {doc.fileName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox
              id="visible"
              checked={isVisibleToTutor}
              onCheckedChange={checked =>
                setIsVisibleToTutor(checked as boolean)
              }
            />
            <label
              htmlFor="visible"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {t('verification.detail.addComment.visibleToTutor')}
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t('verification.detail.addComment.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('verification.detail.addComment.processing')}
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {t('verification.detail.addComment.send')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { AddCommentDialog }
