import type { TutorByCourse } from './tutorProfile'
import type { Syllabus } from '@/models/syllabus'

export interface Course {
  id: number
  name: string
  price: number | null
  isCombo: boolean | null
  status: string
  type: string
  description: string | null
  syllabusId?: number
  totalEnrolled: number
  pictureUrl?: string
  totalLessons: number
  tutor?: {
    avatar: string | null
    firstName: string
    lastName: string
    tutorProfileId: number
    UserId: string
    username: string
  }
}

export interface CreateCourseRequest {
  name: string
  price?: number
  isCombo?: boolean
  status: string
  type: string
  description?: string
  syllabusId?: number
  tutorId: string
  pictureUrl?: string
  totalLessons?: number
}

export interface UpdateCourseRequest {
  name?: string
  price?: number
  isCombo?: boolean
  status?: string
  type?: string
  description?: string
  syllabusId?: number
  tutorId?: string
  pictureUrl?: string
  totalLessons?: number
}

export interface CourseSummary {
  id: number
  name: string
  pictureUrl?: string
  type?:string
}

export interface CourseDetails {
  id: number
  name: string
  price: number | null
  isCombo: boolean | null
  status: string
  type: string
  description: string | null
  tutor: TutorByCourse
  syllabus: Syllabus
  totalEnrolled: number
  pictureUrl?: string
  totalLessons: number
  isDeleted?: boolean
}

export interface TopCourse {
  id: number
  name: string
  price: number
  pictureUrl: string | null
  type: 'ONLINE' | 'SELF_PACED'
  totalLessons: 0
  tutorName: string
  tutorAvatar: string
  tutorRating: number
  paidBookingsCount: number
  reviewsCount: number
  averageRating: number
}
export interface MyCourse {
  id: number
  name: string
  pictureUrl: string | null
  progressPercentage: number
  completedLessons: number
  totalLessons: number
  classId: number | null
  latestLesson: {
    lessonId: number
    title: string
  }
}

export interface CourseSummary {
  courseId: number
  courseName: string
  averageRating: number
  totalReviews: number
  fiveStarCount: number
  fourStarCount: number
  threeStarCount: number
  twoStarCount: number
  oneStarCount: number
  fiveStarPercentage: number
  fourStarPercentage: number
  threeStarPercentage: number
  twoStarPercentage: number
  oneStarPercentage: number
  recentReviews: [
    {
      id: number
      studentId: string
      studentName: string
      studentAvatar: string
      courseId: number
      courseName: string
      rating: number
      content: string
      createdAt: string
      modifiedAt: string
      createdBy: string
      modifiedBy: string
    },
  ]
}
export interface CourseReview {
  id: number
  studentId: string
  studentName: string
  studentAvatar: string
  courseId: number
  courseName: string
  rating: number
  content: string
  createdAt: string
  modifiedAt: string
  createdBy: string
  modifiedBy: string
}
