import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/providers/AuthProvider'
import { useUserRole } from '@/redux/hook'
import PublicLayout from '@/layouts/publicLayout'
import AuthLayout from '@/layouts/authLayout'
import AdminLayout from '@/layouts/adminLayout'
import LearningLayout from '@/layouts/learningLayout'
import { ExamplePage } from './pages/test'
import VerifyEmail from './pages/public/auth/verifyEmail'
import StudentClassesPage from './pages/public/learning/studentClassesPage'
import ScrollToTop from '@/components/ScrollToTop'
import { lazyWithRetryBackoff } from '@/utils/lazyWithRetry'

import WishlistCourses from './components/wishlistCourses'

const Home = lazy(() => import('@/pages/public/homePage'))
const Login = lazy(() => import('@/pages/auth/login'))
const Register = lazy(() => import('@/pages/auth/register'))
const NotFound = lazy(() => import('@/pages/notFound'))
const Unauthorized = lazy(() => import('@/pages/unauthorized'))

// Lazy loaded auth pages
const ForgotPassword = lazy(() => import('@/pages/auth/forgotPassword'))
const ResetPassword = lazy(() => import('@/pages/auth/resetPassword'))

// Lazy loaded profile
const Profile = lazy(() => import('@/pages/public/profile'))
const PreferencesPage = lazy(
  () => import('@/pages/public/preferences/preferencesPage')
)

// Lazy loaded public pages
const TutorDetails = lazyWithRetryBackoff(
  () => import('@/pages/public/tutor/tutorDetails')
)
const AllTutor = lazyWithRetryBackoff(
  () => import('@/pages/public/tutor/tutorList')
)
const LearningHub = lazy(() => import('@/pages/public/learning/schedule'))
const LessonVideo = lazy(() => import('@/pages/public/video/lessonVideo'))
const ProgressManagement = lazy(
  () => import('@/pages/public/progress/ProgressManagement')
)
const AboutUs = lazy(() => import('@/pages/public/AboutUs'))
const BecomeTutor = lazy(() => import('@/pages/public/BecomeTutor'))
const ContactUs = lazy(() => import('@/pages/public/ContactUs'))

// Lazy loaded syllabus pages
const SyllabusView = lazy(
  () => import('@/pages/public/syllabus/syllabusDetails')
)
const SyllabusPublicList = lazy(
  () => import('@/pages/public/syllabus/syllabusList')
)

// Lazy loaded admin pages
const Dashboard = lazyWithRetryBackoff(
  () => import('@/pages/admin/mainDashboard')
)
const UserManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/user/userManagement')
)
const AddUserForm = lazyWithRetryBackoff(
  () => import('@/pages/admin/user/addNewUser')
)

// Lazy loaded admin syllabus
const SyllabusList = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/indexSyllabus')
)
const EditSyllabus = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/updateSyllabus')
)
const CreateSyllabus = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/CreateSyllabus')
)
const SyllabusDetail = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/syllabusDetail')
)
const LessonDetail = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/lessonDetail')
)
const LessonForm = lazyWithRetryBackoff(
  () => import('@/pages/admin/syllabus/lessonForm')
)

const AvailabilitySettings = lazy(
  () => import('@/pages/admin/schedule/AddAvailableSlot')
)
const AddClassSchedule = lazy(
  () => import('@/pages/admin/schedule/addClassSchedule')
)

// Lazy loaded admin subjects
const SubjectManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/subject/indexSubject')
)

const SubjectDetail = lazyWithRetryBackoff(
  () => import('@/pages/admin/subject/subjectDetail')
)
const VideoManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/video/videoManagement')
)

// Lazy loaded admin tags
const TagManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/tag/indexTag')
)
const CreateTag = lazyWithRetryBackoff(
  () => import('@/pages/admin/tag/createTag')
)
const UpdateTag = lazyWithRetryBackoff(
  () => import('@/pages/admin/tag/updateTag')
)

