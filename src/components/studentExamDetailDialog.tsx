import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { CheckCircle2, XCircle } from 'lucide-react'
import { getStudentExamListInClass } from '@/services/api/tutorApi'
import type { StudentExamListItemResponse } from '@/models/tutorReport'

interface StudentExamDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  classId: number
  studentId: string
  studentName: string
}

const StudentExamDetailDialog = ({
  open,
  onOpenChange,
  classId,
  studentId,
  studentName,
}: StudentExamDetailDialogProps) => {
  const [exams, setExams] = useState<StudentExamListItemResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (open) {
      fetchStudentExams()
    }
  }, [open, classId, studentId])

  const fetchStudentExams = async () => {
    try {
      setLoading(true)
      setError(false)
      const data = await getStudentExamListInClass(classId, studentId, 0, 50)
      setExams(data?.content || [])
    } catch (err) {
      console.error('Error fetching student exams:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Exam History for {studentName}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>Failed to load exam data</p>
          </div>
        ) : exams.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No exams found for this student</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lesson</TableHead>
                <TableHead>Exam</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-center">Submissions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exams.map(exam => (
                <TableRow key={exam.examId}>
                  <TableCell className="font-medium">
                    {exam.lessonTitle}
                  </TableCell>
                  <TableCell>{exam.examTitle}</TableCell>
                  <TableCell className="text-center">
                    {exam.submitted ? (
                      <Badge className="bg-green-500 hover:bg-green-600">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Submitted
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-gray-500">
                        <XCircle className="h-3 w-3 mr-1" />
                        Not Submitted
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center font-semibold">
                    {exam.bestScore !== null ? (
                      <span className="text-blue-600">
                        {exam.bestScore.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    {exam.submissionCount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default StudentExamDetailDialog
