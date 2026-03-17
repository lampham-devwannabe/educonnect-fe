import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { MessageSquare } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type {
  VerificationProcessDetail,
  profileComments,
} from '@/services/api/adminVerifyApi'

interface ProcessInfoCardProps {
  process: VerificationProcessDetail
  comments: profileComments[]
}

const ProcessInfoCard = ({ process, comments }: ProcessInfoCardProps) => {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {t('verification.detail.processInfo.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {/* Document status summary */}
          <div className="p-3 bg-gray-50 rounded-lg space-y-2">
            <Label className="text-xs font-medium">
              {t('verification.detail.processInfo.documentStatus')}
            </Label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="flex flex-col items-center p-2 bg-green-50 rounded">
                <span className="font-semibold text-green-700">
                  {
                    process.documents.filter(d => d.status === 'APPROVED')
                      .length
                  }
                </span>
                <span className="text-green-600">
                  {t('verification.detail.processInfo.approved')}
                </span>
              </div>
              <div className="flex flex-col items-center p-2 bg-yellow-50 rounded">
                <span className="font-semibold text-yellow-700">
                  {process.documents.filter(d => d.status === 'PENDING').length}
                </span>
                <span className="text-yellow-600">
                  {t('verification.detail.processInfo.pending')}
                </span>
              </div>
              <div className="flex flex-col items-center p-2 bg-red-50 rounded">
                <span className="font-semibold text-red-700">
                  {
                    process.documents.filter(d => d.status === 'REJECTED')
                      .length
                  }
                </span>
                <span className="text-red-600">
                  {t('verification.detail.processInfo.rejected')}
                </span>
              </div>
            </div>
          </div>

          {/* Comment stats */}
          <div className="p-3 bg-blue-50 rounded-lg space-y-2">
            <Label className="text-xs font-medium flex items-center gap-2">
              <MessageSquare className="h-3 w-3" />
              {t('verification.detail.processInfo.comments')}
            </Label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col items-center p-2 bg-white rounded">
                <span className="font-semibold text-blue-700">
                  {
                    comments.filter(c => c.documentId && c.documentId !== 0)
                      .length
                  }
                </span>
                <span className="text-blue-600">
                  {t('verification.detail.processInfo.document')}
                </span>
              </div>
              <div className="flex flex-col items-center p-2 bg-white rounded">
                <span className="font-semibold text-gray-700">
                  {
                    comments.filter(c => !c.documentId || c.documentId === 0)
                      .length
                  }
                </span>
                <span className="text-gray-600">
                  {t('verification.detail.processInfo.general')}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {t('verification.detail.processInfo.startedAt')}
            </span>
            <span className="font-medium">
              {format(new Date(process.startedAt), 'dd/MM/yyyy', {
                locale: vi,
              })}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {t('verification.detail.processInfo.estimatedAt')}
            </span>
            <span className="font-medium">
              {format(new Date(process.estimatedCompletionDate), 'dd/MM/yyyy', {
                locale: vi,
              })}
            </span>
          </div>
          {process.completedAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t('verification.detail.processInfo.completedAt')}
              </span>
              <span className="font-medium">
                {format(new Date(process.completedAt), 'dd/MM/yyyy', {
                  locale: vi,
                })}
              </span>
            </div>
          )}
          {process.reviewer && (
            <>
              <Separator />
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">
                  {t('verification.detail.processInfo.reviewer')}
                </span>
                <p className="font-medium text-sm">
                  {process.reviewer?.firstName} {process.reviewer?.lastName}
                </p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export { ProcessInfoCard }
