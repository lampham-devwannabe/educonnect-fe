import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { saveStudentPreferences } from '@/services/api/studentApi'
import type { Tag } from '@/models/tag'
import { useTranslation } from 'react-i18next'
import { toast } from '@/hooks/useToast'
import { Check } from 'lucide-react'
import axios from '@/services/axios'

const PreferencesPage: React.FC = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [tags, setTags] = useState<Tag[]>([])
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        // Load tag images and current preferred tags in parallel
        const [tagImagesResponse, preferredTagsResponse] = await Promise.all([
          axios.get('/students/tag-images').catch(() => ({ data: { code: 1000, result: [] } })),
          axios.get('/students/preferred-tags').catch(() => ({ data: { code: 1000, result: [] } })),
        ])

        // Set tags from tag-images endpoint
        if (tagImagesResponse.data.code === 1000 && tagImagesResponse.data.result) {
          setTags(tagImagesResponse.data.result as Tag[])
        }

        // Pre-select current preferred tags
        if (preferredTagsResponse.data.code === 1000 && preferredTagsResponse.data.result) {
          const currentTagIds = (preferredTagsResponse.data.result as Tag[]).map(tag => tag.id)
          setSelectedTagIds(currentTagIds)
        }
      } catch (error) {
        console.error('Error loading data:', error)
        toast({
          title: t('common.error'),
          description: 'Failed to load tags',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [t])

  const handleTagClick = (tagId: number) => {
    setSelectedTagIds(prev => {
      if (prev.includes(tagId)) {
        // Deselect tag
        return prev.filter(id => id !== tagId)
      } else {
        // Select tag (max 4)
        if (prev.length >= 4) {
          toast({
            title: t('preferences.maxSelected') || 'Maximum reached',
            description:
              t('preferences.maxSelectedDesc') ||
              'You can only select up to 4 tags',
            variant: 'default',
          })
          return prev
        }
        return [...prev, tagId]
      }
    })
  }

  const handleSave = async () => {
    if (selectedTagIds.length === 0) {
      toast({
        title: t('common.error'),
        description:
          t('preferences.selectAtLeastOne') ||
          'Please select at least one tag',
        variant: 'destructive',
      })
      return
    }

    try {
      setSaving(true)
      await saveStudentPreferences(selectedTagIds)
      toast({
        title: t('common.success'),
        description:
          t('preferences.savedSuccessfully') ||
          'Preferences saved successfully',
      })
      navigate('/profile')
    } catch (error) {
      console.error('Error saving preferences:', error)
      toast({
        title: t('common.error'),
        description: 'Failed to save preferences',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSkip = () => {
    navigate('/profile')
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">{t('common.loading')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {t('preferences.title') || 'Choose Your Preferred Learning Styles'}
        </h1>
        <p className="text-gray-600">
          {t('preferences.subtitle') ||
            'Select up to 4 learning styles that match your preferences'}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">
            {t('preferences.selected') || 'Selected'}: {selectedTagIds.length}/4
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
        {tags.map(tag => {
          const isSelected = selectedTagIds.includes(tag.id)
          const tagName =
            i18n.language === 'vi' ? tag.nameVi : tag.nameEn

          return (
            <Card
              key={tag.id}
              className={`relative overflow-hidden cursor-pointer transition-all hover:shadow-lg ${
                isSelected
                  ? 'ring-2 ring-purple-500 border-purple-500'
                  : 'hover:border-gray-300'
              }`}
              onClick={() => handleTagClick(tag.id)}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                {tag.imageUrl ? (
                  <img
                    src={tag.imageUrl}
                    alt={tagName}
                    className="w-full h-full object-cover transition-transform hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      // Fallback if image fails to load
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const fallback = target.nextElementSibling as HTMLElement
                      if (fallback) fallback.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div
                  className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200 ${
                    tag.imageUrl ? 'hidden' : ''
                  }`}
                >
                  <span className="text-purple-600 font-semibold text-lg">
                    {tagName.charAt(0)}
                  </span>
                </div>
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-purple-500 rounded-full p-1.5 shadow-lg z-10">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-center text-gray-900">
                  {tagName}
                </h3>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex justify-between items-center gap-4 pt-4 border-t">
        <Button
          variant="ghost"
          onClick={handleSkip}
          className="text-gray-600 hover:text-gray-900"
        >
          {t('preferences.skip') || 'Skip'}
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || selectedTagIds.length === 0}
          className="bg-purple-500 hover:bg-purple-600 text-white px-8"
        >
          {saving
            ? t('common.loading') || 'Saving...'
            : t('preferences.save') || 'Save Preferences'}
        </Button>
      </div>
    </div>
  )
}

export default PreferencesPage