// Lazy loaded admin course pages
const CourseManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/course/indexCourse')
)
const CourseDetail = lazyWithRetryBackoff(
  () => import('@/pages/admin/course/courseDetail')
)
const CourseForm = lazyWithRetryBackoff(
  () => import('@/pages/admin/course/courseForm')
)

// Lazy loaded exception and verification pages
const TutorExceptions = lazy(
  () => import('@/pages/admin/exception-tutor/exceptionTutor')
)
const AdminExceptions = lazy(
  () => import('@/pages/admin/exception-admin/adminException')
)
const TutorProfile = lazy(
  () => import('@/pages/admin/profile-tutor/tutorProfile')
)
const TutorVerification = lazy(
  () => import('@/pages/admin/verification/detail')
)
const VerificationList = lazy(() => import('@/pages/admin/verification/index'))

// Lazy loaded payment pages
const SuccessPayment = lazy(() => import('@/pages/public/payment/success'))
const CancelPayment = lazy(() => import('@/pages/public/payment/cancel'))

// Lazy loaded exam and quiz pages
const ExamManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/exam/exam')
)
const QuizManagement = lazyWithRetryBackoff(
  () => import('@/pages/admin/exam/quiz-management')
)
const ExamResults = lazyWithRetryBackoff(
  () => import('@/pages/admin/exam/examResults')
)
const ExamSubmissions = lazyWithRetryBackoff(
  () => import('@/pages/admin/exam/examSubmissions')
)

// Lazy loaded schedule change pages
const AdminScheduleChanges = lazy(
  () => import('@/pages/admin/schedule-change-admin/adminScheduleChange')
)

// Lazy loaded booking page
const PublicBooking = lazy(() => import('@/pages/public/booking/PublicBooking'))
const StudentExamList = lazy(
  () => import('@/pages/public/exam/StudentExamList')
)
const StudentExamTaking = lazy(
  () => import('@/pages/public/exam/StudentExamTaking')
)

// Lazy loaded course pages
const CourseDetails = lazyWithRetryBackoff(
  () => import('@/pages/public/course/courseDetails')
)
const CourseTutor = lazyWithRetryBackoff(
  () => import('@/pages/admin/course-tutor/courseTutor')
)
const CourseDetailsTutor = lazyWithRetryBackoff(
  () => import('@/pages/admin/course-tutor/courseDetailsTutor')
)
const CourseLessonsWithDiscussion = lazyWithRetryBackoff(
  () => import('@/pages/admin/course-tutor/courseLessonsWithDiscussion')
)
const CourseList = lazyWithRetryBackoff(
  () => import('@/pages/public/course/courseList')
)
const CoursesByTutor = lazy(
  () => import('@/pages/public/course/coursesByTutor')
)

// Lazy loaded class pages
const ClassDetails = lazy(
  () => import('@/pages/admin/class-tutor/classDetails')
)
// const ClassDetailsForStudent = lazy(
//   () => import('@/pages/public/class/classDetails')
// )
const ClassDetailView = lazy(() => import('@/pages/public/class/classDetail'))
const CoursePlayerView = lazy(
  () => import('@/pages/public/course/coursePlayer')
)
const ClassAttendancePage = lazy(
  () => import('@/pages/admin/class-tutor/classAttendance')
)
const ClassList = lazyWithRetryBackoff(
  () => import('@/pages/admin/class-tutor/classList')
)

// Lazy loaded booking pages
const BookingList = lazyWithRetryBackoff(
  () => import('@/pages/admin/booking-admin/bookingList')
)
const BookingDetail = lazyWithRetryBackoff(
  () => import('@/pages/admin/booking-admin/bookingDetails')
)
const PaymentListPage = lazy(() => import('@/pages/public/payment/paymentList'))

const ClassExamReports = lazyWithRetryBackoff(
  () => import('@/pages/tutor/classExamReports')
)
const TutorBookingRequests = lazyWithRetryBackoff(
  () => import('@/pages/tutor/tutorBookingRequests')
)
const TutorMonthlyDashboard = lazyWithRetryBackoff(
  () => import('@/pages/admin/tutor-monthly/tutorMonthlyDashboard')
)

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
  </div>
)

