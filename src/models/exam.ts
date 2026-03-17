export interface Exam {
  examId: number
  lessonId: number
  status: string
  field: string
  tutorClassId: number
  quizzes: Quiz[]
}

export interface Quiz {
  quizId: number
  examId: number
  text: string
  orderNo: number
  type: string
  validAnswer: string
  explanation: string
  options: QuizOption[]
}

export interface QuizOption {
  optionId: number
  quizId: number
  text: string
  isCorrect: boolean
}

export interface QuizRequest {
  examId: number
  text: string
  orderNo: number
  type: string
  validAnswer: string
  explanation: string
  options: {
    quizId: number
    text: string
    isCorrect: boolean
  }[]
}

export interface ExamShortInfo {
  examId: number
  lessonId: number
  lessonTitle: string
  examTitle: string
  status: string
  submitted: boolean
  bestScore: number | null
  submissionCount: number
}
export interface ExamResult {
  examId: number
  examTitle: string
  lessonTile: string
  totalSubmissions: number
  results: {
    submissionId: number
    studentId: number
    studentName: string
    score: number
    totalQuestions: number
    correctAnswers: number
    submissionAt: string
    durationSeconds: string
    answers: {
      quizId: number
      studentAnswer: string
      correctAnswer: string
      isCorrect: boolean
      explanation: string
    }[]
  }[]
}

export interface ExamSubmissionResult {
  submissionId: number
  score: number
  totalQuestions: number
  correctAnswers: number
  submittedAt: string
  durationSeconds: number
  answers: ExamSubmissionAnswer[]
}

export interface ExamSubmissionAnswer {
  quizId: number
  studentAnswer: string
  correctAnswer: string
  isCorrect: boolean
  explanation: string
}

export interface ExamStatistics {
  examId: number
  examTitle: string
  lessonTitle: string
  lessonId: number
  totalSubmissions: number
  totalStudents: number
  studentStatistics: [
    {
      studentId: string
      studentName: string
      attemptCount: number
      bestScore: number
      averageScore: number
      lastAttemptAt: string
      firstAttemptAt: string
    },
  ]
}

export interface ExamAttempts {
  examId: number
  examTitle: string
  lessonTitle: string
  totalAttempts: number
  attempts: [
    {
      submissionId: number
      studentId: string
      studentName: string
      score: number
      totalQuestions: number
      correctAnswers: number
      submittedAt: string
      durationSeconds: number
    },
  ]
}
export interface ExamSubmissionDetails {
  submissionId: number
  studentId: string
  studentName: string
  score: number
  totalQuestions: number
  correctAnswers: number
  submittedAt: string
  durationSeconds: number
  answers: [
    {
      quizId: number
      studentAnswer: string
      correctAnswer: string
      isCorrect: boolean
      explanation: string
    },
  ]
}
export interface ExamInforForTeacher {
  examId: number
  lessonId: number
  lessonTitle: string
  examTitle: string
  status: string
  totalStudents: number
  submittedCount: number
  notSubmittedCount: number
  averageScore: number
  attendanceSummary: {
    totalSessions: number
    averagePresent: number
    averageAbsent: number
  }
  studentDetails: [
    {
      studentId: string
      studentName: string
      studentEmail: string
      submitted: boolean
      bestScore: number
      submissionCount: number
      attendanceInfo: {
        totalSessions: number
        presentCount: number
        absentCount: number
        attendanceRate: number
      }
    },
  ]
}
