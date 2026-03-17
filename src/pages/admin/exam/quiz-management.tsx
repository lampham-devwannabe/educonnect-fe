import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Upload,
  SlidersHorizontal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/useToast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getQuizzByExamId,
  getExamById,
  deleteQuizz,
} from '@/services/api/examApi'
import { examMessages } from '@/constants/const'
import QuizFormModal from '@/components/QuizFormModal'
import ImportQuizModal from '@/components/ImportModal'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Exam, Quiz } from '@/models/exam'

export default function QuizManagement() {
  const { examId } = useParams<{ examId: string }>()
  const navigate = useNavigate()
  const [exam, setExam] = useState<Exam | null>(null)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [isQuizFormOpen, setIsQuizFormOpen] = useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [quizToDelete, setQuizToDelete] = useState<number | null>(null)
  const { toast } = useToast()

  // Pagination states
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  // Sort states
  const [sortBy, setSortBy] = useState('orderNo')
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    if (examId) {
      fetchExamAndQuizzes()
    }
  }, [examId, page, size, sortBy, direction])

  const fetchExamAndQuizzes = async () => {
    try {
      setLoading(true)
      const [examData, quizzesData] = await Promise.all([
        getExamById(Number(examId)),
        getQuizzByExamId(Number(examId), page, size, sortBy, direction),
      ])
      setExam(examData)
      setQuizzes(quizzesData.content)
      setTotalPages(quizzesData.totalPages)
      setTotalElements(quizzesData.totalElements)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchQuizzes = async () => {
    try {
      const data = await getQuizzByExamId(
        Number(examId),
        page,
        size,
        sortBy,
        direction
      )
      setQuizzes(data.content)
      setTotalPages(data.totalPages)
      setTotalElements(data.totalElements)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch quizzes',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = (quizId: number) => {
    setQuizToDelete(quizId)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!quizToDelete) return

    try {
      await deleteQuizz(Number(examId), quizToDelete)
      toast({
        title: 'Success',
        description: examMessages.QUIZ_DELETE_SUCCESS,
      })
      fetchQuizzes()
      setDeleteDialogOpen(false)
      setQuizToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete quiz',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = (quiz: Quiz) => {
    setSelectedQuiz(quiz)
    setIsQuizFormOpen(true)
  }

  const handleBack = () => {
    navigate(-1)
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleSizeChange = (newSize: string) => {
    setSize(Number(newSize))
    setPage(0) // Reset to first page when changing size
  }

  const handleSortChange = (newSort: string) => {
    setSortBy(newSort)
    setPage(0) // Reset to first page when changing sort
  }

  const handleDirectionChange = (newDirection: string) => {
    setDirection(newDirection as 'asc' | 'desc')
    setPage(0) // Reset to first page when changing direction
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 md:py-8">
        <GlobalSkeletonLoader count={5} />
      </div>
    )
  }

  if (!exam) {
    return (
      <div className="container mx-auto px-4 py-6 md:py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Exam not found</p>
            <Button onClick={handleBack} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold">Quiz Management</h1>
            <p className="text-muted-foreground mt-1">
              Exam #{exam.examId} - {exam.field}
            </p>
          </div>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold">{totalElements}</p>
                <p className="text-sm text-muted-foreground">Total Questions</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold">{exam.field}</p>
                <p className="text-sm text-muted-foreground">Field</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold">
                  {exam.status}
                </h1>
                <p className="text-sm text-muted-foreground mt-2">Status</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quiz List */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle className="text-xl">Questions</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={() => setIsImportModalOpen(true)}
                className="w-full sm:w-auto"
              >
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Button>
              <Button
                onClick={() => {
                  setSelectedQuiz(null)
                  setIsQuizFormOpen(true)
                }}
                className="w-full sm:w-auto"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Question
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters and Sort */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2 flex-1">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Display:</span>
                <Select
                  value={size.toString()}
                  onValueChange={handleSizeChange}
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 items</SelectItem>
                    <SelectItem value="10">10 items</SelectItem>
                    <SelectItem value="20">20 items</SelectItem>
                    <SelectItem value="50">50 items</SelectItem>
                    <SelectItem value="100">100 items</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm font-medium">Sort by:</span>
                <Select value={sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="orderNo">Order No</SelectItem>
                    <SelectItem value="text">Question Text</SelectItem>
                    <SelectItem value="type">Type</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm font-medium">Order:</span>
                <Select value={direction} onValueChange={handleDirectionChange}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">Ascending</SelectItem>
                    <SelectItem value="desc">Descending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {quizzes.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground mb-4">
                  No questions found. Create your first question!
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button
                    onClick={() => setIsImportModalOpen(true)}
                    variant="outline"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Import Questions
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedQuiz(null)
                      setIsQuizFormOpen(true)
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Question
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {quizzes.map((quiz, index) => (
                    <Card key={quiz.quizId} className="border-2">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          {/* Question Header */}
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="outline" className="font-mono">
                                  Q{page * size + index + 1}
                                </Badge>
                                <Badge variant="outline">
                                  Order: {quiz.orderNo}
                                </Badge>
                                <Badge variant="outline">
                                  {quiz.type.replace('_', ' ')}
                                </Badge>
                                {quiz.validAnswer && (
                                  <Badge variant="outline">
                                    Answer: {quiz.validAnswer}
                                  </Badge>
                                )}
                              </div>
                              <p className="font-medium text-base md:text-lg">
                                {quiz.text}
                              </p>
                            </div>
                            <div className="flex gap-2 sm:flex-shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(quiz)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                <span className="hidden sm:inline">Edit</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(quiz.quizId)}
                                className="text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                <span className="hidden sm:inline">Delete</span>
                              </Button>
                            </div>
                          </div>

                          {/* Options */}
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">
                              Options:
                            </p>
                            <div className="grid grid-cols-1 gap-2">
                              {quiz.options.map((option, optIndex) => (
                                <div
                                  key={option.optionId}
                                  className={`p-3 md:p-4 rounded-lg border-2 transition-colors ${
                                    option.isCorrect
                                      ? 'bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-700'
                                      : 'bg-gray-50 border-gray-200 dark:bg-gray-900 dark:border-gray-700'
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white dark:bg-gray-800 border-2 flex items-center justify-center text-sm font-medium">
                                      {String.fromCharCode(65 + optIndex)}
                                    </span>
                                    <div className="flex-1 flex items-start justify-between gap-2">
                                      <span className="break-words">
                                        {option.text}
                                      </span>
                                      {option.isCorrect && (
                                        <Badge
                                          variant="default"
                                          className="bg-green-600 shrink-0"
                                        >
                                          ✓ Correct
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Explanation */}
                          {quiz.explanation && (
                            <div className="p-3 md:p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                              <p className="font-medium text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                                <svg
                                  className="w-5 h-5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                Explanation
                              </p>
                              <p className="text-blue-800 dark:text-blue-200 break-words">
                                {quiz.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                    <p className="text-sm text-muted-foreground">
                      Showing {page * size + 1} to{' '}
                      {Math.min((page + 1) * size, totalElements)} of{' '}
                      {totalElements} questions
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 0}
                      >
                        Previous
                      </Button>
                      <div className="flex gap-1 max-w-[300px] overflow-x-auto">
                        {Array.from(
                          { length: Math.min(totalPages, 5) },
                          (_, i) => {
                            let pageNumber: number
                            if (totalPages <= 5) {
                              pageNumber = i
                            } else if (page < 3) {
                              pageNumber = i
                            } else if (page > totalPages - 4) {
                              pageNumber = totalPages - 5 + i
                            } else {
                              pageNumber = page - 2 + i
                            }

                            return (
                              <Button
                                key={pageNumber}
                                variant={
                                  page === pageNumber ? 'default' : 'outline'
                                }
                                size="sm"
                                onClick={() => handlePageChange(pageNumber)}
                                className="w-10"
                              >
                                {pageNumber + 1}
                              </Button>
                            )
                          }
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages - 1}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <QuizFormModal
        isOpen={isQuizFormOpen}
        onClose={() => {
          setIsQuizFormOpen(false)
          setSelectedQuiz(null)
        }}
        quiz={selectedQuiz}
        examId={Number(examId)}
        nextOrderNo={totalElements + 1}
        onSuccess={fetchQuizzes}
      />

      <ImportQuizModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        examId={Number(examId)}
        onSuccess={fetchQuizzes}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              {examMessages.CONFIRM_DELETE}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setQuizToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
