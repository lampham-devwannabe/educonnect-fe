import { MessageSquare, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ActionsCardProps {
  allDocumentsApproved: boolean
  hasDocuments: boolean
  hasRejectedDocuments: boolean
  currentStage: 'DOCUMENT_REVIEW' | 'COMPLETED' | 'REJECTED' | 'REVISION'
  onApprove: () => void
  onReject: () => void
  onRequestRevision: () => void
  onAddComment: () => void
}

const ActionsCard = ({
  allDocumentsApproved,
  hasDocuments,
  hasRejectedDocuments,
  currentStage,
  onApprove,
  onReject,
  onRequestRevision,
  onAddComment,
}: ActionsCardProps) => {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {t('verification.detail.actions.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {allDocumentsApproved && currentStage === 'DOCUMENT_REVIEW' && (
          <>
            {!hasRejectedDocuments && (
              <Button
                onClick={onApprove}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={
                  !allDocumentsApproved || !hasDocuments || hasRejectedDocuments
                }
              >
                {t('verification.detail.actions.approveProfile')}
              </Button>
            )}

            <Button
              onClick={onReject}
              className="w-full"
              variant="destructive"
              disabled={!allDocumentsApproved || !hasDocuments}
            >
              {t('verification.detail.actions.rejectProfile')}
            </Button>

            <Button
              onClick={onRequestRevision}
              className="w-full"
              variant="outline"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              {t('verification.detail.actions.requestRevision')}
            </Button>
          </>
        )}

        {currentStage !== 'REVISION' && (
          <Button onClick={onAddComment} className="w-full" variant="outline">
            <MessageSquare className="h-4 w-4 mr-2" />
            {t('verification.detail.actions.addComment')}
          </Button>
        )}
        {currentStage === 'REVISION' && (
          <div>{t('verification.detail.actions.noAction')}</div>
        )}
      </CardContent>
    </Card>
  )
}

export { ActionsCard }
