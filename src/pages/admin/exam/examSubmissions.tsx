import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  CheckCircle,
  XCircle,
  ArrowLeft,
  FileText,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/useToast'
import {
  getExamAttempts,
  getExamSubmissionDetails,
} from '@/services/api/examApi'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import type { ExamAttempts, ExamSubmissionDetails } from '@/models/exam'

interface ExpandedRows {
  [key: number]: ExamSubmissionDetails | null
}

export default function ExamSubmissions() {
  const { examId, studentId } = useParams<{
    examId: string
    studentId: string
  }>()
  const navigate = useNavigate()
  const location = useLocation()
  const studentName = location.state?.studentName || 'Student'

  const [attemptsData, setAttemptsData] = useState<ExamAttempts | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandedRows, setExpandedRows] = useState<ExpandedRows>({})
  const [loadingSubmission, setLoadingSubmission] = useState<number | null>(
    null
  )
  const { toast } = useToast()

  useEffect(() => {
    if (examId && studentId) {
      fetchExamAttempts()
    }
  }, [examId, studentId])

  const fetchExamAttempts = async () => {
    try {
      setLoading(true)
      const data = await getExamAttempts(Number(examId), studentId!)
      setAttemptsData(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch exam attempts',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const toggleRow = async (submissionId: number) => {
    if (expandedRows[submissionId]) {
      // Collapse the row
      setExpandedRows(prev => ({
        ...prev,
        [submissionId]: null,
      }))
    } else {
      // Expand and fetch details
      try {
        setLoadingSubmission(submissionId)
        const details = await getExamSubmissionDetails(
          Number(examId),
          submissionId
        )
        setExpandedRows(prev => ({
          ...prev,
          [submissionId]: details,
        }))
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to fetch submission details',
          variant: 'destructive',
        })
      } finally {
        setLoadingSubmission(null)
      }
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    }
    return `${secs}s`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getScoreBadgeVariant = (
    score: number
  ): 'default' | 'secondary' | 'destructive' => {
    if (score >= 80) return 'default'
    if (score >= 60) return 'secondary'
    return 'destructive'
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <GlobalSkeletonLoader count={8} />
      </div>
    )
  }

  if (!attemptsData) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Attempts Found</h3>
            <p className="text-gray-600">Unable to load exam attempts</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/dashboard/tutor/exam/results/${examId}`)}
          className="h-9 w-9"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardList className="h-8 w-8 text-orange-600" />
            Student Submissions
          </h1>
          <p className="text-gray-600 mt-1">
            {studentName} - {attemptsData.examTitle}
          </p>
          <p className="text-sm text-gray-500">{attemptsData.lessonTitle}</p>
        </div>
      </div>

      {/* Attempts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-orange-600" />
            Attempt History - Total Attempts : {attemptsData.totalAttempts}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!attemptsData.attempts ||
          (attemptsData.attempts as unknown as Array<unknown>).length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No attempts found for this student
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="text-center">Attempt #</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                    <TableHead className="text-center hidden md:table-cell">
                      Correct Answers
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Submission Time
                    </TableHead>
                    <TableHead className="text-center hidden xl:table-cell">
                      Duration
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attemptsData.attempts.map((attempt, index) => (
                    <>
                      <TableRow
                        key={attempt.submissionId}
                        className="cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => toggleRow(attempt.submissionId)}
                      >
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            {loadingSubmission === attempt.submissionId ? (
                              <div className="h-4 w-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
                            ) : expandedRows[attempt.submissionId] ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="text-center font-medium">
                          {attemptsData.attempts.length - index}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={getScoreBadgeVariant(attempt.score)}
                            className="font-semibold"
                          >
                            {attempt.score}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center hidden md:table-cell">
                          <span className="font-medium">
                            {attempt.correctAnswers}/{attempt.totalQuestions}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar className="h-4 w-4" />
                            {formatDate(attempt.submittedAt)}
                          </div>
                        </TableCell>
                        <TableCell className="text-center hidden xl:table-cell">
                          <Badge variant="secondary">
                            {formatDuration(attempt.durationSeconds)}
                          </Badge>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Row - Answers Detail */}
                      {expandedRows[attempt.submissionId] && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-gray-50 p-0">
                            <div className="p-6 space-y-4">
                              <h4 className="font-semibold text-base mb-4 text-gray-800">
                                Answer Details
                              </h4>
                              <div className="space-y-3">
                                {expandedRows[
                                  attempt.submissionId
                                ]?.answers.map((answer, answerIndex) => (
                                  <div
                                    key={answer.quizId}
                                    className="border rounded-lg p-4 bg-white hover:shadow-sm transition-shadow"
                                  >
                                    <div className="flex items-start justify-between mb-3">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-gray-700">
                                          Question {answerIndex + 1}
                                        </span>
                                        {answer.isCorrect ? (
                                          <CheckCircle className="h-4 w-4 text-green-600" />
                                        ) : (
                                          <XCircle className="h-4 w-4 text-red-500" />
                                        )}
                                      </div>
                                      <Badge
                                        variant="outline"
                                        className={`text-xs ${
                                          answer.isCorrect
                                            ? 'text-green-700 border-green-300'
                                            : 'text-red-700 border-red-300'
                                        }`}
                                      >
                                        {answer.isCorrect
                                          ? 'Correct'
                                          : 'Incorrect'}
                                      </Badge>
                                    </div>

                                    <div className="space-y-3">
                                      <div className="flex gap-6">
                                        <div className="flex-1">
                                          <p className="text-xs text-gray-500 mb-1">
                                            Student Answer
                                          </p>
                                          <p className="text-sm text-gray-900 font-medium">
                                            {answer.studentAnswer}
                                          </p>
                                        </div>
                                        <div className="flex-1">
                                          <p className="text-xs text-gray-500 mb-1">
                                            Correct Answer
                                          </p>
                                          <p className="text-sm text-gray-900 font-medium">
                                            {answer.correctAnswer}
                                          </p>
                                        </div>
                                      </div>

                                      {answer.explanation && (
                                        <div className="pt-3 border-t border-gray-100">
                                          <p className="text-xs text-gray-500 mb-1">
                                            Explanation
                                          </p>
                                          <p className="text-sm text-gray-600">
                                            {answer.explanation}
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
