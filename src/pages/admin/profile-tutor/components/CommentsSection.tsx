import { MessageSquare, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { TutorProfileComment } from '@/models/tutorProfile'
import { useTranslation } from 'react-i18next'

interface CommentsSectionProps {
  comments?: TutorProfileComment[]
}

export default function CommentsSection({ comments }: CommentsSectionProps) {
  const { t } = useTranslation()

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          {t('tutorProfile.comments.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {comments && comments.length > 0 ? (
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {comments
              .filter(c => !c.isDeleted && c.isVisibleToTutor)
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
              )
              .map(comment => {
                // Add 7 hours to createdAt
                const dateWithOffset = new Date(comment.createdAt)
                dateWithOffset.setHours(dateWithOffset.getHours())

                // Check if card should be highlighted
                const isHighlighted =
                  comment.commentType === 'REJECTION_REASON' ||
                  comment.commentType === 'REVISION_REASON'

                return (
                  <div
                    key={comment.commentId}
                    className={`p-4 rounded-lg border transition-colors ${isHighlighted
                        ? comment.commentType === 'REJECTION_REASON'
                          ? 'border-red-300 bg-red-50 shadow-md ring-2 ring-red-200'
                          : 'border-yellow-300 bg-yellow-50 shadow-md ring-2 ring-yellow-200'
                        : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                      }`}
                  >
                    <div className="flex items-end justify-between mb-2">
                      <div className="flex items-end gap-2">
                        <span
                          className={`inline-flex items-end px-2 py-1 rounded-full text-xs font-medium ${comment.commentType === 'APPROVAL_NOTE'
                              ? 'bg-green-100 text-green-800'
                              : comment.commentType === 'REJECTION_REASON'
                                ? 'bg-red-100 text-red-800'
                                : comment.commentType === 'REVISION_REASON'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : comment.commentType === 'DOCUMENT_ISSUE'
                                    ? 'bg-orange-100 text-orange-800'
                                    : comment.commentType === 'PROFILE_ISSUE'
                                      ? 'bg-purple-100 text-purple-800'
                                      : 'bg-blue-100 text-blue-800'
                            }`}
                        >
                          {t(
                            `tutorProfile.comments.types.${comment.commentType}`
                          )}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap mb-3">
                      {t('tutorProfile.comments.content')} : {comment.comment}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>
                        {dateWithOffset.toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {comment.createdBy}
                    </div>
                  </div>
                )
              })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">{t('tutorProfile.comments.noComments')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
