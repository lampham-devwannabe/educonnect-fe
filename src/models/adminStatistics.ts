export interface AdminStatistics {
  totalUsers: number
  userBreakdown: {
    students: number
    tutors: number
    admins: number
    verifiedUsers: number
    unverifiedUsers: number
  }
  newUsersThisMonth: number
  activeUsersThisMonth: number
  totalCourses: number
  courseBreakdown: {
    ongoingCourses: number
    plannedCourses: number
    inactiveCourses: number
    comboCourses: number
    singleCourses: number
  }
  newCoursesThisMonth: number
  totalRevenue: number
  revenueThisMonth: number
  revenueThisYear: number
  monthlyRevenue: Array<{
    year: number
    month: number
    revenue: number
    orderCount: number
  }>
  totalOrders: number
  successfulOrders: number
  pendingOrders: number
  failedOrders: number
  averageOrderValue: number
  totalVideos: number
  totalLessons: number
  totalExams: number
  contentBreakdown: {
    readyVideos: number
    processingVideos: number
    failedVideos: number
    publishedLessons: number
    draftLessons: number
    activeExams: number
  }
  totalClasses: number
  activeClasses: number
  completedClasses: number
  totalEnrollments: number
  averageClassSize: number
  totalSessions: number
}

export interface TutorTeachingStatistics {
  tutorId: string
  tutorName: string
  totalClasses: number
  activeClasses: number
  completedClasses: number
  totalStudents: number
  averageRating: number
  totalSessionsCompleted: number
  totalSessionsUpcoming: number
  totalSessionsCancelled: number
  totalTeachingHours: number
  monthlyStats: Array<{
    year: number
    month: number
    sessionsCompleted: number
    hoursCompleted: number
    studentsEnrolled: number
  }>
  subjectStats: Array<{
    subjectId: number
    subjectName: string
    classCount: number
    sessionCount: number
    totalHours: number
  }>
  firstSessionDate: string
  lastSessionDate: string
  nextSessionDate: string
}

export interface AdminStatisticsSummary {
  [key: string]: any // As per API, it's additional props
}

// Tutor Monthly Statistics Models

export interface TutorMonthlySummaryItem {
  id: number
  tutorId: string
  tutorName: string
  teachingHours: number
  sessionsCompleted: number
  monthlyRevenue: number
}

export interface TutorMonthlySummaryResponse {
  totalPages: number
  totalElements: number
  pageable: {
    unpaged: boolean
    pageNumber: number
    paged: boolean
    pageSize: number
    offset: number
    sort: {
      unsorted: boolean
      sorted: boolean
      empty: boolean
    }
  }
  numberOfElements: number
  size: number
  content: TutorMonthlySummaryItem[]
  number: number
  sort: {
    unsorted: boolean
    sorted: boolean
    empty: boolean
  }
  first: boolean
  last: boolean
  empty: boolean
}

export interface TopTutorInfo {
  tutorId: string
  tutorName: string
  teachingHours: number
  sessionsCompleted: number
  studentsTaught: number
}

export interface TutorMonthlyDashboard {
  year: number
  month: number
  totalActiveTutors: number
  totalTeachingHours: number
  totalSessionsCompleted: number
  topTutorsByHours: TopTutorInfo[]
  topTutorsBySessions: TopTutorInfo[]
  topTutorsByStudents: TopTutorInfo[]
  hoursGrowthPercentage: number
  sessionsGrowthPercentage: number
  tutorsGrowthPercentage: number
}

export interface SubjectBreakdown {
  subjectId: number
  subjectName: string
  teachingHours: number
  sessionsCompleted: number
  classesCount: number
}

export interface ClassStats {
  classId: number
  classTitle: string
  teachingHours: number
  sessionsCompleted: number
  enrolledStudents: number
}

export interface SessionInfo {
  sessionId: number
  startTime: string
  endTime: string
  durationHours: number
  topic: string
}

export interface TutorMonthlyDetail {
  id: number
  tutorId: string
  tutorName: string
  tutorEmail: string
  teachingHours: number
  sessionsCompleted: number
  onlineCourseStudents: number
  selfPacedCourseStudents: number
  monthlyRevenue: number
  onlineRevenue: number
  selfPacedRevenue: number
  averageHourlyRate: number
  subjectBreakdown: SubjectBreakdown[]
  classStats: ClassStats[]
  hoursChangeFromLastMonth: number
  revenueChangeFromLastMonth: number
  sessions: SessionInfo[]
}
