import { useMemo } from 'react'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle } from 'lucide-react'
import type { ScheduleChange } from '@/models/schedule'
import { TIME_SLOTS } from '@/components/timeTable'

interface RejectedRequestsSectionProps {
  scheduleChanges: ScheduleChange[]
}

const rejectedRequestsSection = ({
  scheduleChanges,
}: RejectedRequestsSectionProps) => {
  const { t } = useTranslation()

  // Filter only rejected requests
  const rejectedRequests = useMemo(() => {
    if (!scheduleChanges) return []
    return scheduleChanges.filter(change => change.status === 'REJECTED')
  }, [scheduleChanges])

  // If no rejected requests, don't render anything
  if (rejectedRequests.length === 0) {
    return null
  }

  const getSlotInfo = (slotNumber: number) => {
    return TIME_SLOTS.find(slot => slot.slotNumber === slotNumber)
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="p-3 pb-2">
        <CardTitle className="text-base font-semibold text-muted-foreground flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          {t('rejectedRequests.title')}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-3 pt-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-2 font-medium text-foreground">
                  {t('rejectedRequests.className')}
                </th>
                <th className="text-left p-2 font-medium text-foreground">
                  {t('rejectedRequests.originalDate')}
                </th>
                <th className="text-left p-2 font-medium text-foreground">
                  {t('rejectedRequests.requestedDate')}
                </th>
                <th className="text-left p-2 font-medium text-foreground">
                  {t('rejectedRequests.slot')}
                </th>
                <th className="text-left p-2 font-medium text-foreground">
                  {t('rejectedRequests.rejectionReason')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rejectedRequests.map((request, index) => {
                const newSlotInfo = getSlotInfo(request.newSlot)
                return (
                  <tr
                    key={request.id}
                    className={`border-b hover:bg-muted/30 transition-colors ${
                      index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                    }`}
                  >
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {request.className ||
                            t('rejectedRequests.unknownClass')}
                        </span>
                        <Badge
                          variant="secondary"
                          className="bg-red-100 text-red-800 border-red-200 text-xs px-1.5 py-0"
                        >
                          {t('rejectedRequests.rejected')}
                        </Badge>
                      </div>
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {format(new Date(request.oldDate), 'dd/MM/yyyy')}
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {format(new Date(request.newDate), 'dd/MM/yyyy')}
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {newSlotInfo?.name || `Slot ${request.newSlot}`}
                    </td>
                    <td className="p-2">
                      <div className="text-muted-foreground text-xs max-w-md">
                        {request.content || t('rejectedRequests.noReason')}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default rejectedRequestsSection
