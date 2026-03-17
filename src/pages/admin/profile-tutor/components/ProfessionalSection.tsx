import { Briefcase, GraduationCap, X, Tag, Coins } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Combobox, type ComboboxOption } from '@/components/ui/combobox'
import { useTranslation } from 'react-i18next'
import type { Subject } from '@/models/subject'
import type { TutorProfileData } from '@/models/tutorProfile'
import i18n from '@/i18n'

interface ProfessionalSectionProps {
  isEditing: boolean
  profile: TutorProfileData | null
  bio: string
  desc: string
  experienceNumber: number
  experienceUnit: 'months' | 'years'
  hourlyRate: number
  currencyCode: string
  selectedSubjectIds: number[]
  selectedTagIds: number[]
  availableSubjects: Subject[]
  availableTags: { id: number; name: string }[]
  setBio: (value: string) => void
  setDesc: (value: string) => void
  setExperienceNumber: (value: number) => void
  setExperienceUnit: (value: 'months' | 'years') => void
  setHourlyRate: (value: number) => void
  handleAddSubject: (subjectId: number) => void
  handleRemoveSubject: (subjectId: number) => void
  handleAddTag: (tagId: number) => void
  handleRemoveTag: (tagId: number) => void
}

export default function ProfessionalSection({
  isEditing,
  profile,
  bio,
  desc,
  experienceNumber,
  experienceUnit,
  hourlyRate,
  currencyCode,
  selectedSubjectIds,
  selectedTagIds,
  availableSubjects,
  availableTags,
  setBio,
  setDesc,
  setExperienceNumber,
  setExperienceUnit,
  setHourlyRate,
  handleAddSubject,
  handleRemoveSubject,
  handleAddTag,
  handleRemoveTag,
}: ProfessionalSectionProps) {
  const { t } = useTranslation()

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-600 rounded-lg">
          <Briefcase className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
          {t('tutorProfile.professionalInfo')}
        </h2>
      </div>

      {/* Bio & Description */}
      <div>
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <Label htmlFor="bio" className="text-base font-semibold">
                {t('tutorProfile.bio')} <span className="text-red-500">*</span>
              </Label>
              <p className="text-sm text-gray-500 mb-2">
                {t('tutorProfile.bioHelper')}
              </p>
              <Textarea
                id="bio"
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder={t('tutorProfile.bioPlaceholder')}
                rows={3}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="desc" className="text-base font-semibold">
                {t('tutorProfile.description')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <p className="text-sm text-gray-500 mb-2">
                {t('tutorProfile.descriptionHelper')}
              </p>
              <Textarea
                id="desc"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder={t('tutorProfile.descriptionPlaceholder')}
                rows={6}
                className="mt-1"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Bio */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-6 w-1 bg-blue-600 rounded-full" />
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('tutorProfile.bio')}
                </h3>
              </div>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 p-6 shadow-sm">
                <p className="text-gray-700 leading-relaxed">
                  {bio || t('tutorProfile.noBioInfo')}
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-6 w-1 bg-blue-600 rounded-full" />
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('tutorProfile.selfdescription')}
                </h3>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/30 p-6 shadow-sm">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {desc || t('tutorProfile.noDescriptionInfo')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <Separator className="my-8" />

      {/* Experience & Hourly Rate - Card Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Experience Card */}
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-100 rounded-lg">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                {t('tutorProfile.experience')}
              </h3>
            </div>
            {isEditing ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={experienceNumber}
                    onChange={e => setExperienceNumber(Number(e.target.value))}
                    placeholder="0"
                    className="text-sm flex-1"
                  />
                  <Select
                    value={experienceUnit}
                    onValueChange={(value: 'months' | 'years') =>
                      setExperienceUnit(value)
                    }
                  >
                    <SelectTrigger className="text-sm w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="months">
                        {experienceNumber > 1
                          ? t('tutorProfile.months')
                          : t('tutorProfile.month')}
                      </SelectItem>
                      <SelectItem value="years">
                        {experienceNumber > 1
                          ? t('tutorProfile.years')
                          : t('tutorProfile.year')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-xs text-gray-500">
                  {t('tutorProfile.experienceLabel')}{' '}
                  {experienceUnit === 'months'
                    ? t('tutorProfile.month')
                    : t('tutorProfile.year')}{' '}
                </p>
              </div>
            ) : (
              <p className="text-gray-900 font-medium text-lg">
                {experienceNumber}{' '}
                {experienceUnit === 'months'
                  ? t('tutorProfile.months')
                  : t('tutorProfile.years')}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Hourly Rate Card */}
        <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-green-100 rounded-lg">
                <Coins className="h-5 w-5 text-green-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                {t('tutorProfile.hourlyRate')}
              </h3>
            </div>
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  type="number"
                  value={hourlyRate}
                  onChange={e => setHourlyRate(Number(e.target.value))}
                  min={0}
                  placeholder="0"
                  className="text-sm"
                />
                <div className="flex items-center justify-between px-3 py-2 border rounded-md bg-gray-50">
                  <span className="text-sm text-gray-700 font-medium">VND</span>
                </div>
              </div>
            ) : (
              <p className="text-green-900 font-bold text-2xl">
                {hourlyRate > 0
                  ? `${hourlyRate.toLocaleString()} ${currencyCode}`
                  : t('tutorProfile.notUploadYet')}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subjects & Tags Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Subjects Card */}
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-purple-100 rounded-lg">
                <GraduationCap className="h-5 w-5 text-purple-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                {t('tutorProfile.subjects')}{' '}
              </h3>
            </div>
            {isEditing ? (
              <div className="space-y-4">
                {/* Selected subjects */}
                <div className="flex flex-wrap gap-2 min-h-[40px] max-h-[200px] overflow-y-auto p-2 border rounded-lg bg-gray-50">
                  {selectedSubjectIds.length > 0 ? (
                    selectedSubjectIds.map(subjectId => {
                      const subject = availableSubjects.find(
                        s => s.subjectId === subjectId
                      )
                      return (
                        <Badge
                          key={subjectId}
                          title={subject?.name || 'Unknown Subject'}
                          className="text-sm px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-sm flex items-center gap-1 min-w-[100px] max-w-[180px]"
                        >
                          <span className="truncate flex-1">
                            {subject?.name || 'Unknown Subject'}
                          </span>
                          <button
                            onClick={() => handleRemoveSubject(subjectId)}
                            className="ml-1 hover:bg-white/20 rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      )
                    })
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      {t('tutorProfile.noSubjects')}
                    </p>
                  )}
                </div>

                {/* Subject selector */}
                <Combobox
                  options={
                    availableSubjects
                      .filter(
                        subject =>
                          !selectedSubjectIds.includes(subject.subjectId)
                      )
                      .map(subject => ({
                        value: subject.subjectId.toString(),
                        label: subject.name,
                      })) as ComboboxOption[]
                  }
                  onValueChange={value => handleAddSubject(Number(value))}
                  placeholder={t('tutorProfile.selectSubject')}
                  searchPlaceholder={
                    t('tutorProfile.searchSubject') || 'Search subject...'
                  }
                  emptyText={
                    t('tutorProfile.noSubjectFound') || 'No subject found.'
                  }
                />

                <p className="text-xs text-gray-500">
                  {t('tutorProfile.subjectTagsHelper')}
                </p>
              </div>
            ) : (
              <div>
                {/* Display subjects */}
                <div className="flex flex-wrap gap-2 mt-2 max-h-[250px] overflow-y-auto">
                  {profile?.subjects && profile.subjects.length > 0 ? (
                    profile.subjects.map(subject => (
                      <Badge
                        key={subject.subjectId}
                        title={
                          i18n.language === 'vi'
                            ? subject.nameVi
                            : subject.nameEn
                        }
                        className="text-sm px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-sm min-w-[100px] max-w-[180px]"
                      >
                        <span className="truncate block">
                          {i18n.language === 'vi'
                            ? subject.nameVi
                            : subject.nameEn}
                        </span>
                      </Badge>
                    ))
                  ) : (
                    <p className="text-gray-500 italic text-sm">
                      {t('common.notUpdated')}
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tags Card */}
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-purple-100 rounded-lg">
                <Tag className="h-5 w-5 text-purple-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                {t('tutorProfile.tags')}
              </h3>
            </div>
            {isEditing ? (
              <div className="space-y-4">
                {/* Selected tags */}
                <div className="flex flex-wrap gap-2 min-h-[40px] max-h-[200px] overflow-y-auto p-2 border rounded-lg bg-gray-50">
                  {selectedTagIds.length > 0 ? (
                    selectedTagIds.map(tagId => {
                      const tag = availableTags.find(t => t.id === tagId)
                      return (
                        <Badge
                          key={tagId}
                          title={tag?.name || 'Unknown Tag'}
                          className="text-sm px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-sm flex items-center gap-1 min-w-[100px] max-w-[180px]"
                        >
                          <span className="truncate flex-1">
                            {tag?.name || 'Unknown Tag'}
                          </span>
                          <button
                            onClick={() => handleRemoveTag(tagId)}
                            className="ml-1 hover:bg-white/20 rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      )
                    })
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      {t('tutorProfile.noTagsSelected')}
                    </p>
                  )}
                </div>

                {/* Tag selector */}
                <Combobox
                  options={
                    availableTags
                      .filter(tag => !selectedTagIds.includes(tag.id))
                      .map(tag => ({
                        value: tag.id.toString(),
                        label: tag.name,
                      })) as ComboboxOption[]
                  }
                  onValueChange={value => handleAddTag(Number(value))}
                  placeholder={t('tutorProfile.selectTags')}
                  searchPlaceholder={
                    t('tutorProfile.searchTag') || 'Search tag...'
                  }
                  emptyText={t('tutorProfile.noTagFound') || 'No tag found.'}
                />

                <p className="text-xs text-gray-500">
                  {t('tutorProfile.subjectTagsHelper')}
                </p>
              </div>
            ) : (
              <div>
                {/* Display tags */}
                <div className="flex flex-wrap gap-2 mt-2 max-h-[250px] overflow-y-auto">
                  {profile?.tags && profile.tags.length > 0 ? (
                    profile.tags.map(tag => (
                      <Badge
                        key={tag.id}
                        title={i18n.language === 'vi' ? tag.nameVi : tag.nameEn}
                        className="text-sm px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-sm min-w-[100px] max-w-[180px]"
                      >
                        <span className="truncate block">
                          {i18n.language === 'vi' ? tag.nameVi : tag.nameEn}
                        </span>
                      </Badge>
                    ))
                  ) : (
                    <p className="text-gray-500 italic text-sm">
                      {t('tutorProfile.noTagsYet')}
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
