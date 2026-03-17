import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Eye, FileText, BarChart } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { getExamsByLessonId, deleteExam } from '@/services/api/examApi'
import { examConstants, examMessages } from '@/constants/const'
import ExamFormModal from '@/components/ExamFormModal'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import type { Exam } from '@/models/exam'

export default function ExamManagement() {
  const { id } = useParams<{ id: string }>()
  const lessonId = Number(id)
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetchExams()
  }, [lessonId])

  const fetchExams = async () => {
    try {
      setLoading(true)
      const data = await getExamsByLessonId(lessonId)
      setExams(data.content)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch exams',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (examId: number) => {
    if (!confirm(examMessages.CONFIRM_DELETE)) return

    try {
      await deleteExam(examId)
      toast({
        title: 'Success',
        description: examMessages.DELETE_SUCCESS,
      })
      fetchExams()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete exam',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = (exam: Exam) => {
    setSelectedExam(exam)
    setIsFormModalOpen(true)
  }

  const handleManageQuizzes = (examId: number) => {
    navigate(`/dashboard/tutor/lesson/exam/quizzes/${examId}`)
  }

  const handleViewResults = (examId: number) => {
    navigate(`/dashboard/tutor/exam/results/${examId}`)
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      [examConstants.STATUS.PUBLISHED]: 'default',
      [examConstants.STATUS.DRAFT]: 'secondary',
      [examConstants.STATUS.ARCHIVED]: 'destructive',
    }
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-orange-600" />
            Exam Management
          </h1>
          <p className="text-gray-600 mt-1">Manage exams for this lesson</p>
        </div>
        <Button
          onClick={() => {
            setSelectedExam(null)
            setIsFormModalOpen(true)
          }}
          className="bg-orange-600 hover:bg-orange-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Exam
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <GlobalSkeletonLoader count={5} />
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">ID</TableHead>
                      <TableHead>Field</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Quizzes
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exams.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          No exams found. Create your first exam!
                        </TableCell>
                      </TableRow>
                    ) : (
                      exams.map(exam => (
                        <TableRow key={exam.examId}>
                          <TableCell className="font-medium">
                            {exam.examId}
                          </TableCell>
                          <TableCell>{exam.field}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {getStatusBadge(exam.status)}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {exam.quizzes?.length || 0} questions
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleManageQuizzes(exam.examId)}
                                className="h-8 w-8"
                                title="Manage Quizzes"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleViewResults(exam.examId)}
                                className="h-8 w-8 text-green-600 hover:text-green-700"
                                title="View Results"
                              >
                                <BarChart className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(exam)}
                                className="h-8 w-8"
                                title="Edit Exam"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(exam.examId)}
                                className="h-8 w-8 text-destructive"
                                title="Delete Exam"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ExamFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false)
          setSelectedExam(null)
        }}
        exam={selectedExam}
        lessonId={lessonId}
        tutorClassId={lessonId}
        onSuccess={fetchExams}
      />
    </div>
  )
}
