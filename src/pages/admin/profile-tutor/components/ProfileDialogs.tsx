import { Loader2, Upload, Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useTranslation } from 'react-i18next'

interface ProfileDialogsProps {
  // Video dialog
  isVideoDialogOpen: boolean
  setIsVideoDialogOpen: (open: boolean) => void
  videoFile: File | null
  setVideoFile: (file: File | null) => void
  onUploadVideo: () => void

  // Document dialog
  isDocumentDialogOpen: boolean
  setIsDocumentDialogOpen: (open: boolean) => void
  documentFile: File | null
  documentType: 'CV' | 'CERTIFICATE'
  setDocumentFile: (file: File | null) => void
  setDocumentType: (type: 'CV' | 'CERTIFICATE') => void
  onUploadDocument: () => void

  // Update document dialog
  isUpdateDocumentDialogOpen: boolean
  setIsUpdateDocumentDialogOpen: (open: boolean) => void
  updateDocumentFile: File | null
  updateDocumentType: 'CV' | 'CERTIFICATE'
  setUpdateDocumentFile: (file: File | null) => void
  setUpdateDocumentType: (type: 'CV' | 'CERTIFICATE') => void
  onUpdateDocument: () => void

  // Submit for review dialog
  isSubmitDialogOpen: boolean
  setIsSubmitDialogOpen: (open: boolean) => void
  onSubmitForReview: () => void

  // Common states
  submitting: boolean
  uploadProgress: number
}

export default function ProfileDialogs({
  isVideoDialogOpen,
  setIsVideoDialogOpen,
  videoFile,
  setVideoFile,
  onUploadVideo,
  isDocumentDialogOpen,
  setIsDocumentDialogOpen,
  documentFile,
  documentType,
  setDocumentFile,
  setDocumentType,
  onUploadDocument,
  isUpdateDocumentDialogOpen,
  setIsUpdateDocumentDialogOpen,
  updateDocumentFile,
  updateDocumentType,
  setUpdateDocumentFile,
  setUpdateDocumentType,
  onUpdateDocument,
  isSubmitDialogOpen,
  setIsSubmitDialogOpen,
  onSubmitForReview,
  submitting,
  uploadProgress,
}: ProfileDialogsProps) {
  const { t } = useTranslation()

  return (
    <>
      {/* Upload Video Dialog */}
      <Dialog open={isVideoDialogOpen} onOpenChange={setIsVideoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('tutorProfile.uploadVideoIntro')}</DialogTitle>
            <DialogDescription>
              {t('tutorProfile.uploadVideoIntroDesc')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{t('tutorProfile.selectVideoFile')}</Label>
              <Input
                type="file"
                accept="video/*"
                onChange={e => setVideoFile(e.target.files?.[0] || null)}
                className="mt-2"
                disabled={submitting}
              />
              {videoFile && (
                <p className="text-sm text-muted-foreground mt-2">
                  {t('tutorProfile.fileSelected')}: {videoFile.name} (
                  {(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Progress bar */}
            {submitting && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('tutorProfile.uploading')}...
                  </span>
                  <span className="font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVideoDialogOpen(false)}
              disabled={submitting}
            >
              {t('tutorProfile.cancel')}
            </Button>
            <Button onClick={onUploadVideo} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('tutorProfile.uploading')}...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  {t('tutorProfile.upload')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Document Dialog */}
      <Dialog
        open={isDocumentDialogOpen}
        onOpenChange={setIsDocumentDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('tutorProfile.uploadDocument')}</DialogTitle>
            <DialogDescription>
              {t('tutorProfile.uploadDocumentDesc')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>
                {t('tutorProfile.dialogs.uploadDocument.documentType')}
              </Label>
              <Select
                value={documentType}
                onValueChange={(value: any) => setDocumentType(value)}
                disabled={submitting}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CV">{t('tutorProfile.cv')}</SelectItem>
                  <SelectItem value="CERTIFICATE">
                    {t('tutorProfile.certificate')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{t('tutorProfile.selectFile')}</Label>
              <Input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={e => setDocumentFile(e.target.files?.[0] || null)}
                className="mt-2"
                disabled={submitting}
              />
              {documentFile && (
                <p className="text-sm text-muted-foreground mt-2">
                  {t('common.fileSelected')}: {documentFile.name} (
                  {(documentFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Progress bar */}
            {submitting && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('common.uploading')}...
                  </span>
                  <span className="font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDocumentDialogOpen(false)}
              disabled={submitting}
            >
              {t('tutorProfile.cancel')}
            </Button>
            <Button onClick={onUploadDocument} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('common.uploading')}...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  {t('tutorProfile.upload')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Document Dialog */}
      <Dialog
        open={isUpdateDocumentDialogOpen}
        onOpenChange={setIsUpdateDocumentDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('tutorProfile.dialogs.updateDocument.title')}
            </DialogTitle>
            <DialogDescription>
              {t('tutorProfile.dialogs.updateDocument.description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Loại tài liệu</Label>
              <Select
                value={updateDocumentType}
                onValueChange={(value: any) => setUpdateDocumentType(value)}
                disabled={submitting}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CV">{t('tutorProfile.cv')}</SelectItem>
                  <SelectItem value="CERTIFICATE">
                    {t('tutorProfile.certificate')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>
                {t('tutorProfile.dialogs.updateDocument.selectNewFile')}
              </Label>
              <Input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={e =>
                  setUpdateDocumentFile(e.target.files?.[0] || null)
                }
                className="mt-2"
                disabled={submitting}
              />
              {updateDocumentFile && (
                <p className="text-sm text-muted-foreground mt-2">
                  {t('common.fileSelected')}: {updateDocumentFile.name} (
                  {(updateDocumentFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Progress bar */}
            {submitting && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('common.uploading')}...
                  </span>
                  <span className="font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsUpdateDocumentDialogOpen(false)}
              disabled={submitting}
            >
              {t('tutorProfile.cancel')}
            </Button>
            <Button onClick={onUpdateDocument} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('tutorProfile.dialogs.updateDocument.updating')}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  {t('tutorProfile.dialogs.updateDocument.update')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit for Review Dialog */}
      <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('tutorProfile.submitForReviewTitle')}</DialogTitle>
            <DialogDescription>
              {t('tutorProfile.submitForReviewDesc')}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsSubmitDialogOpen(false)}
              disabled={submitting}
            >
              {t('tutorProfile.cancel')}
            </Button>
            <Button onClick={onSubmitForReview} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('tutorProfile.submitting')}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {t('tutorProfile.confirmSubmit')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
