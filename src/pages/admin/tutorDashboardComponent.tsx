import { useMemo, useState, useEffect } from 'react'
import {
  Users,
  Activity,
  BookOpen,
  Calendar,
  Clock,
  Star,
  XCircle,
  CheckCircle2,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useTutorTeachingStatistics } from '@/hooks/useDashboardSummaryHooks'
import { getTutorProfile } from '@/services/api/tutorProfileApi'
import { useTranslation } from 'react-i18next'
import type { User } from '@/models/user'
import type { TutorProfileData } from '@/models/tutorProfile'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

interface TutorDashboardComponentProps {
  user: User
}

export default function TutorDashboardComponent({
  user,
}: TutorDashboardComponentProps) {
  const { t } = useTranslation()
  const [tutorProfile, setTutorProfile] = useState<TutorProfileData | null>(
    null
  )
  const [profileLoading, setProfileLoading] = useState(true)
  const [isApproved, setIsApproved] = useState(false)

  const { tutorStats, loading, error } = useTutorTeachingStatistics(
    user.userId,
    isApproved // Only fetch stats if profile is approved
  )

  // Check tutor profile approval status on mount
  useEffect(() => {
    const checkProfileStatus = async () => {
      try {
        setProfileLoading(true)
        const profileData = await getTutorProfile()

        if (profileData?.tutorProfileData) {
          setTutorProfile(profileData.tutorProfileData)
          const approved =
            profileData.tutorProfileData.submissionStatus === 'APPROVED'
          setIsApproved(approved)
        } else {
          // No profile found
        }
      } catch (err) {
        console.error('Error fetching tutor profile:', err)
        // Failed to load profile
      } finally {
        setProfileLoading(false)
      }
    }

    checkProfileStatus()
  }, [user.userId])

  // Chart data for Monthly Activity
  const monthlyActivityData = useMemo(
    () => ({
      labels: (tutorStats?.monthlyStats || []).map(
        item => `${t('tutorDashboard.month', 'Month')} ${item.month}`
      ),
      datasets: [
        {
          label: t('tutorDashboard.sessions', 'Buổi học'),
          data: (tutorStats?.monthlyStats || []).map(
            item => item.sessionsCompleted
          ),
          backgroundColor: 'rgba(136, 132, 216, 0.8)',
        },
        {
          label: t('tutorDashboard.hours', 'Giờ'),
          data: (tutorStats?.monthlyStats || []).map(
            item => item.hoursCompleted
          ),
          backgroundColor: 'rgba(130, 202, 157, 0.8)',
        },
      ],
    }),
    [tutorStats?.monthlyStats, t]
  )

  // Chart data for Session Status
  const sessionStatusData = useMemo(
    () => ({
      labels: [
        t('tutorDashboard.completed', 'Đã hoàn thành'),
        t('tutorDashboard.upcoming', 'Sắp tới'),
        t('tutorDashboard.cancelled', 'Đã hủy'),
      ],
      datasets: [
        {
          data: [
            tutorStats?.totalSessionsCompleted || 0,
            tutorStats?.totalSessionsUpcoming || 0,
            tutorStats?.totalSessionsCancelled || 0,
          ],
          backgroundColor: [
            'rgba(34, 197, 94, 0.8)', // Green
            'rgba(59, 130, 246, 0.8)', // Blue
            'rgba(239, 68, 68, 0.8)', // Red
          ],
          borderColor: [
            'rgb(34, 197, 94)',
            'rgb(59, 130, 246)',
            'rgb(239, 68, 68)',
          ],
          borderWidth: 1,
        },
      ],
    }),
    [tutorStats, t]
  )

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
  }

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  }

  if (profileLoading || loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              {t('tutorDashboard.title', 'Instructor Dashboard')}
            </h1>
            <p className="text-gray-600 mt-1">
              {t(
                'tutor.dashboard.subtitle',
                'Overview of your teaching performance'
              )}
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center py-12">
          <div className="text-lg">{t('tutorDashboard.loading', 'Đang tải dữ liệu...')}</div>
        </div>
      </div>
    )
  }

  // Show warning if profile is not approved
  if (!isApproved) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              {t('tutorDashboard.title', 'Instructor Dashboard')}
            </h1>
          </div>
        </div>
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-orange-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-orange-900 mb-2">
                  {t(
                    'tutorDashboard.profileNotApproved',
                    'Profile Approval Required'
                  )}
                </h3>
                <p className="text-orange-800">
                  {t(
                    'tutorDashboard.approvalMessage',
                    'Your profile needs to be approved to access the dashboard.'
                  )}
                </p>
                {tutorProfile?.submissionStatus && (
                  <p className="text-sm text-orange-700 mt-2">
                    {t('tutorDashboard.currentStatus', 'Current status')}:{' '}
                    <span className="font-semibold">
                      {tutorProfile.submissionStatus}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              {t('tutorDashboard.title', 'Instructor Dashboard')}
            </h1>
          </div>
        </div>
        <div className="flex justify-center items-center py-12">
          <div className="text-lg text-red-500">
            {t('tutorDashboard.errorLoading', 'Lỗi khi tải dữ liệu')}: {error}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="h-8 w-8 text-blue-600" />
            {t('tutorDashboard.title', 'Instructor Dashboard')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t('tutorDashboard.welcome', 'Welcome back')}, {user.firstName}{' '}
            {user.lastName}
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('tutorDashboard.totalStudents', 'Total Students')}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tutorStats?.totalStudents || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('tutorDashboard.enrolledStudents', 'Đã đăng ký trong tất cả các lớp')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('tutorDashboard.averageRating', 'Average Rating')}
            </CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tutorStats?.averageRating?.toFixed(1) || 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('tutorDashboard.studentFeedback', 'Dựa trên phản hồi của học viên')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('tutorDashboard.teachingHours', 'Teaching Hours')}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tutorStats?.totalTeachingHours?.toFixed(1) || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('tutorDashboard.hoursDelivered', 'Tổng số giờ đã dạy')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('tutorDashboard.activeClasses', 'Active Classes')}
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tutorStats?.activeClasses || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('tutorDashboard.ongoingCourses', 'Các khóa học đang diễn ra')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Session Stats & Charts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>
              {t('tutorDashboard.monthlyActivity', 'Monthly Activity')}
            </CardTitle>
            <CardDescription>
              {t('tutorDashboard.sessionsAndHours', 'Số buổi và giờ hoàn thành mỗi tháng')}
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              <Bar data={monthlyActivityData} options={barOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>
              {t('tutorDashboard.sessionStatus', 'Session Status Overview')}
            </CardTitle>
            <CardDescription>
              {t('tutorDashboard.statusDistribution', 'Phân bổ trạng thái buổi học')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] flex items-center justify-center">
              <Pie data={sessionStatusData} options={pieOptions} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              <div>
                <div className="flex items-center justify-center gap-1 font-medium text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  {t('tutorDashboard.completed', 'Completed')}
                </div>
                <div className="text-2xl font-bold">
                  {tutorStats?.totalSessionsCompleted || 0}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 font-medium text-blue-600">
                  <Calendar className="h-4 w-4" />
                  {t('tutorDashboard.upcoming', 'Upcoming')}
                </div>
                <div className="text-2xl font-bold">
                  {tutorStats?.totalSessionsUpcoming || 0}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 font-medium text-red-600">
                  <XCircle className="h-4 w-4" />
                  {t('tutorDashboard.cancelled', 'Cancelled')}
                </div>
                <div className="text-2xl font-bold">
                  {tutorStats?.totalSessionsCancelled || 0}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t('tutorDashboard.subjectPerformance', 'Subject Performance')}
          </CardTitle>
          <CardDescription>
            {t('tutorDashboard.classesPerSubject', 'Phân tích lớp học và buổi học theo môn')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tutorStats?.subjectStats?.map(subject => (
              <div key={subject.subjectId} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{subject.subjectName}</div>
                  <div className="text-sm text-muted-foreground">
                    {t('tutorDashboard.classesCount', {
                      count: subject.classCount,
                    })}{' '}
                    •{' '}
                    {t('tutorDashboard.sessionsCount', {
                      count: subject.sessionCount,
                    })}
                  </div>
                </div>
                <Progress
                  value={
                    (subject.sessionCount /
                      (tutorStats.totalSessionsCompleted +
                        tutorStats.totalSessionsUpcoming +
                        tutorStats.totalSessionsCancelled)) *
                    100
                  }
                  className="h-2"
                />
              </div>
            ))}
            {(!tutorStats?.subjectStats ||
              tutorStats.subjectStats.length === 0) && (
              <div className="text-center py-4 text-muted-foreground">
                {t('tutorDashboard.noSubjectData', 'No subject data available')}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
