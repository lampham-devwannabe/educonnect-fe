import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from 'react-i18next'

interface PageHeaderProps {
  onBack: () => void
  currentStage: 'DOCUMENT_REVIEW' | 'COMPLETED' | 'REJECTED' | 'REVISION'
}

const PageHeader = ({ onBack, currentStage }: PageHeaderProps) => {
  const { t } = useTranslation()

  const getStageBadge = (
    stage: 'DOCUMENT_REVIEW' | 'COMPLETED' | 'REJECTED' | 'REVISION'
  ) => {
    const stageMap = {
      DOCUMENT_REVIEW: {
        label: t('verification.detail.stages.DOCUMENT_REVIEW'),
        color: 'bg-blue-100 text-blue-800',
      },

      COMPLETED: {
        label: t('verification.detail.stages.COMPLETED'),
        color: 'bg-green-100 text-green-800',
      },
      REJECTED: {
        label: t('verification.detail.stages.REJECTED'),
        color: 'bg-red-100 text-red-800',
      },
      REVISION: {
        label: t('verification.detail.stages.REVISION'),
        color: 'bg-orange-100 text-orange-800',
      },
    }

    const stage_info = stageMap[stage]
    return <Badge className={stage_info.color}>{stage_info.label}</Badge>
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('verification.detail.title')}
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {getStageBadge(currentStage)}
      </div>
    </div>
  )
}

export { PageHeader }
