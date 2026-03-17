import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  TrendingUp,
  FileText,
  ChevronDown,
  ChevronUp,
  User,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import StudentExamDetailDialog from '@/components/studentExamDetailDialog'
import { getTeacherClassExamReports } from '@/services/api/tutorApi'
import type { TeacherClassExamResponse } from '@/models/tutorReport'

const ClassExamReports = () => {
  const { classId } = useParams<{ classId: string }>()
  const navigate = useNavigate()

  const [reports, setReports] = useState<TeacherClassExamResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [expandedExams, setExpandedExams] = useState<Set<number>>(new Set())
  const [selectedStudent, setSelectedStudent] = useState<{
    id: string
    name: string
  } | null>(null)

  useEffect(() => {
    if (classId) {
      fetchReports()
    }
  }, [classId])

  const fetchReports = async () => {
    try {
      setLoading(true)
      setError(false)
      const data = await getTeacherClassExamReports(Number(classId), 0, 50)
      setReports(data?.content || [])
    } catch (err) {
      console.error('Error fetching reports:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  const toggleExam = (examId: number) => {
    const newExpanded = new Set(expandedExams)
    if (newExpanded.has(examId)) {
      newExpanded.delete(examId)
    } else {
      newExpanded.add(examId)
    }
    setExpandedExams(newExpanded)
  }

  const handleViewStudentDetail = (studentId: string, studentName: string) => {
    setSelectedStudent({ id: studentId, name: studentName })
  }

  // Calculate overall stats
  const overallStats =
    reports.length > 0
      ? {
          totalExams: reports.length,
          avgAttendance:
            reports.reduce(
              (sum, r) => sum + r.attendanceSummary.averagePresent,
              0
            ) / reports.length,
          avgScore:
            reports
              .filter(r => r.averageScore !== null)
              .reduce((sum, r) => sum + (r.averageScore || 0), 0) /
            reports.filter(r => r.averageScore !== null).length,
        }
      : null

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">Failed to load exam reports</p>
            <Button onClick={fetchReports}>Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <h1 className="text-3xl font-bold">Class Exam Reports</h1>
          </div>
        </div>

        {/* Overall Stats */}
        {overallStats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Exams</p>
                    <p className="text-2xl font-bold">
                      {overallStats.totalExams}
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Avg Attendance
                    </p>
                    <p className="text-2xl font-bold">
                      {overallStats.avgAttendance.toFixed(1)}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Score</p>
                    <p className="text-2xl font-bold">
                      {isNaN(overallStats.avgScore)
                        ? 'N/A'
                        : overallStats.avgScore.toFixed(1)}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Exams List */}
        {reports.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Exams Found</h3>
              <p className="text-muted-foreground">
                This class doesn't have any exams yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reports.map(exam => {
              const isExpanded = expandedExams.has(exam.examId)
              const submissionRate =
                (exam.submittedCount / exam.totalStudents) * 100

              return (
                <Card key={exam.examId}>
                  <Collapsible
                    open={isExpanded}
                    onOpenChange={() => toggleExam(exam.examId)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">
                            {exam.examTitle}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mb-3">
                            {exam.lessonTitle}
                          </p>

                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">
                                {exam.submittedCount}/{exam.totalStudents}{' '}
                                Submitted
                              </Badge>
                              <Progress
                                value={submissionRate}
                                className="w-20 h-2"
                              />
                            </div>

                            {exam.averageScore !== null && (
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  Avg Score:
                                </span>
                                <Badge className="bg-blue-500">
                                  {exam.averageScore.toFixed(1)}
                                </Badge>
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">
                                Attendance:
                              </span>
                              <span className="font-medium">
                                {exam.attendanceSummary.averagePresent}/
                                {exam.attendanceSummary.totalSessions} sessions
                              </span>
                            </div>
                          </div>
                        </div>

                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="gap-2">
                            {isExpanded ? (
                              <>
                                Hide Students <ChevronUp className="h-4 w-4" />
                              </>
                            ) : (
                              <>
                                View Students{' '}
                                <ChevronDown className="h-4 w-4" />
                              </>
                            )}
                          </Button>
                        </CollapsibleTrigger>
                      </div>
                    </CardHeader>

                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Student</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead className="text-center">
                                Status
                              </TableHead>
                              <TableHead className="text-center">
                                Score
                              </TableHead>
                              <TableHead className="text-center">
                                Submissions
                              </TableHead>
                              <TableHead className="text-center">
                                Attendance
                              </TableHead>
                              <TableHead className="text-center">
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {exam.studentDetails.map(student => (
                              <TableRow key={student.studentId}>
                                <TableCell className="font-medium">
                                  {student.studentName}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {student.studentEmail}
                                </TableCell>
                                <TableCell className="text-center">
                                  {student.submitted ? (
                                    <Badge className="bg-green-500">
                                      Submitted
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">
                                      Not Submitted
                                    </Badge>
                                  )}
                                </TableCell>
                                <TableCell className="text-center font-semibold">
                                  {student.bestScore !== null ? (
                                    <span className="text-blue-600">
                                      {student.bestScore.toFixed(1)}
                                    </span>
                                  ) : (
                                    <span className="text-gray-400">-</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-center">
                                  {student.submissionCount}
                                </TableCell>
                                <TableCell className="text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className="text-sm">
                                      {student.attendanceInfo.presentCount}/
                                      {student.attendanceInfo.totalSessions}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {student.attendanceInfo.attendanceRate.toFixed(
                                        0
                                      )}
                                      %
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-center">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      handleViewStudentDetail(
                                        student.studentId,
                                        student.studentName
                                      )
                                    }
                                  >
                                    <User className="h-4 w-4 mr-1" />
                                    View Details
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Student Detail Dialog */}
      {selectedStudent && (
        <StudentExamDetailDialog
          open={!!selectedStudent}
          onOpenChange={open => !open && setSelectedStudent(null)}
          classId={Number(classId)}
          studentId={selectedStudent.id}
          studentName={selectedStudent.name}
        />
      )}
    </div>
  )
}

export default ClassExamReports
