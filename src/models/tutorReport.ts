// Attendance information for a student
export interface AttendanceInfo {
  totalSessions: number
  presentCount: number
  absentCount: number
  attendanceRate: number
}

// Attendance summary for the entire class
export interface AttendanceSummary {
  totalSessions: number
  averagePresent: number
  averageAbsent: number
}

// Detailed exam information for a specific student
export interface StudentExamDetail {
  studentId: string
  studentName: string
  studentEmail: string
  submitted: boolean
  bestScore: number | null
  submissionCount: number
  attendanceInfo: AttendanceInfo
}

// Teacher view of class exam with statistics and student details
export interface TeacherClassExamResponse {
  examId: number
  lessonId: number
  lessonTitle: string
  examTitle: string
  status: string
  totalStudents: number
  submittedCount: number
  notSubmittedCount: number
  averageScore: number | null
  attendanceSummary: AttendanceSummary
  studentDetails: StudentExamDetail[]
}

// Student-specific exam list item
export interface StudentExamListItemResponse {
  examId: number
  lessonId: number
  lessonTitle: string
  examTitle: string
  status: string
  submitted: boolean
  bestScore: number | null
  submissionCount: number
}
