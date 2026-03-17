import type { User, UserShortInfo } from './user'

export interface SlotData {
  slotNumber: number
  slotName: string
  timeRange: string
  isAvailable: boolean
  isBooked: boolean
  sessionId: number | null
  classId: number | null
  sessionNumber: number | null
  hasException: boolean | null
  exceptionReason: string | null
  hasScheduleChange: boolean | null
  scheduleChangeInfo: ScheduleChangeInfo | null
  slotStatus: 'AVAILABLE' | 'BOOKED' | 'EXCEPTION' | 'MOVED_TO'
}
export interface ScheduleChangeInfo {
  scheduleChangeId: number
  oldDate: string
  newDate: string
  newSlot: number
  content: string
  isOldDate: boolean
  changeDirection: string
}

export interface DayData {
  dayOfWeek: number
  dayName: string
  date: string
  isWorkDay: boolean
  slots: SlotData[]
}

export interface AvailabilityData {
  userId: string
  tutorName: string
  startDate: string
  endDate: string
  days: DayData[]
}

export interface SessionData {
  id: number
  sessionDate: string
  slotNumber: number
  sessionNumber: number
  topic: string
  meetingJoinUrl: string
  meetingStartUrl: string
  meetingPassword: string
  meetingId: string
}

export interface CourseData {
  id: number
  name: string
}

export interface ClassData {
  id: number
  tutor: UserShortInfo
  course: CourseData
  startDate: string
  endDate: string
  maxStudents: number
  currentStudents: number
  title: string
  description: string
  sessions: SessionData[]
}

export interface ScheduleChange {
  id: number
  sessionId: number
  sessionInfo?: string
  oldDate: string
  newDate: string
  newSlot: number
  content: string
  status: string
  tutorId: string
  className: string
  tutorName?: string
  tutorEmail?: string
}
export interface ApproveScheduleChangeRequest {
  approved: boolean
  rejectionReason: string
}

export interface ClassDataWithNewTutor extends Omit<ClassData, 'tutor'> {
  tutor: User
}

export interface StudentSchedule {
  sessionId: number
  classId: number
  className: string
  courseName: string
  tutorName: string
  sessionDate: string
  slotNumber: number
  sessionNumber: number
  topic: string
  meetingJoinUrl: string
  meetingPassword: string
  notes: string
  hasScheduleChange: boolean
  originalDate: string
  originalSlot: number
  newDate: string
  newSlot: number
}

export interface SesionDataForTrialClass {
  sessionId: number
  sessionNumber: number
  topic: string
  sessionDate: string
  dayOfWeek: string
  slotNumber: number
  timeRange: string
}

export interface MeetUrlResponse {
  meetingId: string
  joinUrl: string
  startUrl: string
  topic: string
  startTime: string
  password: string
}
