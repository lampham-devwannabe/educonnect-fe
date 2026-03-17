import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Loader2,
  AlertCircle,
  User,
  FileText,
  MessageSquare,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/hooks/useToast'

import {
  getVerificationProcessDetail,
  reviewDocuments,
  approveProfile,
  rejectProfile,
  commentProfile,
  getProfileCommnet,
  requestRevision,
  type VerificationProcessDetail,
  type profileComments,
} from '@/services/api/adminVerifyApi'

// Import components
import { ProfileTab } from './components/ProfileTab'
import { DocumentsTab } from './components/DocumentsTab'
import { CommentsTab } from './components/CommentsTab'
import { PageHeader } from './components/PageHeader'
import { DocumentReviewAlert } from './components/DocumentReviewAlert'
import { ProcessInfoCard } from './components/ProcessInfoCard'
import { ActionsCard } from './components/ActionsCard'
import { DocumentReviewDialog } from './components/DocumentReviewDialog'
import { ApproveProfileDialog } from './components/ApproveProfileDialog'
import { RejectProfileDialog } from './components/RejectProfileDialog'
import { AddCommentDialog } from './components/AddCommentDialog'
import { RequestRevisionDialog } from './components/RequestRevisionDialog'
import { useTranslation } from 'react-i18next'

export default function TutorVerification() {
  const { processId } = useParams<{ processId: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [process, setProcess] = useState<VerificationProcessDetail | null>(null)
  const [comments, setComments] = useState<profileComments[]>([])

  // Document review states
  const [selectedDocumentForReview, setSelectedDocumentForReview] = useState<
    number | null
  >(null)
  const [isDocumentReviewOpen, setIsDocumentReviewOpen] = useState(false)

  // Profile review states
  const [isProfileApproveOpen, setIsProfileApproveOpen] = useState(false)
  const [isProfileRejectOpen, setIsProfileRejectOpen] = useState(false)

  // Comment states
  const [isCommentDialogOpen, setIsCommentDialogOpen] = useState(false)

  // Revision request states
  const [isRevisionDialogOpen, setIsRevisionDialogOpen] = useState(false)

  useEffect(() => {
    loadData()
  }, [processId])

  const loadData = async () => {
    if (!processId) return

    try {
      setLoading(true)
      const [processData, commentsData] = await Promise.all([
        getVerificationProcessDetail(Number(processId)),
        getProfileCommnet(Number(processId)),
      ])

      if (processData) {
        setProcess(processData)
      }

      if (Array.isArray(commentsData)) {
        setComments(commentsData)
      }
    } catch (error) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.loadError'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReviewDocuments = async (
    status: 'APPROVED' | 'REJECTED',
    reason: string
  ) => {
    if (!selectedDocumentForReview) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.documentNotFound'),
        variant: 'destructive',
      })
      return
    }

    if (status === 'REJECTED' && !reason.trim()) {
      toast({
        title: t('verification.detail.toast.missingInfo'),
        description: t('verification.detail.toast.enterRejectionReason'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      const result = await reviewDocuments(
        selectedDocumentForReview,
        status,
        reason.trim()
      )

      if (result === true) {
        toast({
          title: t('verification.detail.toast.success'),
          description: t('verification.detail.toast.documentReviewed'),
        })
        setIsDocumentReviewOpen(false)
        setSelectedDocumentForReview(null)
        await loadData()
      } else {
        toast({
          title: t('verification.detail.toast.error'),
          description: String(result),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.documentReviewError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openDocumentReviewDialog = (documentId: number) => {
    setSelectedDocumentForReview(documentId)
    setIsDocumentReviewOpen(true)
  }

  const handleApproveProfile = async (approveComments: string) => {
    try {
      setSubmitting(true)
      const result = await approveProfile(
        Number(processId),
        approveComments.trim()
      )

      if (result === true) {
        toast({
          title: t('verification.detail.toast.success'),
          description: t('verification.detail.toast.profileApproved'),
        })
        setIsProfileApproveOpen(false)
        await loadData()
      } else {
        toast({
          title: t('verification.detail.toast.error'),
          description: String(result),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.profileApproveError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleRejectProfile = async (rejectReason: string) => {
    try {
      setSubmitting(true)
      const result = await rejectProfile(Number(processId), rejectReason.trim())

      if (result === true) {
        toast({
          title: t('verification.detail.toast.success'),
          description: t('verification.detail.toast.profileRejected'),
        })
        setIsProfileRejectOpen(false)
        await loadData()
      } else {
        toast({
          title: t('verification.detail.toast.error'),
          description: String(result),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.profileRejectError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddComment = async (
    commentText: string,
    commentType: string,
    isVisibleToTutor: boolean,
    documentId?: number
  ) => {
    if (!commentText.trim()) {
      toast({
        title: t('verification.detail.toast.missingInfo'),
        description: t('verification.detail.toast.enterComment'),
        variant: 'destructive',
      })
      return
    }

    // Validate document selection for DOCUMENT_ISSUE type
    if (commentType === 'DOCUMENT_ISSUE' && !documentId) {
      toast({
        title: t('verification.detail.toast.missingInfo'),
        description: t('verification.detail.toast.selectDocument'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      const result = await commentProfile(
        Number(processId),
        commentText.trim(),
        commentType,
        isVisibleToTutor,
        documentId || null
      )

      if (result === true) {
        toast({
          title: t('verification.detail.toast.success'),
          description: t('verification.detail.toast.commentAdded'),
        })
        setIsCommentDialogOpen(false)
        await loadData()
      } else {
        toast({
          title: t('verification.detail.toast.error'),
          description: String(result),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.commentAddError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleRequestRevision = async (revisionNotes: string) => {
    try {
      setSubmitting(true)

      const result = await requestRevision(
        Number(processId),
        revisionNotes.trim()
      )

      if (result === true) {
        toast({
          title: t('verification.detail.toast.success'),
          description: t('verification.detail.toast.revisionRequested'),
        })
        setIsRevisionDialogOpen(false)
        await loadData()
      } else {
        toast({
          title: t('verification.detail.toast.error'),
          description: String(result),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Lỗi khi gửi yêu cầu chỉnh sửa:', error)
      toast({
        title: t('verification.detail.toast.error'),
        description: t('verification.detail.toast.revisionRequestError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const allDocumentsApproved = process?.documents.every(
    doc => doc.status === 'APPROVED' || doc.status === 'REJECTED'
  )

  const hasDocuments = (process?.documents.length ?? 0) > 0

  const hasPendingDocuments = process?.documents.some(
    doc => doc.status === 'PENDING'
  )

  const hasRejectedDocuments = process?.documents.some(
    doc => doc.status === 'REJECTED'
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!process) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">
          {t('verification.detail.notFound')}
        </p>
        <Button onClick={() => navigate(-1)}>
          {t('verification.detail.backButton')}
        </Button>
      </div>
    )
  }

  const selectedDocument = process.documents.find(
    d => d.id === selectedDocumentForReview
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <PageHeader
          onBack={() => navigate(-1)}
          currentStage={process.currentStage}
        />

        {/* Alert for document review requirement */}
        <DocumentReviewAlert
          allDocumentsApproved={allDocumentsApproved ?? false}
          hasDocuments={hasDocuments}
          hasPendingDocuments={hasPendingDocuments ?? false}
          pendingDocumentsCount={
            process.documents.filter(d => d.status === 'PENDING').length
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="profile">
                  <User className="h-4 w-4 mr-2" />
                  {t('verification.detail.tabs.profile')}
                </TabsTrigger>
                <TabsTrigger value="documents">
                  <FileText className="h-4 w-4 mr-2" />
                  {t('verification.detail.tabs.documents')} (
                  {process.documents.length})
                </TabsTrigger>
                <TabsTrigger value="comments">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  {t('verification.detail.tabs.comments')} (
                  {comments.filter(c => c.documentId === null).length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                <ProfileTab process={process} />
              </TabsContent>

              <TabsContent value="documents" className="space-y-4">
                <DocumentsTab
                  process={process}
                  onReviewDocument={openDocumentReviewDialog}
                />
              </TabsContent>

              <TabsContent value="comments" className="space-y-4">
                <CommentsTab comments={comments} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Process Info */}
            <ProcessInfoCard process={process} comments={comments} />

            {/* Actions */}
            <ActionsCard
              allDocumentsApproved={allDocumentsApproved ?? false}
              hasDocuments={hasDocuments}
              hasRejectedDocuments={hasRejectedDocuments ?? false}
              currentStage={process.currentStage}
              onApprove={() => setIsProfileApproveOpen(true)}
              onReject={() => setIsProfileRejectOpen(true)}
              onRequestRevision={() => setIsRevisionDialogOpen(true)}
              onAddComment={() => setIsCommentDialogOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Document Review Dialog */}
      <DocumentReviewDialog
        open={isDocumentReviewOpen}
        onOpenChange={setIsDocumentReviewOpen}
        document={selectedDocument || null}
        onSubmit={handleReviewDocuments}
        submitting={submitting}
      />

      {/* Approve Profile Dialog */}
      <ApproveProfileDialog
        open={isProfileApproveOpen}
        onOpenChange={setIsProfileApproveOpen}
        onSubmit={handleApproveProfile}
        submitting={submitting}
      />

      {/* Reject Profile Dialog */}
      <RejectProfileDialog
        open={isProfileRejectOpen}
        onOpenChange={setIsProfileRejectOpen}
        onSubmit={handleRejectProfile}
        submitting={submitting}
      />

      {/* Add Comment Dialog */}
      <AddCommentDialog
        open={isCommentDialogOpen}
        onOpenChange={setIsCommentDialogOpen}
        onSubmit={handleAddComment}
        submitting={submitting}
        documents={process.documents}
      />

      {/* Request Revision Dialog */}
      <RequestRevisionDialog
        open={isRevisionDialogOpen}
        onOpenChange={setIsRevisionDialogOpen}
        onSubmit={handleRequestRevision}
        submitting={submitting}
      />
    </div>
  )
}