const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode
  allowedRoles: string[]
}) => {
  const { isAuthenticated, isLoading, emailVerified } = useAuth()
  const location = useLocation()
  const { userInfo } = useUserRole()

  if (isLoading) {
    return <LoadingFallback />
  }

  // If no roles are specified, it's a public route - no auth required
  if (!allowedRoles || allowedRoles.length === 0) {
    return <>{children}</>
  }

  // For protected routes, check authentication
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check if user has required role
  if (!allowedRoles.includes(userInfo?.roleName || '')) {
    return <Unauthorized />
  }

  // ✅ Block unverified TUTOR from accessing dashboard routes
  if (
    userInfo?.roleName === 'TUTOR' &&
    !emailVerified &&
    location.pathname.startsWith('/dashboard')
  ) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

const publicRoutes = [
  { path: '/', element: <Home /> },
  { path: '/tutor/:id', element: <TutorDetails /> },
  { path: '/tutors', element: <AllTutor /> },
  {
    path: '/syllabus/:id',
    element: <SyllabusView />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/syllabus',
    element: <SyllabusPublicList />,
    allowedRoles: ['TUTOR', 'STUDENT'],
  },
  {
    path: '/profile',
    element: <Profile />,
    allowedRoles: ['TUTOR', 'STUDENT', 'ADMIN', 'STAFF'],
  },
  {
    path: '/preferences',
    element: <PreferencesPage />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/my-learnings',
    element: <LearningHub />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/lessons/video/:videoId',
    element: <LessonVideo />,
    allowedRoles: ['STUDENT'],
  },

  { path: '/payments/success', element: <SuccessPayment /> },
  { path: '/payments/cancel', element: <CancelPayment /> },
  {
    path: '/booking/:courseId',
    element: <PublicBooking />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/course/:id',
    element: <CourseDetails />,
  },

  {
    path: '/courses',
    element: <CourseList />,
  },
  {
    path: '/courses/tutor/:tutorId',
    element: <CoursesByTutor />,
  },
  {
    path: '/test',
    element: <ExamplePage />,
  },
  {
    path: '/learning/exams',
    element: <StudentExamList />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/learning/exams/:examId',
    element: <StudentExamTaking />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/learning/classes',
    element: <StudentClassesPage />,
    allowedRoles: ['STUDENT'],
  },
  {
    element: <PaymentListPage />,
  },
  {
    path: '/about',
    element: <AboutUs />,
  },
  {
    path: '/become-tutor',
    element: <BecomeTutor />,
  },
  {
    path: '/contact',
    element: <ContactUs />,
  },
  {
    path: '/wishlist',
    element: <WishlistCourses />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/class/:classId',
    element: <ClassDetailView />,
    allowedRoles: ['STUDENT'],
  },
  {
    path: '/course/:enrollmentId/learn',
    element: <CoursePlayerView />,
    allowedRoles: ['STUDENT'],
  },
]

const learningRoutes = [
  {
    path: '/progress/:enrollmentId',
    element: <ProgressManagement />,
    allowedRoles: ['STUDENT'],
  },
]

const authRoutes = [
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    path: '/verify-email',
    element: <VerifyEmail />,
  },
]

