import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { useState } from 'react'
import {
  Video,
  FileText,
  Upload,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useTranslation } from 'react-i18next'
import type { TutorDocument, TutorProfileData } from '@/models/tutorProfile'

interface MediaSectionProps {
  profile: TutorProfileData | null
  uploadVideoURL: string | null
  documents: TutorDocument[]
  submissionStatus: string | undefined
  onVideoUploadClick: () => void
  onDocumentUploadClick: () => void
  onDocumentUpdate: (doc: TutorDocument) => void
}

// Helper function to convert UTC to UTC+7 (Vietnam timezone)
const convertToVietnamTime = (utcDateString: string): Date => {
  const date = new Date(utcDateString)
  // Add 7 hours (7 * 60 * 60 * 1000 milliseconds)
  return new Date(date.getTime() + 7 * 60 * 60 * 1000)
}

const DocumentCard = ({
  doc,
  onDocumentUpdate,
  getDocumentStatusBadge,
  isSubmitted,
}: {
  doc: TutorDocument
  onDocumentUpdate: (doc: TutorDocument) => void
  getDocumentStatusBadge: (
    status: 'PENDING' | 'APPROVED' | 'REJECTED'
  ) => React.JSX.Element
  isSubmitted: boolean
}) => {
  const [showRejectionReason, setShowRejectionReason] = useState(false)
  const { t } = useTranslation()

  return (
    <Card className="border border-gray-200 hover:border-gray-300 bg-white transition-colors">
      <CardContent className="p-0">
        {/* Top colored border based on status */}
        <div
          className={`h-1 ${
            doc.status === 'APPROVED'
              ? 'bg-green-500'
              : doc.status === 'REJECTED'
                ? 'bg-red-500'
                : 'bg-orange-500'
          }`}
        />

        <div className="p-4 ">
          <div className="flex items-start gap-3">
            {/* Simple file icon - no colored background */}
            <div className="flex-shrink-0 mt-0.5">
              <FileText className="h-6 w-6 text-gray-400" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Document type label */}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {doc.type === 'CV' && 'SƠ YẾU LÝ LỊCH'}
                  {doc.type === 'CERTIFICATE' && 'CHỨNG CHỈ'}
                </span>
              </div>

              {/* File name */}
              <h4 className="font-medium text-gray-900 text-sm mb-2 break-words line-clamp-2">
                {doc.fileName}
              </h4>

              {/* Upload date */}
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                <span>
                  {format(
                    convertToVietnamTime(doc.uploadedAt),
                    'dd/MM/yyyy HH:mm',
                    {
                      locale: vi,
                    }
                  )}
                </span>
              </div>
            </div>

            {/* Right side: Status badge and action buttons */}
            <div className="flex items-start gap-2 flex-shrink-0">
              {/* Status badge */}
              <div>{getDocumentStatusBadge(doc.status)}</div>

              {/* Action buttons */}
              <div className="flex gap-1">
                {(doc.status === 'REJECTED' || doc.status === 'PENDING') &&
                  !isSubmitted && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-gray-100 rounded-md"
                      title={t('tutorProfile.documentCard.updateDocument')}
                      onClick={() => onDocumentUpdate(doc)}
                    >
                      <Upload className="h-4 w-4 text-gray-600" />
                    </Button>
                  )}
              </div>
            </div>
          </div>

          {/* Rejection reason toggle button */}
          {doc.status === 'REJECTED' && doc.rejectionReason && (
            <div className="mt-3">
              <button
                onClick={() => setShowRejectionReason(!showRejectionReason)}
                className="flex items-center gap-2 text-xs text-red-600 hover:text-red-700 font-medium transition-colors"
              >
                {showRejectionReason ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    {t('tutorProfile.documentCard.hideRejectionReason')}
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    {t('tutorProfile.documentCard.showRejectionReason')}
                  </>
                )}
              </button>

              {/* Collapsible rejection reason */}
              {showRejectionReason && (
                <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-md">
                  <p className="text-xs text-red-700 leading-relaxed">
                    {doc.rejectionReason}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Approved info - simplified */}
          {doc.status === 'APPROVED' && doc.verifiedBy && (
            <div className="mt-3 text-xs text-gray-600">
              {t('tutorProfile.documentCard.approvedBy')}{' '}
              {doc.verifiedBy.firstName} {doc.verifiedBy.lastName}
              {doc.verifiedAt &&
                ` - ${format(convertToVietnamTime(doc.verifiedAt), 'dd/MM/yyyy HH:mm', { locale: vi })}`}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function MediaSection({
  profile,
  uploadVideoURL,
  documents,
  submissionStatus,
  onVideoUploadClick,
  onDocumentUploadClick,
  onDocumentUpdate,
}: MediaSectionProps) {
  const { t } = useTranslation()
  const isSubmitted = submissionStatus === 'SUBMITTED'

  const getDocumentStatusBadge = (
    status: 'PENDING' | 'APPROVED' | 'REJECTED'
  ) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge
            variant="outline"
            className="bg-orange-50 text-orange-700 border-orange-200 text-xs px-2.5 py-0.5"
          >
            {t('tutorProfile.status.pending')}
          </Badge>
        )
      case 'APPROVED':
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 text-xs px-2.5 py-0.5"
          >
            {t('tutorProfile.status.approved')}
          </Badge>
        )
      case 'REJECTED':
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200 text-xs px-2.5 py-0.5"
          >
            {t('tutorProfile.status.rejected')}
          </Badge>
        )
    }
  }

  return (
    <>
      <Separator />

      {/* Video Introduction */}
      <div className="p-4 sm:p-6 md:p-8 bg-gray-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-200 rounded-lg">
              <Video className="h-5 w-5 text-gray-600" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {t('tutorProfile.videoIntro')}
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onVideoUploadClick}
            disabled={isSubmitted}
            className="w-full sm:w-auto"
          >
            <Upload className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">
              {profile?.videoLink
                ? t('tutorProfile.changeVideo')
                : t('tutorProfile.uploadVideo')}
            </span>
            <span className="sm:hidden">
              {profile?.videoLink ? t('common.edit') : t('tutorProfile.upload')}
            </span>
          </Button>
        </div>

        {uploadVideoURL || profile?.videoLink ? (
          <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-sm">
            <video
              src={uploadVideoURL || profile?.videoLink}
              controls
              className="w-full h-full"
            >
              {t('tutorProfile.NoVideoSupport')}
            </video>
          </div>
        ) : (
          <Card className="border-2 border-dashed border-gray-300 bg-white">
            <CardContent className="aspect-video flex flex-col items-center justify-center p-4 sm:p-8">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <Video className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4 text-center text-sm sm:text-base">
                {t('tutorProfile.noVideo')}
              </p>
              <Button
                variant="outline"
                onClick={onVideoUploadClick}
                disabled={isSubmitted}
                size="sm"
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('tutorProfile.uploadVideo')}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* Documents / Certificates */}
      <div className="p-4 sm:p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-200 rounded-lg">
              <FileText className="h-5 w-5 text-gray-600" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {t('tutorProfile.documents')}
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onDocumentUploadClick}
            disabled={isSubmitted}
            className="w-full sm:w-auto"
          >
            <Upload className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">
              {t('tutorProfile.uploadDocument')}
            </span>
            <span className="sm:hidden">{t('tutorProfile.upload')}</span>
          </Button>
        </div>

        {documents.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
            <CardContent className="text-center py-8 sm:py-12 px-4">
              <div className="p-4 bg-gray-100 rounded-full inline-block mb-4">
                <FileText className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4 text-sm sm:text-base">
                {t('tutorProfile.noDocuments')}
              </p>
              <Button
                variant="outline"
                onClick={onDocumentUploadClick}
                disabled={isSubmitted}
                size="sm"
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('tutorProfile.uploadFirstDocument')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {documents.map(doc => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onDocumentUpdate={onDocumentUpdate}
                getDocumentStatusBadge={getDocumentStatusBadge}
                isSubmitted={isSubmitted}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
