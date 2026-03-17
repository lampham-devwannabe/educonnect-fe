import React, { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import {
  createRating,
  updateRating,
  deleteRating,
} from '@/services/api/ratingApi'
import type { TutorRatingDTO } from '@/models/rating'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface RatingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tutorId: string
  tutorName: string
  existingRating?: TutorRatingDTO | null
  onSuccess?: () => void
}

const RatingDialog: React.FC<RatingDialogProps> = ({
  open,
  onOpenChange,
  tutorId,
  tutorName,
  existingRating,
  onSuccess,
}) => {
  const { toast } = useToast()
  const { t } = useTranslation()
  const [rating, setRating] = useState<number>(0)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [content, setContent] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false)

  const isEditMode = !!existingRating

  useEffect(() => {
    if (open) {
      if (existingRating) {
        setRating(existingRating.rating)
        setContent(existingRating.content || '')
      } else {
        setRating(0)
        setContent('')
      }
    }
  }, [open, existingRating])

  const handleSubmit = async (): Promise<void> => {
    if (rating === 0) {
      toast({
        title: t('classDetails.rating.ratingRequired'),
        description: t('classDetails.rating.selectStarRating'),
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      let success = false

      if (isEditMode && existingRating) {
        const result = await updateRating(existingRating.ratingId, {
          rating,
          content: content.trim() || undefined,
        })
        success = !!result
      } else {
        const result = await createRating({
          tutorId,
          rating,
          content: content.trim() || undefined,
        })
        success = !!result
      }

      if (success) {
        toast({
          title: t('classDetails.rating.success'),
          description: isEditMode
            ? t('classDetails.rating.ratingUpdated')
            : t('classDetails.rating.ratingSubmitted'),
        })
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast({
          title: t('classDetails.rating.error'),
          description: isEditMode
            ? t('classDetails.rating.updateFailed')
            : t('classDetails.rating.submitFailed'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: t('classDetails.rating.error'),
        description: isEditMode
          ? t('classDetails.rating.updateFailed')
          : t('classDetails.rating.submitFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClick = (): void => {
    // Close the main dialog before showing delete confirmation
    onOpenChange(false)
    setShowDeleteConfirm(true)
  }

  const handleDeleteCancel = (): void => {
    // Just close delete confirmation - don't reopen main dialog
    setShowDeleteConfirm(false)
  }

  const handleDelete = async (): Promise<void> => {
    if (!existingRating) return

    setIsSubmitting(true)
    try {
      const success = await deleteRating(existingRating.ratingId)

      if (success) {
        toast({
          title: t('classDetails.rating.success'),
          description: t('classDetails.rating.ratingDeleted'),
        })
        setShowDeleteConfirm(false)
        onSuccess?.()
      } else {
        toast({
          title: t('classDetails.rating.error'),
          description: t('classDetails.rating.deleteFailed'),
          variant: 'destructive',
        })
        // Just close delete confirmation - don't reopen main dialog
        setShowDeleteConfirm(false)
      }
    } catch (error) {
      toast({
        title: t('classDetails.rating.error'),
        description: t('classDetails.rating.deleteFailed'),
        variant: 'destructive',
      })
      // Just close delete confirmation - don't reopen main dialog
      setShowDeleteConfirm(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {isEditMode
                ? t('classDetails.rating.editTitle')
                : t('classDetails.rating.title')}
            </DialogTitle>
            <DialogDescription>
              {t('classDetails.rating.shareExperience')} {tutorName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Star Rating */}
            <div className="space-y-2">
              <Label>{t('classDetails.rating.yourRating')}</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110 focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 ${star <= (hoverRating || rating)
                        ? 'fill-orange-400 text-orange-400'
                        : 'text-gray-300'
                        }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-600">
                  {rating === 5 &&
                    t('classDetails.rating.ratingLabels.excellent')}
                  {rating === 4 &&
                    t('classDetails.rating.ratingLabels.veryGood')}
                  {rating === 3 && t('classDetails.rating.ratingLabels.good')}
                  {rating === 2 && t('classDetails.rating.ratingLabels.fair')}
                  {rating === 1 && t('classDetails.rating.ratingLabels.poor')}
                </p>
              )}
            </div>

            {/* Review Content */}
            <div className="space-y-2">
              <Label htmlFor="content">
                {t('classDetails.rating.yourReview')}
              </Label>
              <Textarea
                id="content"
                placeholder={t('classDetails.rating.reviewPlaceholder')}
                value={content}
                onChange={e => setContent(e.target.value)}
                maxLength={2000}
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-gray-500 text-right">
                {content.length}/2000{' '}
                {t('classDetails.rating.charactersRemaining')}
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            {isEditMode && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteClick}
                disabled={isSubmitting}
              >
                {t('classDetails.rating.delete')}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {t('classDetails.rating.cancel')}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || rating === 0}
              className="bg-teal-500 hover:bg-teal-600"
            >
              {isSubmitting
                ? t('classDetails.rating.submitting')
                : isEditMode
                  ? t('classDetails.rating.update')
                  : t('classDetails.rating.submit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={showDeleteConfirm}
        onOpenChange={open => !open && handleDeleteCancel()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('classDetails.rating.deleteConfirmTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('classDetails.rating.deleteConfirmDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              {t('classDetails.rating.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isSubmitting}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {isSubmitting
                ? t('classDetails.rating.deleting')
                : t('classDetails.rating.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default RatingDialog