const adminRoutes = [
  {
    path: '/dashboard',
    element: <Dashboard />,
    allowedRoles: ['ADMIN', 'STAFF', 'TUTOR'],
  },
  {
    path: '/dashboard/user',
    element: <UserManagement />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/user/add',
    element: <AddUserForm />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },

  {
    path: '/dashboard/syllabus',
    element: <SyllabusList />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/syllabus/create',
    element: <CreateSyllabus />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/syllabus/edit/:id',
    element: <EditSyllabus />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/syllabus/view/:id',
    element: <SyllabusDetail />,
    allowedRoles: ['ADMIN', 'STAFF', 'TUTOR'],
  },
  {
    path: '/dashboard/lesson/:id',
    element: <LessonDetail />,
    allowedRoles: ['ADMIN', 'STAFF', 'TUTOR'],
  },
  {
    path: '/dashboard/lesson/create/:moduleId',
    element: <LessonForm />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/lesson/edit/:lessonId',
    element: <LessonForm />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    allowedRoles: ['ADMIN', 'STAFF'],
  },

  {
    path: '/dashboard/available',
    element: <AvailabilitySettings />,
    allowedRoles: ['ADMIN', 'TUTOR'],
  },
  {
    path: '/dashboard/class-register',
    element: <AddClassSchedule />,
    allowedRoles: ['ADMIN', 'TUTOR'],
  },
  {
    path: '/dashboard/subjects',
    element: <SubjectManagement />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },

  {
    path: '/dashboard/subjects/view/:id',
    element: <SubjectDetail />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tags',
    element: <TagManagement />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tags/create',
    element: <CreateTag />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tags/update/:tagId',
    element: <UpdateTag />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tutor-exceptions',
    element: <TutorExceptions />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/admin-exceptions',
    element: <AdminExceptions />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tutor-profile',
    element: <TutorProfile />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/videos',
    element: <VideoManagement />,
    allowedRoles: ['ADMIN', 'STAFF', 'TUTOR'],
  },
  {
    path: '/dashboard/verification',
    element: <VerificationList />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/verification/:processId',
    element: <TutorVerification />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tutor/lesson/exam/:id',
    element: <ExamManagement />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/tutor/lesson/exam/quizzes/:examId',
    element: <QuizManagement />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/tutor/exam/results/:examId',
    element: <ExamResults />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/tutor/exams/:examId/submissions/:studentId',
    element: <ExamSubmissions />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/schedule-changes',
    element: <AdminScheduleChanges />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/courses/tutor',
    element: <CourseTutor />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/courses/tutor/:id',
    element: <CourseDetailsTutor />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/courses/tutor/:id/lessons',
    element: <CourseLessonsWithDiscussion />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/courses',
    element: <CourseManagement />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/course/create',
    element: <CourseForm />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/course/edit/:id',
    element: <CourseForm />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/course/:id',
    element: <CourseDetail />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tutor/class/:classId',
    element: <ClassDetails />,
    allowedRoles: ['ADMIN', 'TUTOR'],
  },
  {
    path: '/dashboard/tutor/class/:classId/attendance',
    element: <ClassAttendancePage />,
  },
  {
    path: '/dashboard/tutor/class/:classId/reports',
    element: <ClassExamReports />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/admin/bookings',
    element: <BookingList />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/admin/bookings/:id',
    element: <BookingDetail />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
  {
    path: '/dashboard/tutor/class/list',
    element: <ClassList />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/tutor/booking-requests',
    element: <TutorBookingRequests />,
    allowedRoles: ['TUTOR'],
  },
  {
    path: '/dashboard/tutor-monthly-stats',
    element: <TutorMonthlyDashboard />,
    allowedRoles: ['ADMIN', 'STAFF'],
  },
]

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ScrollToTop />
      <Routes>
        {publicRoutes?.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute allowedRoles={route.allowedRoles || []}>
                <PublicLayout>{route.element}</PublicLayout>
              </ProtectedRoute>
            }
          />
        ))}

        {learningRoutes?.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute allowedRoles={route.allowedRoles || []}>
                <LearningLayout>{route.element}</LearningLayout>
              </ProtectedRoute>
            }
          />
        ))}

        {authRoutes?.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={<AuthLayout>{route.element}</AuthLayout>}
          />
        ))}

        {adminRoutes?.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute allowedRoles={route.allowedRoles || []}>
                <AdminLayout>{route.element}</AdminLayout>
              </ProtectedRoute>
            }
          />
        ))}

        <Route
          path="/dashboard/*"
          element={
            <AdminLayout>
              <NotFound />
            </AdminLayout>
          }
        />
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFound />
            </PublicLayout>
          }
        />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
