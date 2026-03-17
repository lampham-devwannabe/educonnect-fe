import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  User,
  XCircle,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  Send,
  Edit,
  Mail,
  Phone,
  MapPin,
  Calendar,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useTranslation } from 'react-i18next'
import type { TutorProfileData } from '@/models/tutorProfile'
import type { User as UserType } from '@/models/user'

interface ProfileHeaderProps {
  currentUser: UserType | null
  profile: TutorProfileData | null
  isEditing: boolean
  submitting: boolean
  documents: any[] // Add documents prop
  onEditToggle: () => void
  onSave: () => void
  onSubmitForReview: () => void
  onResubmit: () => void
  onNavigateToProfile: () => void
}

// Helper function to convert UTC to UTC+7 (Vietnam timezone)
const convertToVietnamTime = (utcDateString: string): Date => {
  const date = new Date(utcDateString)
  // Add 7 hours (7 * 60 * 60 * 1000 milliseconds)
  return new Date(date.getTime() + 7 * 60 * 60 * 1000)
}

export default function ProfileHeader({
  currentUser,
  profile,
  isEditing,
  submitting,
  documents,
  onEditToggle,
  onSave,
  onSubmitForReview,
  onResubmit,
  onNavigateToProfile,
}: ProfileHeaderProps) {
  const { t } = useTranslation()

  // Check if there are any rejected documents
  const rejectedDocuments =
    documents?.filter(doc => doc.status === 'REJECTED') || []
  const hasRejectedDocuments = rejectedDocuments.length > 0

  // Check if edit button should be shown
  const canEdit = profile?.submissionStatus !== 'SUBMITTED'

  // Check if user can resubmit (only if 2 months have passed since rejection)
  const canResubmit = (() => {
    if (profile?.submissionStatus !== 'REJECTED' || !profile.reviewedAt) {
      return true
    }
    const rejectedDate = new Date(profile.reviewedAt)
    const now = new Date()
    const twoMonthsAgo = new Date(now)
    twoMonthsAgo.setMonth(now.getMonth() - 2)
    return rejectedDate <= twoMonthsAgo
  })()

  return (
    <>
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {t('tutorProfile.title')}
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            {t('tutorProfile.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {!isEditing ? (
            <>
              {canEdit && (
                <Button variant="outline" onClick={onEditToggle} size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  {t('tutorProfile.editProfile')}
                </Button>
              )}
              {profile?.submissionStatus === 'DRAFT' && (
                <Button onClick={onSubmitForReview} size="sm">
                  <Send className="h-4 w-4 mr-2" />
                  {t('tutorProfile.submitForReview')}
                </Button>
              )}
              {profile?.submissionStatus === 'REJECTED' && (
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={onResubmit}
                    disabled={submitting || !canResubmit}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {t('tutorProfile.submitting')}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        {t('tutorProfile.resubmit')}
                      </>
                    )}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onEditToggle} size="sm">
                {t('tutorProfile.cancel')}
              </Button>
              <Button onClick={onSave} disabled={submitting} size="sm">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t('tutorProfile.saving')}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {t('tutorProfile.saveProfile')}
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Rejected Documents Alert */}
      {hasRejectedDocuments && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-800 mb-2">
                  {t('tutorProfile.alerts.rejectedDocumentsTitle')}
                </h3>
                <p className="text-sm text-red-700 mb-3">
                  {t('tutorProfile.alerts.rejectedDocumentsDesc', {
                    count: rejectedDocuments.length,
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rejection Alert */}
      {profile?.submissionStatus === 'REJECTED' && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-800 mb-1">
                  {t('tutorProfile.alerts.rejected')}
                </h3>
                <p className="text-sm text-red-700 mb-2">
                  {profile.rejectionReason}
                </p>
                {!canResubmit && profile.reviewedAt && (
                  <div className="mb-2">
                    <p className="text-sm text-red-600 font-medium mb-1">
                      {t('tutorProfile.cannotResubmitWithinMonth')}
                    </p>
                    <p className="text-xs text-red-600">
                      {t('tutorProfile.canResubmitAfter')}{' '}
                      {format(
                        new Date(
                          convertToVietnamTime(profile.reviewedAt).getTime() +
                          60 * 24 * 60 * 60 * 1000
                        ),
                        'dd/MM/yyyy',
                        { locale: vi }
                      )}
                    </p>
                  </div>
                )}
                {profile.reviewedBy && (
                  <p className="text-xs text-red-600">
                    {t('tutorProfile.alerts.approvedBy')}:{' '}
                    {profile.reviewedBy.firstName} {profile.reviewedBy.lastName}
                    {profile.reviewedAt &&
                      ` - ${format(convertToVietnamTime(profile.reviewedAt), 'dd/MM/yyyy', { locale: vi })}`}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approved Alert */}
      {profile?.submissionStatus === 'APPROVED' && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-green-800 mb-1">
                  {t('tutorProfile.alerts.approved')}
                </h3>
                {profile.reviewedBy && (
                  <p className="text-sm text-green-700">
                    {t('tutorProfile.alerts.approvedBy')}:{' '}
                    {profile.reviewedBy.firstName} {profile.reviewedBy.lastName}
                    {profile.reviewedAt &&
                      ` - ${format(convertToVietnamTime(profile.reviewedAt), 'dd/MM/yyyy', { locale: vi })}`}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Alert */}
      {profile?.submissionStatus === 'SUBMITTED' && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-800 mb-1">
                  {t('tutorProfile.alerts.pending')}
                </h3>
                <p className="text-sm text-yellow-700">
                  {t('tutorProfile.alerts.pendingDesc')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Revision Required Alert */}
      {profile?.submissionStatus === 'REVISION_REQUIRED' && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-orange-800 mb-1">
                  {t('tutorProfile.alerts.revisionRequired')}
                </h3>
                <p className="text-sm text-orange-700 mb-3">
                  {t('tutorProfile.alerts.revisionRequiredDesc')}
                </p>
                {profile.reviewedBy && (
                  <p className="text-xs text-orange-600 mb-3">
                    {t('tutorProfile.alerts.approvedBy')}:{' '}
                    {profile.reviewedBy.firstName} {profile.reviewedBy.lastName}
                    {profile.reviewedAt &&
                      ` - ${format(convertToVietnamTime(profile.reviewedAt), 'dd/MM/yyyy', { locale: vi })}`}
                  </p>
                )}
                <Button
                  onClick={onResubmit}
                  disabled={submitting}
                  size="sm"
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('tutorProfile.submitting')}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      {t('tutorProfile.resubmit')}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Information */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-8">
            {/* Avatar & Edit Button */}
            <div className="shrink-0 flex flex-col items-center gap-4">
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-4 border-white/30 overflow-hidden shadow-lg">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.firstName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="h-16 w-16 text-white/80" />
                )}
              </div>

              {/* Edit Button */}
              <Button
                variant="outline"
                className="bg-white text-blue-600 hover:bg-blue-50 border-2 border-white/50 font-semibold shadow-md transition-all"
                size="default"
                onClick={onNavigateToProfile}
              >
                <Edit className="h-4 w-4 mr-2" />
                <span>{t('tutorProfile.editPersonalInfo')}</span>
              </Button>
            </div>

            {/* Info Section */}
            <div className="flex-1 w-full text-center lg:text-left">
              {/* Name */}
              <h1 className="text-3xl md:text-4xl font-bold mb-5">
                {currentUser?.firstName} {currentUser?.lastName}
              </h1>

              {/* Contact Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto lg:mx-0">
                {/* Email */}
                <div
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2.5 hover:bg-white/20 transition-colors min-w-0"
                  title={currentUser?.email || t('common.notUpdated')}
                >
                  <Mail className="h-5 w-5 shrink-0" />
                  <span className="text-sm md:text-base font-medium truncate">
                    {currentUser?.email || t('common.notUpdated')}
                  </span>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2.5 hover:bg-white/20 transition-colors">
                  <Phone className="h-5 w-5 shrink-0" />
                  <span className="text-sm md:text-base font-medium">
                    {currentUser?.phoneNumber || t('common.notUpdated')}
                  </span>
                </div>

                {/* Address */}
                <div
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2.5 hover:bg-white/20 transition-colors min-w-0"
                  title={currentUser?.address || t('common.notUpdated')}
                >
                  <MapPin className="h-5 w-5 shrink-0" />
                  <span className="text-sm md:text-base font-medium truncate">
                    {currentUser?.address || t('common.notUpdated')}
                  </span>
                </div>

                {/* Date of Birth */}
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2.5 hover:bg-white/20 transition-colors">
                  <Calendar className="h-5 w-5 shrink-0" />
                  <span className="text-sm md:text-base font-medium">
                    {currentUser?.dob
                      ? format(new Date(currentUser.dob), 'dd/MM/yyyy', {
                        locale: vi,
                      })
                      : t('common.notUpdated')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />
      </div>
    </>
  )
}
