import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Edit, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { fetchSubjectById, deleteSubject } from '@/services/api/subjectApi'
import { toast } from '@/hooks/useToast'
import type { Subject } from '@/models/subject'
import { useTranslation } from 'react-i18next'

const SubjectDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [subject, setSubject] = useState<Subject | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const { i18n, t } = useTranslation()
  useEffect(() => {
    if (id) {
      loadSubject()
    }
  }, [id, i18n.language])

  const loadSubject = async () => {
    try {
      setLoading(true)
      const data = await fetchSubjectById(id!)
      if (data) {
        setSubject(data)
      } else {
        toast({
          title: t('admin.common.error'),
          description: t('admin.subject.detail.subjectNotFound'),
          variant: 'destructive',
        })
        navigate('/dashboard/subjects')
      }
    } catch (error) {
      console.error('Error loading subject:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.detail.loadFailed'),
        variant: 'destructive',
      })
      navigate('/dashboard/subjects')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      const success = await deleteSubject(id!)

      if (success) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.subject.subjectDeletedSuccess'),
        })
        navigate('/dashboard/subjects')
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Error deleting subject:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.subjectDeleteFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!subject) {
    return null
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard/subjects')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('admin.subject.detail.back')}
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{subject.name}</h1>
            <p className="text-muted-foreground mt-1">{t('admin.subject.detail.pageTitle')}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/dashboard/subjects/update/${id}`}>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              {t('admin.subject.detail.edit')}
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {t('admin.subject.detail.delete')}
          </Button>
        </div>
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t('admin.subject.detail.basicInfo')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.detail.subjectId')}
              </p>
              <p className="mt-1 text-lg font-semibold">{subject.subjectId}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.detail.status')}
              </p>
            </div>
            <div className="col-span-full">
              <p className="text-sm font-medium text-muted-foreground">{t('admin.subject.detail.name')}</p>
              <p className="mt-1 text-lg">{subject.name}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>{t('admin.subject.detail.metadata')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.detail.createdBy')}
              </p>
              <p className="mt-1">{subject.createdBy || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.createdAt')}
              </p>
              <p className="mt-1">{formatDate(subject.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.detail.modifiedBy')}
              </p>
              <p className="mt-1">{subject.modifiedBy || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('admin.subject.detail.modifiedAt')}
              </p>
              <p className="mt-1">{formatDate(subject.modifiedAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.subject.detail.deleteDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.subject.detail.deleteDialogDesc', { name: subject.name })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t('admin.subject.detail.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t('admin.subject.deleting')}
                </>
              ) : (
                t('admin.subject.detail.delete')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default SubjectDetail
