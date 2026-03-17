import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { MessageSquare, User, Eye } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from 'react-i18next'
import type { profileComments } from '@/services/api/adminVerifyApi'

interface CommentsTabProps {
  comments: profileComments[]
}

export const CommentsTab = ({ comments }: CommentsTabProps) => {
  const { t } = useTranslation()
  const generalComments = comments.filter(
    c => !c.documentId || c.documentId === 0
  )

  if (generalComments.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {t('verification.commentsTab.noComments')}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-h-[600px] overflow-y-auto space-y-3 pr-2">
      {generalComments.map(comment => {
        // Add 7 hours to UTC time for Vietnam timezone (UTC+7)
        const vietnamTime = new Date(comment.createdAt)
        vietnamTime.setHours(vietnamTime.getHours() + 7)

        return (
          <Card key={comment.commentId} className="border shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-full flex-shrink-0">
                  <User className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-sm">{comment.createdBy}</p>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {format(vietnamTime, 'dd/MM/yyyy HH:mm', {
                        locale: vi,
                      })}
                    </span>
                  </div>

                  <div className="bg-gray-50 rounded p-3 border">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                      {comment.comment}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-600">
                      {t('verification.commentsTab.tag')}:
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {t(
                        `verification.commentTypes.${comment.commentType}` as any
                      ) || comment.commentType}
                    </Badge>
                    {comment.isVisibleToTutor && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-green-50 text-green-700"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        {t('verification.commentsTab.visibleToTutor')}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
