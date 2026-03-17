import { AlertTriangle } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface DocumentReviewAlertProps {
  allDocumentsApproved: boolean
  hasDocuments: boolean
  hasPendingDocuments: boolean
  pendingDocumentsCount: number
}

const DocumentReviewAlert = ({
  allDocumentsApproved,
  hasDocuments,
  hasPendingDocuments,
  pendingDocumentsCount,
}: DocumentReviewAlertProps) => {
  const { t } = useTranslation()

  if (allDocumentsApproved || !hasDocuments) {
    return null
  }

  return (
    <Alert className="border-yellow-200 bg-yellow-50">
      <AlertTriangle className="h-4 w-4 text-yellow-600" />
      <AlertTitle className="text-yellow-800">
        {t('verification.detail.documentReviewAlert.title')}
      </AlertTitle>
      <AlertDescription className="text-yellow-700">
        {hasPendingDocuments ? (
          <Trans
            i18nKey="verification.detail.documentReviewAlert.pendingMessage"
            values={{ count: pendingDocumentsCount }}
            components={{ strong: <strong /> }}
          />
        ) : (
          t('verification.detail.documentReviewAlert.rejectedMessage')
        )}
      </AlertDescription>
    </Alert>
  )
}

export { DocumentReviewAlert }
