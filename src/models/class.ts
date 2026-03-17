import type { UserShortInfo } from './user'

export interface StudentInClass {
  enrollmentId: number
  student: UserShortInfo
  enrolledAt: string
  notes: string
  hasJoined: boolean
}
export interface Class {
  enrollmentId: number
  enrolledAt: string
  hasJoined: boolean
  classId: number
  classTitle: string
  startDate: string
  endDate: string
  currentStudents: number
  maxStudents: number
  tutorId: string
  tutorName: string
  tutorAvatar: string
  courseId: number
  courseName: string
}
export interface ClassListResponse {
  id: number
  course: {
    id: number
    name: string
  }
  startDate: string
  endDate: string
  maxStudents: number
  currentStudents: number
  title: string
  description: string
}
export interface ClassAttendance {
  attendanceId: number
  sessionId: number
  enrollmentId: number
  studentName: string
  attended: boolean
  notes: string
}
export interface ClassAttendanceRequest {
  sessionId: number
  enrollmentId: number
  attended: boolean
  notes: string
}
export interface StudentClassAttendance {
  id: number
  attended: boolean
  notes: string
  sessionId: number
  sessionDate: string
  sessionNumber: number
  topic: string
  startTime: string
  endTime: string
  enrollmentId: number
  studentId: string
  studentName: string
  classId: number
  className: string
}
