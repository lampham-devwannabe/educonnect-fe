import { Progress } from '@/components/ui/progress'
import { Users, Activity, CreditCard, Coins } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Charts } from '@/components/dashboard-chart'
import { useAdminStatistics } from '@/hooks/useDashboardSummaryHooks'
import { useTranslation } from 'react-i18next'
import type { User } from '@/models/user'

interface DashboardComponentProps {
  user: User
}

export default function DashboardComponent({ user }: DashboardComponentProps) {
  const { t } = useTranslation()
  const { adminStatistics, loading, error } = useAdminStatistics()

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-orange-600" />
              {t('admin.dashboard.title')}
            </h1>
            <p className="text-gray-600 mt-1">
              {t('admin.dashboard.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center py-12">
          <div className="text-lg">
            {t('admin.dashboard.loadingDashboardData')}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-orange-600" />
              {t('admin.dashboard.title')}
            </h1>
            <p className="text-gray-600 mt-1">
              {t('admin.dashboard.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center py-12">
          <div className="text-lg text-red-500">
            {t('admin.dashboard.errorLoadingData')}: {error}
          </div>
        </div>
      </div>
    )
  }

  if (user?.roleName !== 'ADMIN' && user?.roleName !== 'STAFF') {
    return null
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="h-8 w-8 text-orange-600" />
            {t('admin.dashboard.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.dashboard.subtitle')}</p>
        </div>
      </div>

      <Charts />

      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card x-chunk="dashboard-01-chunk-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.dashboard.totalRevenue')}
            </CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {adminStatistics?.totalRevenue?.toLocaleString() || 0} VND
            </div>
            <p className="text-xs text-muted-foreground">
              {t('admin.dashboard.earnFromCourses')}
            </p>
          </CardContent>
        </Card>

        <Card x-chunk="dashboard-01-chunk-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.dashboard.totalUsers')}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {adminStatistics?.totalUsers?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('admin.dashboard.registeredUsers')}
            </p>
          </CardContent>
        </Card>
        <Card x-chunk="dashboard-01-chunk-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.dashboard.revenueThisMonth')}
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {adminStatistics?.revenueThisMonth?.toLocaleString() || 0} VND
            </div>
            <p className="text-xs text-muted-foreground">
              {t('admin.dashboard.monthlyRevenue')}
            </p>
          </CardContent>
        </Card>
        <Card x-chunk="dashboard-01-chunk-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.dashboard.totalCourses')}
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {adminStatistics?.totalCourses?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('admin.dashboard.availableCourses')}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        <Card x-chunk="dashboard-05-chunk-1">
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.totalOrders')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.totalOrders || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.allTimeOrders')}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Total orders" />
          </CardFooter>
        </Card>

        <Card x-chunk="dashboard-05-chunk-1">
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.successfulOrders')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.successfulOrders || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.completedOrders')}
            </div>
          </CardContent>
          <CardFooter>
            <Progress
              value={
                adminStatistics?.totalOrders
                  ? (adminStatistics.successfulOrders /
                    adminStatistics.totalOrders) *
                  100
                  : 0
              }
              aria-label="Success rate"
            />
          </CardFooter>
        </Card>
        <Card x-chunk="dashboard-05-chunk-1">
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.pendingOrders')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.pendingOrders || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.awaitingProcessing')}
            </div>
          </CardContent>
          <CardFooter>
            <Progress
              value={
                adminStatistics?.totalOrders
                  ? (adminStatistics.pendingOrders /
                    adminStatistics.totalOrders) *
                  100
                  : 0
              }
              aria-label="Pending rate"
            />
          </CardFooter>
        </Card>
        <Card x-chunk="dashboard-05-chunk-2">
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.averageOrderValue')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.averageOrderValue?.toLocaleString() || 0} VND
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.perOrderAverage')}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Average value" />
          </CardFooter>
        </Card>
      </div>

      <h1 className="text-2xl font-semibold">
        {t('admin.dashboard.contentStatistics')}
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.totalVideos')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.totalVideos || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.readyVideos')}:{' '}
              {adminStatistics?.contentBreakdown?.readyVideos || 0},
              {t('admin.dashboard.processingVideos')}:{' '}
              {adminStatistics?.contentBreakdown?.processingVideos || 0}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Videos" />
          </CardFooter>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.totalLessons')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.totalLessons || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.publishedLessons')}:{' '}
              {adminStatistics?.contentBreakdown?.publishedLessons || 0},{' '}
              {t('admin.dashboard.draftLessons')}:{' '}
              {adminStatistics?.contentBreakdown?.draftLessons || 0}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Lessons" />
          </CardFooter>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t('admin.dashboard.totalExams')}</CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.totalExams || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.activeExams')}:{' '}
              {adminStatistics?.contentBreakdown?.activeExams || 0}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Exams" />
          </CardFooter>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>
              {t('admin.dashboard.totalClasses')}
            </CardDescription>
            <CardTitle className="text-3xl">
              {adminStatistics?.totalClasses || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {t('admin.dashboard.ongoingClasses')}:{' '}
              {adminStatistics?.activeClasses || 0},{' '}
              {t('admin.dashboard.completedClasses')}:{' '}
              {adminStatistics?.completedClasses || 0}
            </div>
          </CardContent>
          <CardFooter>
            <Progress value={100} aria-label="Classes" />
          </CardFooter>
        </Card>
      </div>

      <h1 className="text-2xl font-semibold">
        {t('admin.dashboard.platformStatistics')}
      </h1>

      <div className="grid gap-4 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>{t('admin.dashboard.detailedStatistics')}</CardTitle>
            <CardDescription>
              {t('admin.dashboard.comprehensiveOverview')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.dashboard.metric')}</TableHead>
                  <TableHead>{t('admin.dashboard.value')}</TableHead>
                  <TableHead>{t('admin.dashboard.description')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalUsers')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalUsers?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>
                    {t('admin.dashboard.allRegisteredUsers')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.students')}</TableCell>
                  <TableCell>
                    {adminStatistics?.userBreakdown?.students?.toLocaleString() ||
                      0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.studentUsers')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.teachers')}</TableCell>
                  <TableCell>
                    {adminStatistics?.userBreakdown?.tutors?.toLocaleString() ||
                      0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.instructorUsers')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalCourses')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalCourses?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>
                    {t('admin.dashboard.allCoursesAvailable')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalRevenue')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalRevenue?.toLocaleString() || 0} VND
                  </TableCell>
                  <TableCell>{t('admin.dashboard.allTimeRevenue')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.revenueThisMonth')}</TableCell>
                  <TableCell>
                    {adminStatistics?.revenueThisMonth?.toLocaleString() || 0}{' '}
                    VND
                  </TableCell>
                  <TableCell>
                    {t('admin.dashboard.currentMonthRevenue')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalOrders')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalOrders?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.allOrdersPlaced')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.successfulOrders')}</TableCell>
                  <TableCell>
                    {adminStatistics?.successfulOrders?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>
                    {t('admin.dashboard.completedOrdersCount')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalClasses')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalClasses?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.allClasses')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.activeClasses')}</TableCell>
                  <TableCell>
                    {adminStatistics?.activeClasses?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.ongoingClasses')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalVideos')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalVideos?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.allVideoContent')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t('admin.dashboard.totalLessons')}</TableCell>
                  <TableCell>
                    {adminStatistics?.totalLessons?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>{t('admin.dashboard.allLessons')}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
