export interface CreateTutorRatingRequest {
  tutorId: string
  rating: number
  content?: string
}

export interface UpdateTutorRatingRequest {
  rating?: number
  content?: string
}

export interface TutorRatingDTO {
  ratingId: number
  tutorId: string
  tutorName: string
  tutorAvatar: string
  studentId: string
  studentName: string
  studentAvatar: string
  rating: number
  content: string
  createdAt: string
  modifiedAt: string | null
  createdBy: string
  modifiedBy: string | null
}

export interface TutorRatingSummaryDTO {
  tutorId: string
  tutorName: string
  averageRating: number
  totalRatings: number
  fiveStarCount: number
  fiveStarPercentage: number
  fourStarCount: number
  fourStarPercentage: number
  threeStarCount: number
  threeStarPercentage: number
  twoStarCount: number
  twoStarPercentage: number
  oneStarCount: number
  oneStarPercentage: number
  recentRatings: TutorRatingDTO[]
}
