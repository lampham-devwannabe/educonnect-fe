import type { PaginatedResponse } from '@/models/paging'
import axios from '@/services/axios'
import type {
  Exam,
  ExamAttempts,
  ExamInforForTeacher,
  ExamResult,
  ExamShortInfo,
  ExamStatistics,
  ExamSubmissionDetails,
  ExamSubmissionResult,
  Quiz,
  QuizRequest,
} from '@/models/exam'

export interface ExamSubmissionPayload {
  startedAt: string
  answers: {
    quizId: number
    answer: string
  }[]
}

export async function getExamById(examId: number): Promise<Exam> {
  try {
    const response = await axios.get(`/exams/${examId}`)
    if (response.data.code === 1000) {
      return response.data.result as Exam
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exam by ID:', error)
    throw error
  }
}

export async function createExam(
  lessonId: number,
  status: string,
  field: string,
  tutorClassId: number
): Promise<Exam> {
  try {
    const response = await axios.post('/exams', {
      lessonId,
      status,
      field,
      tutorClassId,
    })
    if (response.data.code === 1000) {
      return response.data.result as Exam
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating exam:', error)
    throw error
  }
}

export async function updateExam(
  id: number,
  lessonId: number,
  status: string,
  field: string,
  tutorClassId: number
): Promise<Exam> {
  try {
    const response = await axios.put(`/exams/${id}`, {
      lessonId,
      status,
      field,
      tutorClassId,
    })
    if (response.data.code === 1000) {
      return response.data.result as Exam
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating exam:', error)
    throw error
  }
}

export async function deleteExam(id: number): Promise<boolean> {
  try {
    const response = await axios.delete(`/exams/${id}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error creating exam:', error)
    throw error
  }
}

export async function getExamsByLessonId(
  lessonId: number
): Promise<PaginatedResponse<Exam>> {
  try {
    const response = await axios.get(`/exams/lessons/${lessonId}`)
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<Exam>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exams by lesson ID:', error)
    throw error
  }
}
//--------------- quizz----------------------//

export async function getQuizzByExamId(
  examId: number,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'orderNo',
  direction: string = 'asc'
): Promise<PaginatedResponse<Quiz>> {
  try {
    const response = await axios.get(`/exams/${examId}/quizzes`, {
      params: {
        page,
        size,
        sortBy,
        direction,
      },
    })
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<Quiz>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching quizz by exam ID:', error)
    throw error
  }
}
export async function createQuiz(quizRequest: QuizRequest): Promise<Quiz> {
  try {
    const response = await axios.post(`/exams/${quizRequest.examId}/quizzes`, {
      examId: quizRequest.examId,
      text: quizRequest.text,
      orderNo: quizRequest.orderNo,
      type: quizRequest.type,
      validAnswer: quizRequest.validAnswer,
      explanation: quizRequest.explanation,
      options: quizRequest.options,
    })
    if (response.data.code === 1000) {
      return response.data.result as Quiz
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating quizz:', error)
    throw error
  }
}

export async function updateQuiz(
  quizId: number,
  examId: number,
  quizRequest: QuizRequest
): Promise<Quiz> {
  try {
    const response = await axios.put(`/exams/${examId}/quizzes/${quizId}`, {
      examId: quizRequest.examId,
      text: quizRequest.text,
      orderNo: quizRequest.orderNo,
      type: quizRequest.type,
      validAnswer: quizRequest.validAnswer,
      explanation: quizRequest.explanation,
      options: quizRequest.options,
    })
    if (response.data.code === 1000) {
      return response.data.result as Quiz
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error updating quizz:', error)
    throw error
  }
}

export async function deleteQuizz(
  examId: number,
  quizId: number
): Promise<boolean> {
  try {
    const response = await axios.delete(`/exams/${examId}/quizzes/${quizId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error deleting quizz:', error)
    throw error
  }
}
export async function getImportTemplate(): Promise<Blob> {
  try {
    const response = await axios.get(`/exams/quizzes/template`, {
      responseType: 'blob',
    })
    return response.data as Blob
  } catch (error) {
    console.error('Error fetching import template:', error)
    throw error
  }
}
export async function importExams(
  examId: number,
  Mode: string,
  file: File
): Promise<boolean> {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await axios.post(
      `/exams/${examId}/quizzes/import?mode=${Mode}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error importing exams:', error)
    throw error
  }
}
export async function getQuizById(
  examId: number,
  quizId: number
): Promise<Quiz> {
  try {
    const response = await axios.get(`/exams/${examId}/quizzes/${quizId}`)
    if (response.data.code === 1000) {
      return response.data.result as Quiz
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching quiz by ID:', error)
    throw error
  }
}

//============== do exam student ===================//
export async function getExamList(
  classId: number,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ExamShortInfo>> {
  try {
    const response = await axios.get(
      `/student/exams?classId=${classId}&page=${page}&size=${size}`
    )
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<ExamShortInfo>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exams:', error)
    throw error
  }
}
export async function getExamDetailsForStudent(examId: number): Promise<Exam> {
  try {
    const response = await axios.get(`/student/exams/${examId}`)
    if (response.data.code === 1000) {
      return response.data.result as Exam
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exam details:', error)
    throw error
  }
}
export async function submitExam(
  examId: number,
  payload: ExamSubmissionPayload
): Promise<ExamSubmissionResult> {
  try {
    const response = await axios.post(`/student/exams/${examId}/submit`, {
      ...payload,
    })
    if (response.data.code === 1000) {
      return response.data.result as ExamSubmissionResult
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error submitting exam:', error)
    throw error
  }
}

//-------------- tutor exam management ------------------//
export async function getExamsForTutor(examId: number): Promise<ExamResult> {
  try {
    const response = await axios.get(`/tutor/exams/${examId}/results`)
    if (response.data.code === 1000) {
      return response.data.result as ExamResult
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exams for tutor:', error)
    throw error
  }
}
export async function getExamStatistics(
  examId: number
): Promise<ExamStatistics> {
  try {
    const response = await axios.get(`/tutor/exams/${examId}/statistics`)
    if (response.data.code === 1000) {
      return response.data.result as ExamStatistics
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exam statistics:', error)
    throw error
  }
}
export async function getExamAttempts(
  examId: number,
  studentId: string
): Promise<ExamAttempts> {
  try {
    const response = await axios.get(
      `/tutor/exams/${examId}/attempts?studentId=${studentId}`
    )
    if (response.data.code === 1000) {
      return response.data.result as ExamAttempts
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exam attempts:', error)
    throw error
  }
}
export async function getExamSubmissionDetails(
  examId: number,
  submissionId: number
): Promise<ExamSubmissionDetails> {
  try {
    const response = await axios.get(
      `/tutor/exams/${examId}/attempts/${submissionId}`
    )
    if (response.data.code === 1000) {
      return response.data.result as ExamSubmissionDetails
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exam submission details:', error)
    throw error
  }
}
export async function getExamByClassForTutor(
  classId: number,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ExamInforForTeacher>> {
  try {
    const response = await axios.get(
      `/tutor/exams/class/${classId}?page=${page}&size=${size}`
    )
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<ExamInforForTeacher>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching exams for tutor:', error)
    throw error
  }
}
