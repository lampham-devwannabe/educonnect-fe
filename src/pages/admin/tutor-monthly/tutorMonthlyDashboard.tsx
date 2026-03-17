import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Users,
  Clock,
  Activity,
  TrendingUp,
  TrendingDown,
  Eye,
  Calendar,
  Loader2,
  Award,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  useTutorMonthlySummaries,
  useTutorMonthlyDashboard,
} from '@/hooks/useTutorMonthlyStats'
import TutorDetailModal from './tutorDetailModal'
import type { TopTutorInfo } from '@/models/adminStatistics'

export default function TutorMonthlyDashboard() {
  const { t } = useTranslation()
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1

  // State for date selection (restricted to 11-12/2025)
  const [selectedYear] = useState<number>(2025)
  const [selectedMonth, setSelectedMonth] = useState<number>(
    currentYear === 2025 && currentMonth <= 12 ? currentMonth : 12
  )

  // State for table
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)
  const [sortBy, setSortBy] = useState<string>('teachingHours')
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('DESC')

  // State for detail modal
  const [selectedTutorId, setSelectedTutorId] = useState<number | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false)

  // Fetch data
  const { data: dashboardData, loading: dashboardLoading } =
    useTutorMonthlyDashboard(selectedYear, selectedMonth)

  const { data: summariesData, loading: summariesLoading } =
    useTutorMonthlySummaries(
      selectedYear,
      selectedMonth,
      currentPage,
      pageSize,
      sortBy,
      sortDirection
    )

  const handleViewDetail = (tutorId: number) => {
    setSelectedTutorId(tutorId)
    setDetailModalOpen(true)
  }

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'ASC' ? 'DESC' : 'ASC')
    } else {
      setSortBy(column)
      setSortDirection('DESC')
    }
    setCurrentPage(0)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const getGrowthBadge = (percentage: number) => {
    if (percentage > 0) {
      return (
        <Badge variant="green" className="ml-2">
          <TrendingUp className="h-3 w-3 mr-1" />+{percentage.toFixed(1)}%
        </Badge>
      )
    } else if (percentage < 0) {
      return (
        <Badge variant="destructive" className="ml-2">
          <TrendingDown className="h-3 w-3 mr-1" />
          {percentage.toFixed(1)}%
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="ml-2">
        0%
      </Badge>
    )
  }

  const renderTopTutorCard = (
    title: string,
    tutors: TopTutorInfo[],
    icon: React.ReactNode,
    metricKey: 'teachingHours' | 'sessionsCompleted' | 'studentsTaught'
  ) => {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            {icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tutors && tutors.length > 0 ? (
              tutors.slice(0, 5).map((tutor, index) => (
                <div
                  key={tutor.tutorId}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{tutor.tutorName}</p>
                      <p className="text-xs text-muted-foreground">
                        {tutor.sessionsCompleted}{' '}
                        {t('admin.tutorMonthly.sessions', 'sessions')} •{' '}
                        {tutor.studentsTaught}{' '}
                        {t('admin.tutorMonthly.students', 'students')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">
                      {metricKey === 'teachingHours'
                        ? `${tutor[metricKey].toFixed(1)}h`
                        : tutor[metricKey]}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                {t('admin.tutorMonthly.noData', 'No data available')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const getPageNumbers = () => {
    if (!summariesData) return []
    const totalPages = summariesData.totalPages
    const pages: (number | 'ellipsis')[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    pages.push(0)

    if (currentPage > 3) {
      pages.push('ellipsis')
    }

    const start = Math.max(1, currentPage - 1)
    const end = Math.min(totalPages - 2, currentPage + 1)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    if (currentPage < totalPages - 4) {
      pages.push('ellipsis')
    }

    if (totalPages > 1) {
      pages.push(totalPages - 1)
    }

    return pages
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="h-8 w-8 text-orange-600" />
            {t('admin.tutorMonthly.title', 'Tutor Monthly Statistics')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t(
              'admin.tutorMonthly.subtitle',
              'Monitor tutor performance and metrics'
            )}
          </p>
        </div>

        {/* Month/Year Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <Select
            value={selectedMonth.toString()}
            onValueChange={value => {
              setSelectedMonth(parseInt(value))
              setCurrentPage(0)
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="11">
                {t('admin.tutorMonthly.november', 'November')} 2025
              </SelectItem>
              <SelectItem value="12">
                {t('admin.tutorMonthly.december', 'December')} 2025
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {dashboardLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t(
                    'admin.tutorMonthly.totalActiveTutors',
                    'Total Active Tutors'
                  )}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center">
                  {dashboardData?.totalActiveTutors || 0}
                  {dashboardData &&
                    getGrowthBadge(dashboardData.tutorsGrowthPercentage)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t(
                    'admin.tutorMonthly.activeTutorsDesc',
                    'Tutors with sessions'
                  )}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t(
                    'admin.tutorMonthly.totalTeachingHours',
                    'Total Teaching Hours'
                  )}
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center">
                  {dashboardData?.totalTeachingHours.toFixed(1) || 0}
                  {dashboardData &&
                    getGrowthBadge(dashboardData.hoursGrowthPercentage)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('admin.tutorMonthly.totalHoursDesc', 'Hours delivered')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t(
                    'admin.tutorMonthly.totalSessionsCompleted',
                    'Total Sessions Completed'
                  )}
                </CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center">
                  {dashboardData?.totalSessionsCompleted || 0}
                  {dashboardData &&
                    getGrowthBadge(dashboardData.sessionsGrowthPercentage)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t(
                    'admin.tutorMonthly.completedSessionsDesc',
                    'Sessions this month'
                  )}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Top Tutors Section */}
          <div className="grid gap-4 md:grid-cols-3">
            {renderTopTutorCard(
              t('admin.tutorMonthly.topByHours', 'Top by Teaching Hours'),
              dashboardData?.topTutorsByHours || [],
              <Clock className="h-5 w-5 text-orange-600" />,
              'teachingHours'
            )}
            {renderTopTutorCard(
              t('admin.tutorMonthly.topBySessions', 'Top by Sessions'),
              dashboardData?.topTutorsBySessions || [],
              <Activity className="h-5 w-5 text-blue-600" />,
              'sessionsCompleted'
            )}
            {renderTopTutorCard(
              t('admin.tutorMonthly.topByStudents', 'Top by Students'),
              dashboardData?.topTutorsByStudents || [],
              <Award className="h-5 w-5 text-green-600" />,
              'studentsTaught'
            )}
          </div>
        </>
      )}

      {/* Tutor Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t('admin.tutorMonthly.tutorSummary', 'Tutor Summary')}
          </CardTitle>
          <CardDescription>
            {t(
              'admin.tutorMonthly.summaryDesc',
              'Detailed performance metrics for all tutors'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {summariesLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
            </div>
          ) : summariesData && summariesData.content.length > 0 ? (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        {t('admin.tutorMonthly.tutorName', 'Tutor Name')}
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('teachingHours')}
                      >
                        {t(
                          'admin.tutorMonthly.teachingHours',
                          'Teaching Hours'
                        )}
                        {sortBy === 'teachingHours' &&
                          (sortDirection === 'DESC' ? ' ↓' : ' ↑')}
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('sessionsCompleted')}
                      >
                        {t('admin.tutorMonthly.sessionsCompleted', 'Sessions')}
                        {sortBy === 'sessionsCompleted' &&
                          (sortDirection === 'DESC' ? ' ↓' : ' ↑')}
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('monthlyRevenue')}
                      >
                        {t('admin.tutorMonthly.monthlyRevenue', 'Revenue')}
                        {sortBy === 'monthlyRevenue' &&
                          (sortDirection === 'DESC' ? ' ↓' : ' ↑')}
                      </TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions', 'Actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summariesData.content.map(tutor => (
                      <TableRow key={tutor.id}>
                        <TableCell className="font-medium">
                          {tutor.tutorName}
                        </TableCell>
                        <TableCell>{tutor.teachingHours.toFixed(1)}</TableCell>
                        <TableCell>{tutor.sessionsCompleted}</TableCell>
                        <TableCell>
                          {formatCurrency(tutor.monthlyRevenue)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetail(tutor.id)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            {t('admin.common.viewDetails', 'View Details')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {summariesData.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {t('admin.common.pageSize', 'Page size')}:
                    </span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={value => {
                        setPageSize(Number(value))
                        setCurrentPage(0)
                      }}
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() =>
                            setCurrentPage(prev => Math.max(0, prev - 1))
                          }
                          className={
                            currentPage === 0
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>

                      {getPageNumbers().map((page, index) => (
                        <PaginationItem key={index}>
                          {page === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              onClick={() => setCurrentPage(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page + 1}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() =>
                            setCurrentPage(prev =>
                              Math.min(summariesData.totalPages - 1, prev + 1)
                            )
                          }
                          className={
                            currentPage >= summariesData.totalPages - 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  <div className="text-sm text-muted-foreground">
                    {t('admin.common.showing', 'Showing')}{' '}
                    <strong>{currentPage * pageSize + 1}</strong>{' '}
                    {t('admin.common.to', 'to')}{' '}
                    <strong>
                      {Math.min(
                        (currentPage + 1) * pageSize,
                        summariesData.totalElements
                      )}
                    </strong>{' '}
                    {t('admin.common.of', 'of')}{' '}
                    <strong>{summariesData.totalElements}</strong>{' '}
                    {t('admin.tutorMonthly.tutors', 'tutors')}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold mb-1">
                {t('admin.tutorMonthly.noTutors', 'No tutors found')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t(
                  'admin.tutorMonthly.noTutorsDesc',
                  'No tutor data available for this period'
                )}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tutor Detail Modal */}
      <TutorDetailModal
        id={selectedTutorId}
        year={selectedYear}
        month={selectedMonth}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />
    </div>
  )
}
