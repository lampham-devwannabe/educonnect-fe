import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'
import { TrendingUp } from 'lucide-react'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card'
import { useAdminStatistics } from '../hooks/useDashboardSummaryHooks'
import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export function Charts() {
  const { adminStatistics } = useAdminStatistics()
  const { t } = useTranslation()

  // Chart data for Monthly Revenue
  const monthlyRevenueData = useMemo(
    () => ({
      labels: (adminStatistics?.monthlyRevenue || []).map(
        item => `${item.month}/${item.year}`
      ),
      datasets: [
        {
          label: t('admin.dashboard.revenue'),
          data: (adminStatistics?.monthlyRevenue || []).map(
            item => item.revenue
          ),
          backgroundColor: 'rgba(249, 115, 22, 0.8)', // Orange-500
          borderColor: 'rgb(249, 115, 22)',
          borderWidth: 1,
          borderRadius: 5,
        },
      ],
    }),
    [adminStatistics?.monthlyRevenue, t]
  )

  // Chart data for Course Breakdown
  const courseBreakdownData = useMemo(
    () => ({
      labels: [
        t('admin.dashboard.ongoing'),
        t('admin.dashboard.planned'),
        t('admin.dashboard.inactive'),
        t('admin.dashboard.combo'),
        t('admin.dashboard.single'),
      ],
      datasets: [
        {
          label: t('admin.dashboard.courses'),
          data: adminStatistics
            ? [
                adminStatistics.courseBreakdown.ongoingCourses,
                adminStatistics.courseBreakdown.plannedCourses,
                adminStatistics.courseBreakdown.inactiveCourses,
                adminStatistics.courseBreakdown.comboCourses,
                adminStatistics.courseBreakdown.singleCourses,
              ]
            : [],
          backgroundColor: [
            'rgba(249, 115, 22, 0.8)', // Orange-500 for Ongoing
            'rgba(168, 85, 247, 0.8)', // Purple-500 for Planned
            'rgba(34, 197, 94, 0.8)', // Green-500 for Inactive
            'rgba(59, 130, 246, 0.8)', // Blue-500 for Combo
            'rgba(239, 68, 68, 0.8)', // Red-500 for Single
          ],
          borderColor: [
            'rgb(249, 115, 22)',
            'rgb(168, 85, 247)',
            'rgb(34, 197, 94)',
            'rgb(59, 130, 246)',
            'rgb(239, 68, 68)',
          ],
          borderWidth: 1,
        },
      ],
    }),
    [adminStatistics, t]
  )

  // Chart data for User Breakdown
  const userBreakdownData = useMemo(
    () => ({
      labels: [
        t('admin.dashboard.students'),
        t('admin.dashboard.teachers'),
        t('admin.dashboard.admins'),
      ],
      datasets: [
        {
          data: adminStatistics
            ? [
                adminStatistics.userBreakdown.students,
                adminStatistics.userBreakdown.tutors,
                adminStatistics.userBreakdown.admins,
              ]
            : [],
          backgroundColor: [
            'rgba(249, 115, 22, 0.8)', // Orange-500 for Students
            'rgba(168, 85, 247, 0.8)', // Purple-500 for Teachers
            'rgba(34, 197, 94, 0.8)', // Green-500 for Admins
          ],
          borderColor: [
            'rgb(249, 115, 22)',
            'rgb(168, 85, 247)',
            'rgb(34, 197, 94)',
          ],
          borderWidth: 2,
        },
      ],
    }),
    [adminStatistics, t]
  )

  // Chart options
  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        callbacks: {
          title: (context: any) => {
            return context[0].label
          },
          label: (context: any) => {
            return `${t('admin.dashboard.revenue')}: ${context.parsed.y.toLocaleString()} VND`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(249, 115, 22, 0.1)', // Subtle orange grid
        },
        ticks: {
          callback: (value: any) => `${value.toLocaleString()} VND`,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  const stackedBarChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: {
          display: false,
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        grid: {
          color: 'rgba(249, 115, 22, 0.1)', // Subtle orange grid
        },
      },
    },
  }

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        callbacks: {
          label: (context: any) => {
            const label = context.label || ''
            const value = context.parsed || 0
            const total = context.dataset.data.reduce(
              (a: number, b: number) => a + b,
              0
            )
            const percentage =
              total > 0 ? ((value / total) * 100).toFixed(1) : 0
            return `${label}: ${value.toLocaleString()} (${percentage}%)`
          },
        },
      },
    },
  }

  return (
    <div className="chart-wrapper">
      <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {/* Monthly Revenue Card */}
        <Card className="w-full">
          <CardHeader className="space-y-0 pb-2">
            <CardDescription>
              {t('admin.dashboard.monthlyRevenue')}
            </CardDescription>
            <CardTitle className="text-4xl tabular-nums">
              {adminStatistics?.revenueThisMonth?.toLocaleString() || 0} VND
              <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">
                {' '}
                {t('admin.dashboard.thisMonth')}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <Bar data={monthlyRevenueData} options={barChartOptions} />
            </div>
          </CardContent>
          <CardFooter className="flex-col items-start gap-1">
            <CardDescription>
              {t('admin.dashboard.revenueOverTime')}
            </CardDescription>
            <CardDescription>
              {t('admin.dashboard.monthlyRevenueTrends')}
            </CardDescription>
          </CardFooter>
        </Card>

        {/* Course Breakdown Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('admin.dashboard.courseBreakdown')}</CardTitle>
            <CardDescription>
              {t('admin.dashboard.courseTypesDistribution')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <Bar
                data={courseBreakdownData}
                options={stackedBarChartOptions}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2 text-sm">
            <div className="flex gap-2 font-medium leading-none">
              {t('admin.dashboard.courseStatistics')}{' '}
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="leading-none text-muted-foreground">
              {t('admin.dashboard.breakdownOfCourseTypes')}
            </div>
          </CardFooter>
        </Card>

        {/* User Breakdown Card */}
        <Card className="w-full">
          <CardHeader className="items-center pb-0">
            <CardTitle>{t('admin.dashboard.userBreakdown')}</CardTitle>
            <CardDescription>
              {t('admin.dashboard.userTypesDistribution')}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pb-0">
            <div className="mx-auto aspect-square max-h-[250px]">
              <Pie data={userBreakdownData} options={pieChartOptions} />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm">
            <div className="flex items-center gap-2 font-medium leading-none">
              {t('admin.dashboard.userDistribution')}{' '}
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="leading-none text-muted-foreground">
              {t('admin.dashboard.typesOfUsers')}
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
