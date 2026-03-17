import type { Course } from '@/models/course'

export interface BookingRequest {
  courseId: number
  groupType: 'INDIVIDUAL' | 'GROUP'
  registrationType: 'REGULAR' | 'TRIAL'
  lessons: number
  memberIds: string[]
  weeklySchedules: {
    dayOfWeek: number
    slotNumbers: number[]
  }[]
}

export interface BookingResponse {
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  registrationType: 'REGULAR' | 'TRIAL'
  totalAmount: number
  scheduledDescription?: string
  course: Course
  orders: {
    id: number
    name: string
    status: string
    price: number
    tutor: string
  }[]
  members?: {
    userId: string
    role: string
    status: string
  }[]
}

export interface JoinBookingRequest {
  classId: number
  lessons: number
}

export interface JoinBookingResponse {
  id: number
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  registeredEnrollmentType: 'REGULAR' | 'TRIAL'
  price: number
  totalAmount: number
  scheduledDescription?: string
}

export interface JoinableClass {
  id: number
  title: string
  currentStudents: number
  maxStudents: number
  sessionsLeft: number
}

export interface CourseBookingInfo {
  alreadyJoined: boolean
  joinedClassId: number
  joinableClasses: JoinableClass[]
}

export interface BookingListResponse {
  id: number
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  registrationType: 'REGULAR' | 'TRIAL'
  groupType: 'INDIVIDUAL' | 'GROUP'
  totalAmount: number
  scheduleDescription: string
  courseName: string
  memberCount: number
  pendingMemberCount: number
  hasUnpaidTransactions: boolean
  createdAt: string
  createdBy: string
}
export interface BookingDetails {
  booking: {
    id: number
    bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
    registrationType: 'REGULAR' | 'TRIAL'
    groupType: 'INDIVIDUAL' | 'GROUP'
    totalAmount: number
    scheduleDescription: string
    course: {
      id: number
      name: string
      type: 'ONLINE' | 'SELF_PACED'
      status: 'PLANNED' | 'ONGOING' | 'INACTIVE'
      price: number
      combo: true
    }
    members: [
      {
        userId: 'string'
        name?: 'string'
        role: 'string'
        status: 'APPROVED' | 'WAITING' | 'REJECTED'
      },
    ]
  }
  bookingOwnerUserId: 'string'
  bookingOwner: {
    userId: 'string'
    role: 'string'
    status: 'APPROVED' | 'WAITING' | 'REJECTED'
  }
  memberCount: number
  waitingMemberCount: number
  approvedMemberCount: number
  rejectedMemberCount: number
  rejectedMembers: [
    {
      userId: 'string'
      role: 'string'
      status: 'APPROVED' | 'WAITING' | 'REJECTED'
    },
  ]
  totalAmount: number
  isPaid: boolean
  transactions: [
    {
      reference: string
      gateway: string
      status: string
      amount: number
      occurredAt: string
    },
  ]
  createdAt: string
  updatedAt: string
  createdBy: string
  lastModifiedBy: string
}
export interface StudentBookingListResponse {
  id: number
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  myStatus: 'APPROVED' | 'WAITING' | 'REJECTED'
  registrationType: 'REGULAR' | 'TRIAL'
  groupType: 'INDIVIDUAL' | 'GROUP'
  amount: number
  courseId: number
  courseName: string
  scheduleDescription: string
  currentMemberCount: number
  isPaymentRequired: boolean
  hasPaid: boolean
  bookingDate: string
}

export interface TrialLessonResponse {
  id: number
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  registrationType: 'REGULAR' | 'TRIAL'
  groupType: 'INDIVIDUAL' | 'GROUP'
  totalAmount: number
  scheduleDescription: string
  course: {
    id: number
    name: string
    type: 'ONLINE' | 'SELF_PACED'
    status: 'PLANNED' | 'ONGOING' | 'INACTIVE'
    price: number
    combo: boolean
  }
  members: [
    {
      userId: string
      role: string
      status: 'APPROVED' | 'WAITING' | 'REJECTED'
    },
  ]
}

export interface TutorBookingRequest {
  id: number
  bookingStatus: 'REJECTED' | 'PENDING' | 'APPROVED' | 'PAID'
  registrationType: 'REGULAR' | 'TRIAL'
  groupType: 'INDIVIDUAL' | 'GROUP'
  totalAmount: number
  scheduleDescription: string
  course: {
    id: number
    name: string
    type: 'ONLINE' | 'SELF_PACED'
    status: 'PLANNED' | 'ONGOING' | 'INACTIVE'
    price: number
    combo: boolean
  }
  members: [
    {
      userId: string
      name: string
      role: string
      status: 'APPROVED' | 'WAITING' | 'REJECTED'
    },
  ]
}
