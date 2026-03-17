// Types
export interface TutorTag {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  id: number
  nameVi: string
  nameEn: string
}

export interface TutorSubject {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  subjectId: number
  nameVi: string
  nameEn: string
}

export interface ReviewedBy {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  userId: string
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber: string
  address: string
  dob: string
  avatar: string
  loginType: string
  role: {
    id: number
    name: string
  }
}

export interface TutorProfileData {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  id: number
  bioEn: string
  bioVi: string
  experience: string
  hourlyRate: number
  currencyCode: string
  submissionStatus:
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'REVISION_REQUIRED'
  descEn: string
  descVi: string
  rejectionReason?: string
  lastReject?: string
  videoLink?: string
  studentCount: number
  reviewCount: number
  rating: number
  reviewedBy?: ReviewedBy
  reviewedAt?: string
  tags: TutorTag[]
  subjects: TutorSubject[]
}
export interface TutorProfileComment {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  commentId: number
  processId: number
  documentId: number
  commentType:
  | 'GENERAL'
  | 'DOCUMENT_ISSUE'
  | 'PROFILE_ISSUE'
  | 'APPROVAL_NOTE'
  | 'REJECTION_REASON'
  | 'REVISION_REASON'
  comment: string
  isVisibleToTutor: boolean
}

export interface TutorDocument {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  id: number
  type: 'CV' | 'CERTIFICATE'
  fileName: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  rejectionReason?: string
  uploadedAt: string
  verifiedAt?: string
  verifiedBy?: ReviewedBy
}

export interface TutorProfileResponse {
  code: number
  message: string
  result: TutorProfileData
}

export interface TutorDocumentResponse {
  code: number
  message: string
  result: TutorDocument
}

export interface UpdateTutorProfileRequest {
  experience: string
  subjects: number[]
  tags: number[]
  hourlyRate: number
  currencyCode: string
  bio: string
  desc: string
}

export interface TutorData {
  id: string
  name: string
  headline: string
  avatarUrl: string | null
  teachingStyle: string[] | []
  rating?: number
  studentsCount?: number
  numberReviews?: number
  totalLessons?: string
  bio?: string
}
export interface TutorDetails {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  id: number
  bioEn: string
  bioVi: string
  experience: string
  subjects: SubjectTutor[]
  hourlyRate: number
  currencyCode: string
  submissionStatus: string
  descEn: string
  descVi: string
  rejectionReason: string
  videoLink: string
  studentCount: number
  reviewCount: number
  rating: number
  reviewedAt: string
  tags: TagTutor[]
  userId: string
  username: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  address: string
  dob: string
  avatar: string
  tutorProfileId?: string
}

export interface SearchTutorRequest {
  sessionId: string
  userId?: string
  query: string
  subject: string
  level: string[]
  rating: number
  lowestPrice: number
  highestPrice: number
  availabilities: Array<{
    day: string
    start: number
    end: number
  }>
  styles: string[]
  page: number
  size: number
}

export interface SearchTutorResponse {
  tutors: TutorData[]
  pagination: {
    page: number
    size: number
    totalElements: number
    totalPages: number
  }
  timeTaken: number
  query: string
  filters: string[]
}

export interface SubjectTutor {
  subjectId: number
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  name: string
  nameVi: string
  nameEn: string
}

export interface TagTutor {
  createdBy: string
  createdAt: string
  modifiedBy: string
  modifiedAt: string
  isDeleted: boolean
  id: number
  nameVi: string
  nameEn: string
}

export interface TutorByCourse {
  avatar: string
  firstName: string
  lastName: string
  tutorProfileId: number
  userId: string
  username: string
}

export interface TopTutors {
  id: number
  tutorName: string | null
  avatar: string | null
  hourlyRate: number
  currencyCode: string
  rating: number
  studentCount: number
  reviewCount: number
}

export interface TutorShortInfo {
  id: number
  tutorName: string | null
  avatar: string | null
  hourlyRate: number
  email?: string
}
