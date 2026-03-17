import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Users, Trophy, Calendar, Eye } from 'lucide-react'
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
import { getExamStatistics } from '@/services/api/examApi'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import type { ExamStatistics } from '@/models/exam'

export default function ExamResults() {
  const { examId } = useParams<{ examId: string }>()
  const navigate = useNavigate()
  const [examStats, setExamStats] = useState<ExamStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    if (examId) {
      fetchExamStatistics()
    }
  }, [examId])

  const fetchExamStatistics = async () => {
    try {
      setLoading(true)
      const data = await getExamStatistics(Number(examId))
      setExamStats(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch exam statistics',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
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

  const getScoreBadgeVariant = (score: number): 'green' | 'yellow' | 'red' => {
    if (score >= 80) return 'green'
    if (score >= 60) return 'yellow'
    return 'red'
  }

  const handleViewSubmissions = (studentId: string, studentName: string) => {
    navigate(`/dashboard/tutor/exams/${examId}/submissions/${studentId}`, {
      state: { studentName },
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <GlobalSkeletonLoader count={8} />
      </div>
    )
  }

  if (!examStats) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Statistics Found</h3>
            <p className="text-gray-600">Unable to load exam statistics</p>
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
          onClick={() =>
            navigate(`/dashboard/tutor/lesson/exam/${examStats.lessonId}`)
          }
          className="h-9 w-9"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="h-8 w-8 text-orange-600" />
            Exam Statistics
          </h1>
          <p className="text-gray-600 mt-1">
            {examStats.examTitle} - {examStats.lessonTitle}
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Total Submissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">
              {examStats.totalSubmissions}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-purple-800 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">
              {examStats.totalStudents}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Statistics Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Student Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!examStats.studentStatistics ||
          (examStats.studentStatistics as unknown as Array<unknown>).length ===
            0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No student has attempted this exam yet
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead className="text-center">Attempts</TableHead>
                    <TableHead className="text-center">Best Score</TableHead>
                    <TableHead className="text-center">Average Score</TableHead>
                    <TableHead className="hidden lg:table-cell">
                      First Attempt
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Last Attempt
                    </TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {examStats.studentStatistics.map(student => (
                    <TableRow key={student.studentId}>
                      <TableCell className="font-medium">
                        {student.studentName}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">
                          {student.attemptCount}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={getScoreBadgeVariant(student.bestScore)}
                          className="font-semibold"
                        >
                          {student.bestScore}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={getScoreBadgeVariant(student.averageScore)}
                          className="font-semibold"
                        >
                          {student.averageScore.toFixed(1)}%
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          {formatDate(student.firstAttemptAt)}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          {formatDate(student.lastAttemptAt)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleViewSubmissions(
                              student.studentId,
                              student.studentName
                            )
                          }
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View Submissions
                        </Button>
                      </TableCell>
                    </TableRow>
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
