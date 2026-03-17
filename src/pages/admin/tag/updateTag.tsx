import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, ArrowLeft } from 'lucide-react'
import { fetchTagById, updateTag } from '@/services/api/tagApi'
import { toast } from '@/hooks/useToast'
import type { TagRequest } from '@/models/tag'
import { useTranslation } from 'react-i18next'

const UpdateTag = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tagId } = useParams<{ tagId: string }>()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [formData, setFormData] = useState<TagRequest>({
    nameVi: '',
    nameEn: '',
  })

  useEffect(() => {
    if (tagId) {
      loadTag()
    }
  }, [tagId])

  const loadTag = async () => {
    if (!tagId) return

    try {
      setInitialLoading(true)
      const tag = await fetchTagById(tagId)

      if (tag) {
        setFormData({
          nameVi: tag.nameVi,
          nameEn: tag.nameEn,
        })
      } else {
        toast({
          title: t('admin.common.error'),
          description: t('admin.tag.tagNotFound'),
          variant: 'destructive',
        })
        navigate('/dashboard/tags')
      }
    } catch (error) {
      console.error('Error loading tag:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.loadFailed'),
        variant: 'destructive',
      })
      navigate('/dashboard/tags')
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nameVi.trim() || !formData.nameEn.trim()) {
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.validationError'),
        variant: 'destructive',
      })
      return
    }

    if (!tagId) return

    try {
      setLoading(true)
      const result = await updateTag(tagId, formData)

      if (result) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.tag.updateSuccess'),
        })
        navigate('/dashboard/tags')
      } else {
        throw new Error('Failed to update tag')
      }
    } catch (error) {
      console.error('Error updating tag:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.updateFailed'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof TagRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  if (initialLoading) {
    return (
      <div className="container mx-auto p-6 flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <Button
        variant="ghost"
        onClick={() => navigate('/dashboard/tags')}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        {t('admin.tag.backToTags')}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{t('admin.tag.editTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nameVi">
                {t('admin.tag.nameViLabel')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nameVi"
                placeholder={t('admin.tag.nameViPlaceholder')}
                value={formData.nameVi}
                onChange={e => handleChange('nameVi', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nameEn">
                {t('admin.tag.nameEnLabel')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nameEn"
                placeholder={t('admin.tag.nameEnPlaceholder')}
                value={formData.nameEn}
                onChange={e => handleChange('nameEn', e.target.value)}
                required
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/dashboard/tags')}
                disabled={loading}
              >
                {t('admin.common.cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('admin.tag.updateButton')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default UpdateTag
