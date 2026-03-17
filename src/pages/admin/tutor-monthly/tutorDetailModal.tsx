import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Loader2, TrendingUp, TrendingDown, Clock, Users } from 'lucide-react'
import { useTutorMonthlyDetail } from '@/hooks/useTutorMonthlyStats'

interface TutorDetailModalProps {
  id: number | null
  year: number
  month: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function TutorDetailModal({
  id,
  year,
  month,
  open,
  onOpenChange,
}: TutorDetailModalProps) {
  const { t } = useTranslation()
  const { data, loading, error } = useTutorMonthlyDetail(id, year, month, open)

  const [subjectSortBy, setSubjectSortBy] = useState<
    'teachingHours' | 'sessionsCompleted'
  >('teachingHours')
  const [classSortBy, setClassSortBy] = useState<
    'teachingHours' | 'sessionsCompleted'
  >('teachingHours')

  const sortedSubjects = data?.subjectBreakdown
    ? [...data.subjectBreakdown].sort((a, b) => {
        if (subjectSortBy === 'teachingHours') {
          return b.teachingHours - a.teachingHours
        }
        return b.sessionsCompleted - a.sessionsCompleted
      })
    : []

  const sortedClasses = data?.classStats
    ? [...data.classStats].sort((a, b) => {
        if (classSortBy === 'teachingHours') {
          return b.teachingHours - a.teachingHours
        }
        return b.sessionsCompleted - a.sessionsCompleted
      })
    : []

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getChangeIndicator = (change: number) => {
    if (change > 0) {
      return (
        <Badge variant="green" className="ml-2">
          <TrendingUp className="h-3 w-3 mr-1" />+{change.toFixed(1)}%
        </Badge>
      )
    } else if (change < 0) {
      return (
        <Badge variant="destructive" className="ml-2">
          <TrendingDown className="h-3 w-3 mr-1" />
          {change.toFixed(1)}%
        </Badge>
      )
    }
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {loading
              ? t('admin.tutorMonthly.loadingDetails', 'Loading Details...')
              : data
                ? `${data.tutorName} - ${t('admin.tutorMonthly.monthlyReport', 'Monthly Report')}`
                : t('admin.tutorMonthly.tutorDetails', 'Tutor Details')}
          </DialogTitle>
          {data && (
            <p className="text-sm text-muted-foreground">{data.tutorEmail}</p>
          )}
        </DialogHeader>

        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-500">
              {t(
                'admin.tutorMonthly.errorLoadingDetails',
                'Error loading details'
              )}
              : {error}
            </p>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>
                    {t('admin.tutorMonthly.teachingHours', 'Teaching Hours')}
                  </CardDescription>
                  <CardTitle className="text-3xl flex items-center">
                    {data.teachingHours.toFixed(1)}
                    {getChangeIndicator(data.hoursChangeFromLastMonth)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {t(
                      'admin.tutorMonthly.totalHours',
                      'Total hours this month'
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>
                    {t(
                      'admin.tutorMonthly.sessionsCompleted',
                      'Sessions Completed'
                    )}
                  </CardDescription>
                  <CardTitle className="text-3xl">
                    {data.sessionsCompleted}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    {t('admin.tutorMonthly.totalSessions', 'Total sessions')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>
                    {t('admin.tutorMonthly.totalStudents', 'Total Students')}
                  </CardDescription>
                  <CardTitle className="text-3xl">
                    {data.onlineCourseStudents + data.selfPacedCourseStudents}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    <Users className="h-3 w-3 inline mr-1" />
                    {t('admin.tutorMonthly.online', 'Online')}:{' '}
                    {data.onlineCourseStudents} |{' '}
                    {t('admin.tutorMonthly.selfPaced', 'Self-paced')}:{' '}
                    {data.selfPacedCourseStudents}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>
                    {t('admin.tutorMonthly.monthlyRevenue', 'Monthly Revenue')}
                  </CardDescription>
                  <CardTitle className="text-2xl flex items-center">
                    {formatCurrency(data.monthlyRevenue)}
                    {getChangeIndicator(data.revenueChangeFromLastMonth)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    {t('admin.tutorMonthly.totalRevenue', 'Total revenue')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>
                    {t(
                      'admin.tutorMonthly.averageHourlyRate',
                      'Average Hourly Rate'
                    )}
                  </CardDescription>
                  <CardTitle className="text-2xl">
                    {formatCurrency(data.averageHourlyRate)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    {t('admin.tutorMonthly.perHour', 'Per hour')}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t(
                    'admin.tutorMonthly.revenueBreakdown',
                    'Revenue Breakdown'
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">
                      {t(
                        'admin.tutorMonthly.onlineRevenue',
                        'Online Course Revenue'
                      )}
                    </span>
                    <span className="text-sm font-medium">
                      {formatCurrency(data.onlineRevenue)}
                    </span>
                  </div>
                  <Progress
                    value={(data.onlineRevenue / data.monthlyRevenue) * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">
                      {t(
                        'admin.tutorMonthly.selfPacedRevenue',
                        'Self-Paced Course Revenue'
                      )}
                    </span>
                    <span className="text-sm font-medium">
                      {formatCurrency(data.selfPacedRevenue)}
                    </span>
                  </div>
                  <Progress
                    value={(data.selfPacedRevenue / data.monthlyRevenue) * 100}
                    className="h-2"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Subject Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t(
                    'admin.tutorMonthly.subjectBreakdown',
                    'Subject Breakdown'
                  )}
                </CardTitle>
                <CardDescription>
                  {t(
                    'admin.tutorMonthly.subjectStats',
                    'Teaching statistics by subject'
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          {t('admin.tutorMonthly.subject', 'Subject')}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSubjectSortBy('teachingHours')}
                        >
                          {t('admin.tutorMonthly.hours', 'Hours')}
                          {subjectSortBy === 'teachingHours' && ' ↓'}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSubjectSortBy('sessionsCompleted')}
                        >
                          {t('admin.tutorMonthly.sessions', 'Sessions')}
                          {subjectSortBy === 'sessionsCompleted' && ' ↓'}
                        </TableHead>
                        <TableHead>
                          {t('admin.tutorMonthly.classes', 'Classes')}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedSubjects.length > 0 ? (
                        sortedSubjects.map(subject => (
                          <TableRow key={subject.subjectId}>
                            <TableCell className="font-medium">
                              {subject.subjectName}
                            </TableCell>
                            <TableCell>
                              {subject.teachingHours.toFixed(1)}
                            </TableCell>
                            <TableCell>{subject.sessionsCompleted}</TableCell>
                            <TableCell>{subject.classesCount}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4">
                            {t(
                              'admin.tutorMonthly.noSubjects',
                              'No subjects found'
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Class Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t('admin.tutorMonthly.classStatistics', 'Class Statistics')}
                </CardTitle>
                <CardDescription>
                  {t('admin.tutorMonthly.classStats', 'Performance by class')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          {t('admin.tutorMonthly.classTitle', 'Class Title')}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setClassSortBy('teachingHours')}
                        >
                          {t('admin.tutorMonthly.hours', 'Hours')}
                          {classSortBy === 'teachingHours' && ' ↓'}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setClassSortBy('sessionsCompleted')}
                        >
                          {t('admin.tutorMonthly.sessions', 'Sessions')}
                          {classSortBy === 'sessionsCompleted' && ' ↓'}
                        </TableHead>
                        <TableHead>
                          {t(
                            'admin.tutorMonthly.enrolledStudents',
                            'Enrolled Students'
                          )}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedClasses.length > 0 ? (
                        sortedClasses.map(classItem => (
                          <TableRow key={classItem.classId}>
                            <TableCell className="font-medium">
                              {classItem.classTitle}
                            </TableCell>
                            <TableCell>
                              {classItem.teachingHours.toFixed(1)}
                            </TableCell>
                            <TableCell>{classItem.sessionsCompleted}</TableCell>
                            <TableCell>{classItem.enrolledStudents}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4">
                            {t(
                              'admin.tutorMonthly.noClasses',
                              'No classes found'
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Sessions List */}
            {data.sessions && data.sessions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('admin.tutorMonthly.sessionsList', 'Sessions List')}
                  </CardTitle>
                  <CardDescription>
                    {t(
                      'admin.tutorMonthly.allSessions',
                      'All sessions this month'
                    )}{' '}
                    ({data.sessions.length})
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>
                            {t('admin.tutorMonthly.sessionId', 'Session ID')}
                          </TableHead>
                          <TableHead>
                            {t('admin.tutorMonthly.startTime', 'Start Time')}
                          </TableHead>
                          <TableHead>
                            {t('admin.tutorMonthly.endTime', 'End Time')}
                          </TableHead>
                          <TableHead>
                            {t('admin.tutorMonthly.duration', 'Duration')}
                          </TableHead>
                          <TableHead>
                            {t('admin.tutorMonthly.topic', 'Topic')}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.sessions.map(session => (
                          <TableRow key={session.sessionId}>
                            <TableCell>{session.sessionId}</TableCell>
                            <TableCell>
                              {formatDateTime(session.startTime)}
                            </TableCell>
                            <TableCell>
                              {formatDateTime(session.endTime)}
                            </TableCell>
                            <TableCell>
                              {session.durationHours.toFixed(1)}h
                            </TableCell>
                            <TableCell>{session.topic || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
