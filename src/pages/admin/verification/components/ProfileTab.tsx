import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Video } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import i18n from '@/i18n'
import { useTranslation } from 'react-i18next'
import type { VerificationProcessDetail } from '@/services/api/adminVerifyApi'

interface ProfileTabProps {
  process: VerificationProcessDetail
}

export const ProfileTab = ({ process }: ProfileTabProps) => {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('verification.profileTab.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.fullName')}
            </Label>
            <p className="font-medium">
              {process.profile.tutor.lastName +
                process.profile.tutor.firstName ||
                t('verification.profileTab.notUpdated')}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.email')}
            </Label>
            <p className="font-medium">
              {process.profile.tutor.email ||
                t('verification.profileTab.notUpdated')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.phone')}
            </Label>
            <p className="font-medium">
              {process.profile.tutor.phoneNumber ||
                t('verification.profileTab.notUpdated')}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.dob')}
            </Label>
            <p className="font-medium">
              {process.profile.tutor.dob
                ? format(new Date(process.profile.tutor.dob), 'dd/MM/yyyy', {
                    locale: vi,
                  })
                : t('verification.profileTab.notUpdated')}
            </p>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            {t('verification.profileTab.subjects')}
          </Label>
          {process.profile.subjects && process.profile.subjects.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {process.profile.subjects.map((subject, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 hover:bg-blue-200"
                >
                  {i18n.language === 'vi' ? subject.nameVi : subject.nameEn}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('verification.profileTab.notUpdated')}
            </p>
          )}
        </div>

        {process.profile.tags && process.profile.tags.length > 0 && (
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.tags')}
            </Label>
            <div className="flex flex-wrap gap-2">
              {process.profile.tags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="bg-purple-50 text-purple-700 border-purple-200"
                >
                  #{i18n.language === 'vi' ? tag.nameVi : tag.nameEn}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.hourlyRate')}
            </Label>
            <p className="font-medium">
              {process.profile.hourlyRate.toLocaleString()}{' '}
              {process.profile.currencyCode}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.experience')}
            </Label>
            <p className="font-medium">
              {process.profile.experience ||
                t('verification.profileTab.notUpdated')}
            </p>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              {t('verification.profileTab.address')}
            </Label>
            <p className="font-medium">
              {process.profile.tutor.address ||
                t('verification.profileTab.notUpdated')}
            </p>
          </div>
        </div>

        <Separator />

        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            {t('verification.profileTab.bio')}
          </Label>
          <p className="text-sm whitespace-pre-wrap">
            {i18n.language === 'vi'
              ? process.profile.bioVi
              : process.profile.bioEn ||
                t('verification.profileTab.notUpdated')}
          </p>
        </div>

        <Separator />

        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            {t('verification.profileTab.description')}
          </Label>
          <p className="text-sm whitespace-pre-wrap">
            {i18n.language === 'vi'
              ? process.profile.descVi
              : process.profile.descEn ||
                t('verification.profileTab.notUpdated')}
          </p>
        </div>

        {process.profile.videoLink && (
          <>
            <Separator />
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-2">
                <Video className="h-3 w-3" />
                {t('verification.profileTab.videoIntro')}
              </Label>
              <video
                controls
                className="w-full rounded-lg"
                src={process.profile.videoLink}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
