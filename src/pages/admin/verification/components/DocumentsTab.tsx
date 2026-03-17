import { useState } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  FileText,
  Calendar,
  Download,
  ShieldCheck,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { downloadDocument } from '@/services/api/imageUploadApi'
import { useTranslation } from 'react-i18next'
import type {
  VerificationProcessDetail,
  DocumentComment,
} from '@/services/api/adminVerifyApi'

interface DocumentsTabProps {
  process: VerificationProcessDetail
  onReviewDocument: (documentId: number) => void
}

const getDocumentStatusBadge = (
  status: 'PENDING' | 'APPROVED' | 'REJECTED',
  t: (key: string) => string
) => {
  switch (status) {
    case 'PENDING':
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
          <Clock className="h-3 w-3 mr-1" />
          {t('verification.documentsTab.status.pending')}
        </Badge>
      )
    case 'APPROVED':
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700">
          <CheckCircle className="h-3 w-3 mr-1" />
          {t('verification.documentsTab.status.approved')}
        </Badge>
      )
    case 'REJECTED':
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700">
          <XCircle className="h-3 w-3 mr-1" />
          {t('verification.documentsTab.status.rejected')}
        </Badge>
      )
  }
}

export const DocumentsTab = ({
  process,
  onReviewDocument,
}: DocumentsTabProps) => {
  const { t } = useTranslation()
  const [expandedComments, setExpandedComments] = useState<Set<number>>(
    new Set()
  )

  const hasDocumentComment = (documentId: number): boolean => {
    return process?.comments?.some(c => c.documentId === documentId) || false
  }

  const getDocumentComment = (documentId: number): DocumentComment[] => {
    return process?.comments?.filter(c => c.documentId === documentId) || []
  }

  const toggleComment = (docId: number) => {
    const newExpanded = new Set(expandedComments)
    if (newExpanded.has(docId)) {
      newExpanded.delete(docId)
    } else {
      newExpanded.add(docId)
    }
    setExpandedComments(newExpanded)
  }

  const handleDownload = async (fileName: string) => {
    const url = await downloadDocument(fileName, 'PRIVATE')
    window.open(url, '_blank')
  }

  if (process.documents.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {t('verification.documentsTab.noDocuments')}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-h-[600px] overflow-y-auto space-y-4 pr-2">
      {process.documents.map(doc => {
        const docComment = getDocumentComment(doc.id)
        const hasComment = hasDocumentComment(doc.id)
        const isExpanded = expandedComments.has(doc.id)
        const isReviewed =
          doc.status === 'APPROVED' || doc.status === 'REJECTED'

        return (
          <Card
            key={doc.id}
            className="overflow-hidden transition-shadow hover:shadow-md"
          >
            <CardContent className="p-0">
              {/* Document Header */}
              <div className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Icon & Info */}
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className="p-3 bg-blue-50 rounded-lg h-fit shrink-0">
                      <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      {/* Title & Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-sm sm:text-base truncate">
                          {doc.fileName}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {getDocumentStatusBadge(doc.status, t)}
                          {hasComment && (
                            <Badge
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                            >
                              <MessageSquare className="h-3 w-3 mr-1" />
                              <span className="hidden sm:inline">
                                {t('verification.documentsTab.hasComment')}
                              </span>
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Meta Info */}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {doc.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(
                            new Date(doc.uploadedAt),
                            'dd/MM/yyyy HH:mm',
                            { locale: vi }
                          )}
                        </span>
                      </div>

                      {/* Verified By */}
                      {doc.verifiedBy && doc.verifiedAt && (
                        <p className="text-xs text-muted-foreground">
                          {t('verification.documentsTab.reviewedBy')}:{' '}
                          {doc.verifiedBy?.firstName} {doc.verifiedBy?.lastName}{' '}
                          -{' '}
                          {format(
                            new Date(doc.verifiedAt),
                            'dd/MM/yyyy HH:mm',
                            { locale: vi }
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex sm:flex-col gap-2 justify-end sm:justify-start">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 sm:flex-none"
                      onClick={() => handleDownload(doc.fileName)}
                    >
                      <Download className="h-4 w-4 sm:mr-2" />
                      <span className="hidden sm:inline">
                        {t('verification.documentsTab.download')}
                      </span>
                    </Button>
                    {!isReviewed && (
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1 sm:flex-none"
                        onClick={() => onReviewDocument(doc.id)}
                      >
                        <ShieldCheck className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">
                          {t('verification.documentsTab.review')}
                        </span>
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Document Comment Section */}
              {hasComment && docComment.length > 0 && (
                <div className="border-t border-gray-200">
                  {/* Comment Toggle Button */}
                  <button
                    onClick={() => toggleComment(doc.id)}
                    className="w-full px-4 sm:px-6 py-3 flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-white rounded-full shadow-sm">
                        <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {t('verification.documentsTab.documentComment')}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-xs bg-white border-blue-200"
                      >
                        {docComment.length}{' '}
                        {docComment.length === 1
                          ? t('verification.documentsTab.comment')
                          : t('verification.documentsTab.comments')}
                      </Badge>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-gray-600" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-600" />
                    )}
                  </button>

                  {/* Collapsible Comment Content */}
                  {isExpanded && (
                    <div className="bg-gradient-to-br from-blue-50/50 to-indigo-50/50 animate-in slide-in-from-top-2 duration-200">
                      <div className="p-4 sm:p-6 space-y-4">
                        {docComment.map(comment => (
                          <div
                            key={comment.commentId}
                            className="flex items-start gap-3"
                          >
                            {/* Avatar Circle */}
                            <div className="relative">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
                                <span className="text-white font-semibold text-sm">
                                  {comment.createdBy
                                    ?.charAt(0)
                                    ?.toUpperCase() || 'A'}
                                </span>
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                            </div>

                            <div className="flex-1 min-w-0">
                              {/* Comment Header */}
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3">
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-semibold text-gray-900">
                                      {comment.createdBy}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className="text-xs bg-white border-blue-200"
                                    >
                                      {t(
                                        `verification.commentTypes.${comment.commentType}` as any
                                      ) || comment.commentType}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <Clock className="h-3 w-3 text-gray-400" />
                                    <span className="text-xs text-gray-500">
                                      {format(
                                        new Date(comment.createdAt),
                                        'dd/MM/yyyy • HH:mm',
                                        { locale: vi }
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Comment Content Card */}
                              <div className="relative">
                                <div className="ml-3 bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                                    {comment.comment}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
