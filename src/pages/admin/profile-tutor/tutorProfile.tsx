import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Loader2, User, AlertCircle, GraduationCap } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { RootState } from '@/redux/store'
import {
  getTutorProfile,
  createTutorProfile,
  updateTutorProfile,
  uploadTutorVideo,
  getSubmittedDocuments,
  submitTutorDocument,
  updateTutorDocument,
  submitTutorProfileForReview,
  resubmitTutorProfile,
} from '@/services/api/tutorProfileApi'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import { fetchSubjectList } from '@/services/api/subjectApi'
import { fetchTagList } from '@/services/api/tagApi'
import type { Subject } from '@/models/subject'
import type {
  TutorDocument,
  TutorProfileComment,
  TutorProfileData,
} from '@/models/tutorProfile'

// Import new components
import ProfileHeader from './components/ProfileHeader'
import ProfessionalSection from './components/ProfessionalSection'
import MediaSection from './components/MediaSection'
import ProfileDialogs from './components/ProfileDialogs'
import CommentsSection from './components/CommentsSection'

export default function TutorProfile() {
  // Get current user from Redux
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [profile, setProfile] = useState<TutorProfileData | null>(null)
  const [documents, setDocuments] = useState<TutorDocument[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [hasProfile, setHasProfile] = useState(true)
  const [comments, setComments] = useState<TutorProfileComment[]>([])
  // Form states
  const [experienceNumber, setExperienceNumber] = useState<number>(0)
  const [experienceUnit, setExperienceUnit] = useState<'months' | 'years'>(
    'years'
  )

  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>([])
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<number[]>([])
  const [availableTags, setAvailableTags] = useState<
    { id: number; name: string }[]
  >([])
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([])
  const [hourlyRate, setHourlyRate] = useState<number>(0)
  const [currencyCode, setCurrencyCode] = useState('VND')
  const [bio, setBio] = useState('')
  const [desc, setDesc] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState<'CV' | 'CERTIFICATE'>('CV')

  // Dialog states
  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false)
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false)
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)

  // Add progress tracking states
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadVideoURL, setUploadURL] = useState<string | null>(null)
  const { toast } = useToast()

  // Add states for document update
  const [isUpdateDocumentDialogOpen, setIsUpdateDocumentDialogOpen] =
    useState(false)
  const [updateDocumentFile, setUpdateDocumentFile] = useState<File | null>(
    null
  )
  const [updateDocumentType, setUpdateDocumentType] = useState<
    'CV' | 'CERTIFICATE'
  >('CV')
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(
    null
  )
  const { t, i18n } = useTranslation()

  useEffect(() => {
    let isMounted = true

    const loadTags = async () => {
      try {
        const response = await fetchTagList(0, 100, 'nameEn', 'asc')
        if (isMounted && response?.content) {
          const tags = response.content.map(tag => ({
            id: tag.id,
            name: i18n.language === 'vi' ? tag.nameVi : tag.nameEn,
          }))
          setAvailableTags(tags)
        }
      } catch (error) {
        console.error('Error loading tags:', error)
      }
    }

    const loadSubjects = async () => {
      try {
        const response = await fetchSubjectList(0, 1000) // Get first 100 subjects
        if (isMounted && response?.content) {
          setAvailableSubjects(response.content)
        }
      } catch (error) {
        console.error('Error loading subjects:', error)
      }
    }
    const loadProfile = async () => {
      try {
        const response = await getTutorProfile()

        if (isMounted && response) {
          setHasProfile(response.hasProfile)

          if (
            response.hasProfile &&
            response.tutorProfileData &&
            response.comment
          ) {
            setProfile(response.tutorProfileData)
            setUploadURL(response.tutorProfileData.videoLink || null)
            setComments(response.comment)
            // Parse experience (e.g., "5 years" or "6 months")
            const expStr = response.tutorProfileData.experience || ''
            const expMatch = expStr.match(/(\d+)\s*(month|year)s?/i)
            if (expMatch) {
              setExperienceNumber(parseInt(expMatch[1]))
              setExperienceUnit(
                expMatch[2].toLowerCase().includes('month') ? 'months' : 'years'
              )
            }

            const profileSubjects = response.tutorProfileData.subjects || []
            setSelectedSubjectIds(profileSubjects.map(s => s.subjectId))

            // Set selected tag IDs from profile
            const profileTags = response.tutorProfileData.tags || []
            setSelectedTagIds(profileTags.map(t => t.id))

            setHourlyRate(response.tutorProfileData.hourlyRate || 0)
            setCurrencyCode(response.tutorProfileData.currencyCode || 'USD')
            setBio(
              i18n.language === 'vi'
                ? response.tutorProfileData.bioVi
                : response.tutorProfileData.bioEn || ''
            )
            setDesc(
              i18n.language === 'vi'
                ? response.tutorProfileData.descVi
                : response.tutorProfileData.descEn || ''
            )
          } else {
            // Chưa có profile, bật chế độ edit
            setIsEditing(true)
          }
        }
      } catch (error) {
        if (isMounted) {
          toast({
            title: 'Lỗi',
            description: 'Không thể tải thông tin profile',
            variant: 'destructive',
          })
        }
      }
    }

    const loadDocuments = async () => {
      try {
        const docsData = await getSubmittedDocuments()

        if (isMounted) {
          setDocuments(docsData)
        }
      } catch (error) {
        if (isMounted) {
          toast({
            title: t('common.error'),
            description: t('tutorProfile.toast.errorLoading'),
            variant: 'destructive',
          })
        }
      }
    }

    const loadData = async () => {
      setLoading(true)
      // Load all data independently
      await Promise.allSettled([
        loadProfile(),
        loadDocuments(),
        loadSubjects(),
        loadTags(),
      ])

      if (isMounted) {
        setLoading(false)
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [toast, t])

  const handleAddSubject = (subjectId: number) => {
    if (!selectedSubjectIds.includes(subjectId)) {
      setSelectedSubjectIds([...selectedSubjectIds, subjectId])
    }
  }

  const handleRemoveSubject = (subjectId: number) => {
    setSelectedSubjectIds(selectedSubjectIds.filter(id => id !== subjectId))
  }

  const handleAddTag = (tagId: number) => {
    if (!selectedTagIds.includes(tagId)) {
      setSelectedTagIds([...selectedTagIds, tagId])
    }
  }

  const handleRemoveTag = (tagId: number) => {
    setSelectedTagIds(selectedTagIds.filter(id => id !== tagId))
  }

  const handleSaveProfile = async () => {
    if (
      !bio.trim() ||
      !desc.trim() ||
      selectedSubjectIds.length === 0 ||
      hourlyRate <= 0
    ) {
      toast({
        title: t('tutorProfile.toast.missingInfo'),
        description: t('tutorProfile.toast.fillRequired'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      // Format experience string
      const experienceStr =
        experienceNumber > 0
          ? `${experienceNumber} ${experienceNumber > 1 ? experienceUnit : experienceUnit.slice(0, -1)}`
          : ''

      const data = {
        experience: experienceStr,
        subjects: selectedSubjectIds,
        tags: selectedTagIds,
        hourlyRate,
        currencyCode,
        bio: bio.trim(),
        desc: desc.trim(),
      }

      const result = profile
        ? await updateTutorProfile(data)
        : await createTutorProfile(data)

      if (result) {
        setProfile(result)
        setHasProfile(true)
        setIsEditing(false)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.profileSaved'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message || t('tutorProfile.toast.errorSaving'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleUploadVideo = async () => {
    if (!videoFile) {
      toast({
        title: t('tutorProfile.toast.selectFile'),
        description: t('tutorProfile.toast.fillRequired'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      const result = await uploadTutorVideo(videoFile, progress => {
        setUploadProgress(progress)
      })

      if (result) {
        setUploadURL(result)
        setVideoFile(null)
        setIsVideoDialogOpen(false)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.videoUploaded'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message ||
          t('tutorProfile.toast.errorUploading'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  const handleUploadDocument = async () => {
    if (!documentFile) {
      toast({
        title: t('tutorProfile.toast.selectFile'),
        description: t('tutorProfile.toast.fillRequired'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      const result = await submitTutorDocument(
        documentFile,
        documentType,
        progress => {
          setUploadProgress(progress)
        }
      )

      if (result) {
        setDocumentFile(null)
        setIsDocumentDialogOpen(false)
        const docs = await getSubmittedDocuments()
        setDocuments(docs)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.documentUploaded'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message ||
          t('tutorProfile.toast.errorUploading'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  const handleUpdateDocument = async () => {
    if (!updateDocumentFile || !selectedDocumentId) {
      toast({
        title: t('tutorProfile.toast.selectFile'),
        description: t('tutorProfile.toast.fillRequired'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      const result = await updateTutorDocument(
        selectedDocumentId,
        updateDocumentFile,
        updateDocumentType,
        progress => {
          setUploadProgress(progress)
        }
      )

      if (result) {
        setUpdateDocumentFile(null)
        setSelectedDocumentId(null)
        setIsUpdateDocumentDialogOpen(false)
        const docs = await getSubmittedDocuments()
        setDocuments(docs)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.documentUpdated'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message ||
          t('tutorProfile.toast.errorUploading'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  const handleSubmitForReview = async () => {
    // Check if there are any documents
    if (documents.length === 0) {
      toast({
        title: t('tutorProfile.toast.missingInfo'),
        description: 'Vui lòng tải lên ít nhất một tài liệu trước khi gửi.',
        variant: 'destructive',
      })
      return
    }

    // Check if there are any rejected documents
    const hasRejectedDocuments = documents.some(
      doc => doc.status === 'REJECTED'
    )
    if (hasRejectedDocuments) {
      toast({
        title: t('tutorProfile.toast.missingInfo'),
        description:
          'Vui lòng cập nhật hoặc xóa các tài liệu bị từ chối trước khi gửi.',
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      const success = await submitTutorProfileForReview()
      if (success) {
        setIsSubmitDialogOpen(false)
        const data = await getTutorProfile()
        if (data) setProfile(data.tutorProfileData)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.profileSubmitted'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message ||
          t('tutorProfile.toast.errorSubmitting'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleResubmit = async () => {
    // Check if there are any documents
    if (documents.length === 0) {
      toast({
        title: t('tutorProfile.toast.missingInfo'),
        description: 'Vui lòng tải lên ít nhất một tài liệu trước khi gửi lại.',
        variant: 'destructive',
      })
      return
    }

    // Check if there are any rejected documents
    const hasRejectedDocuments = documents.some(
      doc => doc.status === 'REJECTED'
    )
    if (hasRejectedDocuments) {
      toast({
        title: t('tutorProfile.toast.missingInfo'),
        description:
          'Vui lòng cập nhật hoặc xóa các tài liệu bị từ chối trước khi gửi lại.',
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      const success = await resubmitTutorProfile()
      if (success) {
        const data = await getTutorProfile()
        if (data) setProfile(data.tutorProfileData)
        toast({
          title: t('common.success'),
          description: t('tutorProfile.toast.profileSubmitted'),
        })
      }
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description:
          error?.response.data.message ||
          t('tutorProfile.toast.errorSubmitting'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openUpdateDocumentDialog = (doc: TutorDocument) => {
    setSelectedDocumentId(doc.id)
    setUpdateDocumentType(doc.type)
    setUpdateDocumentFile(null)
    setIsUpdateDocumentDialogOpen(true)
  }

  // Thêm function kiểm tra thông tin user
  const isUserInfoComplete = (): boolean => {
    if (!currentUser) return false

    const requiredFields = [
      currentUser.firstName,
      currentUser.lastName,
      currentUser.email,
      currentUser.phoneNumber,
      currentUser.address,
    ]

    return requiredFields.every(field => field && field.trim() !== '')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Kiểm tra thông tin user nếu chưa có profile
  if (!hasProfile && !isUserInfoComplete()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-orange-100 rounded-full">
                  <AlertCircle className="h-12 w-12 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-orange-900 mb-2">
                    {t('tutorProfile.completePersonalInfo')}
                  </h3>
                  <p className="text-orange-700 mb-4">
                    {t('tutorProfile.completePersonalInfoDesc')}
                  </p>
                  <Button
                    onClick={() => navigate('/profile')}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <User className="h-4 w-4 mr-2" />
                    {t('tutorProfile.goToProfile')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Hiển thị thông báo nếu chưa có profile nhưng thông tin user đã đầy đủ
  if (!hasProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-4 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t('tutorProfile.createProfile')}
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              {t('tutorProfile.createProfileSubtitle')}
            </p>
          </div>

          {/* Welcome Card */}
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <GraduationCap className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-1">
                    {t('tutorProfile.welcome.title')}
                  </h3>
                  <p className="text-sm text-blue-700">
                    {t('tutorProfile.welcome.description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Section for creating new profile */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <ProfessionalSection
              isEditing={true}
              profile={profile}
              bio={bio}
              desc={desc}
              experienceNumber={experienceNumber}
              experienceUnit={experienceUnit}
              hourlyRate={hourlyRate}
              currencyCode={currencyCode}
              selectedSubjectIds={selectedSubjectIds}
              selectedTagIds={selectedTagIds}
              availableSubjects={availableSubjects}
              availableTags={availableTags}
              setBio={setBio}
              setDesc={setDesc}
              setExperienceNumber={setExperienceNumber}
              setExperienceUnit={setExperienceUnit}
              setHourlyRate={setHourlyRate}
              handleAddSubject={handleAddSubject}
              handleRemoveSubject={handleRemoveSubject}
              handleAddTag={handleAddTag}
              handleRemoveTag={handleRemoveTag}
            />

            {/* Save Button */}
            <div className="flex justify-end p-8 pt-0">
              <Button
                onClick={handleSaveProfile}
                disabled={submitting}
                size="lg"
                className="px-8"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t('tutorProfile.creatingProfile')}
                  </>
                ) : (
                  <>{t('tutorProfile.createProfile')}</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Two-column Layout: Left (ProfileHeader + Professional Info) | Right (Comments) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: ProfileHeader + Professional Information (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* ProfileHeader */}
            <ProfileHeader
              currentUser={currentUser}
              profile={profile}
              documents={documents}
              isEditing={isEditing}
              submitting={submitting}
              onEditToggle={() => setIsEditing(!isEditing)}
              onSave={handleSaveProfile}
              onSubmitForReview={() => setIsSubmitDialogOpen(true)}
              onResubmit={handleResubmit}
              onNavigateToProfile={() => navigate('/profile')}
            />

            {/* Professional Information + Media */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <ProfessionalSection
                isEditing={isEditing}
                profile={profile}
                bio={bio}
                desc={desc}
                experienceNumber={experienceNumber}
                experienceUnit={experienceUnit}
                hourlyRate={hourlyRate}
                currencyCode={currencyCode}
                selectedSubjectIds={selectedSubjectIds}
                selectedTagIds={selectedTagIds}
                availableSubjects={availableSubjects}
                availableTags={availableTags}
                setBio={setBio}
                setDesc={setDesc}
                setExperienceNumber={setExperienceNumber}
                setExperienceUnit={setExperienceUnit}
                setHourlyRate={setHourlyRate}
                handleAddSubject={handleAddSubject}
                handleRemoveSubject={handleRemoveSubject}
                handleAddTag={handleAddTag}
                handleRemoveTag={handleRemoveTag}
              />

              <MediaSection
                profile={profile}
                uploadVideoURL={uploadVideoURL}
                documents={documents}
                submissionStatus={profile?.submissionStatus}
                onVideoUploadClick={() => setIsVideoDialogOpen(true)}
                onDocumentUploadClick={() => setIsDocumentDialogOpen(true)}
                onDocumentUpdate={openUpdateDocumentDialog}
              />
            </div>
          </div>

          {/* Right Column: Comments Section (1/3 width, sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <CommentsSection comments={comments} />
            </div>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <ProfileDialogs
        isVideoDialogOpen={isVideoDialogOpen}
        setIsVideoDialogOpen={setIsVideoDialogOpen}
        videoFile={videoFile}
        setVideoFile={setVideoFile}
        onUploadVideo={handleUploadVideo}
        isDocumentDialogOpen={isDocumentDialogOpen}
        setIsDocumentDialogOpen={setIsDocumentDialogOpen}
        documentFile={documentFile}
        documentType={documentType}
        setDocumentFile={setDocumentFile}
        setDocumentType={setDocumentType}
        onUploadDocument={handleUploadDocument}
        isUpdateDocumentDialogOpen={isUpdateDocumentDialogOpen}
        setIsUpdateDocumentDialogOpen={setIsUpdateDocumentDialogOpen}
        updateDocumentFile={updateDocumentFile}
        updateDocumentType={updateDocumentType}
        setUpdateDocumentFile={setUpdateDocumentFile}
        setUpdateDocumentType={setUpdateDocumentType}
        onUpdateDocument={handleUpdateDocument}
        isSubmitDialogOpen={isSubmitDialogOpen}
        setIsSubmitDialogOpen={setIsSubmitDialogOpen}
        onSubmitForReview={handleSubmitForReview}
        submitting={submitting}
        uploadProgress={uploadProgress}
      />
    </div>
  )
}
