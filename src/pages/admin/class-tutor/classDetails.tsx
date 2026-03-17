import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Calendar,
  Clock,
  BookOpen,
  User,
  Mail,
  ArrowLeft,
  UserCheck,
  Users,
  UserPlus,
  Loader2,
  Plus,
  TrendingUp,
  FileText,
  Edit,
  Trash2,
} from 'lucide-react'
import {
  getClassDetailsByID,
  invitingToClasss,
  getInviableList,
  getStudentListByClassID,
} from '@/services/api/classApi'
import {
  getExamByClassForTutor,
  createExam,
  deleteExam,
} from '@/services/api/examApi'
import { getCourseByID } from '@/services/api/courseApi'
import type { ClassData, SessionData } from '@/models/schedule'
import type { StudentInClass } from '@/models/class'
import type { ExamInforForTeacher } from '@/models/exam'
import type { PaginatedResponse } from '@/models/paging'
import type { LessonSummary } from '@/models/lesson'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from '@/hooks/useToast'
import type { StudentShortInfo } from '@/models'
import { examConstants, examMessages } from '@/constants/const'
import ExamFormModal from '@/components/ExamFormModal'
import type { Exam } from '@/models/exam'

const ClassDetails = () => {
  const { t } = useTranslation()
  const { classId } = useParams<{ classId: string }>()
  const navigate = useNavigate()
  const [classData, setClassData] = useState<ClassData | null>(null)
  const [invitations, setInvitations] = useState<StudentShortInfo[]>([])
  const [students, setStudents] = useState<StudentInClass[]>([])
  const [loading, setLoading] = useState(true)
  const [invitationsLoading, setInvitationsLoading] = useState(true)
  const [studentsLoading, setStudentsLoading] = useState(false)
  const [invitingStudents, setInvitingStudents] = useState(false)

  // Exams state
  const [exams, setExams] = useState<ExamInforForTeacher[]>([])
  const [examsLoading, setExamsLoading] = useState(false)

  // Create Exam Dialog state
  const [createExamDialogOpen, setCreateExamDialogOpen] = useState(false)

  // Edit Exam Modal state
  const [examFormModalOpen, setExamFormModalOpen] = useState(false)
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)

  // Delete Exam Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [examToDelete, setExamToDelete] = useState<number | null>(null)
  const [isDeletingExam, setIsDeletingExam] = useState(false)

  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null)
  const [creatingExam, setCreatingExam] = useState(false)
  const [lessons, setLessons] = useState<LessonSummary[]>([])

  // Selected students for bulk invite
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])

  // Invitations Dialog
  const [invitationsDialogOpen, setInvitationsDialogOpen] = useState(false)

  useEffect(() => {
    if (!classId) {
      return
    }

    fetchClassDetails()
    fetchInvitations()
    fetchStudentList()
    fetchExams()
  }, [classId])

  const fetchClassDetails = async () => {
    if (!classId) {
      return
    }

    try {
      setLoading(true)
      const data = await getClassDetailsByID(Number(classId))
      setClassData(data)
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorLoadingClass'),
        variant: 'destructive',
      })
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchInvitations = async () => {
    if (!classId) {
      return
    }

    try {
      setInvitationsLoading(true)
      const data = await getInviableList(Number(classId))
      setInvitations(data)
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorLoadingInvitations'),
        variant: 'destructive',
      })
      console.error(error)
    } finally {
      setInvitationsLoading(false)
    }
  }

  const fetchStudentList = async () => {
    if (!classId) {
      return
    }

    try {
      setStudentsLoading(true)
      const data = await getStudentListByClassID(Number(classId))
      setStudents(data)
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorLoadingStudents'),
        variant: 'destructive',
      })
      console.error('Error fetching student list:', error)
    } finally {
      setStudentsLoading(false)
    }
  }

  const fetchExams = async () => {
    if (!classId) {
      return
    }

    try {
      setExamsLoading(true)
      const data: PaginatedResponse<ExamInforForTeacher> =
        await getExamByClassForTutor(Number(classId), 0, 100)
      setExams(data.content)
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorLoadingExams'),
        variant: 'destructive',
      })
      console.error('Error fetching exams:', error)
    } finally {
      setExamsLoading(false)
    }
  }

  const fetchCourseDetailsAndLessons = async () => {
    if (!classData?.course.id) {
      return
    }

    try {
      const details = await getCourseByID(classData.course.id.toString())
      if (details) {
        // Extract all lessons from all modules in the syllabus
        const allLessons: LessonSummary[] = []
        details.syllabus.modules.forEach(module => {
          allLessons.push(...module.lessons)
        })
        setLessons(allLessons)
      }
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorLoadingCourse'),
        variant: 'destructive',
      })
      console.error('Error fetching course details:', error)
    }
  }

  const handleOpenCreateExamDialog = async () => {
    setCreateExamDialogOpen(true)
    await fetchCourseDetailsAndLessons()
  }

  const handleCreateExam = async () => {
    if (!selectedLessonId || !classId) {
      toast({
        title: t('common.warning'),
        description: t('classDetailsTutor.selectLesson'),
        variant: 'destructive',
      })
      return
    }

    try {
      setCreatingExam(true)

      await createExam(
        selectedLessonId,
        examConstants.STATUS.DRAFT,
        examConstants.FIELDS.REGULARTEST,
        Number(classId)
      )

      toast({
        title: t('common.success'),
        description: t('classDetailsTutor.examCreated'),
      })

      setCreateExamDialogOpen(false)
      setSelectedLessonId(null)

      // Refresh exams list
      await fetchExams()
    } catch (error) {
      console.error('Error creating exam:', error)
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorCreatingExam'),
        variant: 'destructive',
      })
    } finally {
      setCreatingExam(false)
    }
  }

  const handleToggleStudent = (userId: string) => {
    const userIdString = userId
    setSelectedStudents(prev =>
      prev.includes(userIdString)
        ? prev.filter(id => id !== userIdString)
        : [...prev, userIdString]
    )
  }

  const handleSelectAll = () => {
    if (selectedStudents.length === invitations.length) {
      setSelectedStudents([])
    } else {
      setSelectedStudents(invitations.map(inv => inv.userId.toString()))
    }
  }

  const handleInviteSelectedStudents = async () => {
    if (!classId || selectedStudents.length === 0) {
      toast({
        title: t('common.warning'),
        description: t('classDetailsTutor.selectStudents'),
        variant: 'destructive',
      })
      return
    }

    try {
      setInvitingStudents(true)

      await invitingToClasss(Number(classId), selectedStudents)

      toast({
        title: t('common.success'),
        description: t('classDetailsTutor.invitationSuccess', {
          count: selectedStudents.length,
        }),
      })

      // Reset selection
      setSelectedStudents([])

      // Cập nhật lại danh sách
      await Promise.all([
        fetchInvitations(),
        fetchStudentList(),
        fetchClassDetails(),
      ])
    } catch (error) {
      console.error('Error inviting students:', error)
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorInviting'),
        variant: 'destructive',
      })
    } finally {
      setInvitingStudents(false)
    }
  }

  const handleEditExam = (exam: ExamInforForTeacher) => {
    // Convert ExamInforForTeacher to Exam format for the modal
    const examForEdit: Exam = {
      examId: exam.examId,
      field: examConstants.FIELDS.REGULARTEST,
      status: exam.status,
      quizzes: [],
      lessonId: exam.lessonId || 0,
      tutorClassId: Number(classId) || 0,
    }
    setSelectedExam(examForEdit)
    setExamFormModalOpen(true)
  }

  const handleDeleteExam = (examId: number) => {
    setExamToDelete(examId)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteExam = async () => {
    if (!examToDelete) return

    try {
      setIsDeletingExam(true)
      await deleteExam(examToDelete)
      toast({
        title: t('common.success'),
        description: examMessages.DELETE_SUCCESS,
      })
      await fetchExams()
      setDeleteDialogOpen(false)
      setExamToDelete(null)
    } catch (error) {
      console.error('Error deleting exam:', error)
      toast({
        title: t('common.error'),
        description: t('classDetailsTutor.errorDeletingExam'),
        variant: 'destructive',
      })
    } finally {
      setIsDeletingExam(false)
    }
  }

  const handleOpenAttendance = (session: SessionData) => {
    const searchParams = new URLSearchParams({
      sessionId: session.id.toString(),
      sessionNumber: session.sessionNumber.toString(),
      topic: session.topic,
      date: session.sessionDate,
      slot: session.slotNumber.toString(),
    })

    navigate(
      `/dashboard/tutor/class/${classId}/attendance?${searchParams.toString()}`
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">
            {t('classDetailsTutor.notFound')}
          </h2>
          <Button onClick={() => navigate(-1)} className="mt-4">
            {t('common.back')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{classData.course.name}</h1>
            <p className="text-muted-foreground">{classData.title}</p>
          </div>
        </div>

        {/* Invitations Button */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="relative group hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-950 transition-all"
            onClick={() => setInvitationsDialogOpen(true)}
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform" />
              </div>
              <span className="font-medium text-sm">
                {t('classDetailsTutor.inviteStudents')}
              </span>
              {!invitationsLoading && invitations.length > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-green-500 items-center justify-center text-[10px] font-bold text-white">
                    {invitations.length}
                  </span>
                </span>
              )}
            </div>
          </Button>
        </div>
      </div>

      {/* Three Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tutor Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={classData.tutor.avatar}
                  alt={classData.tutor.username}
                />
                <AvatarFallback>
                  {getInitials(
                    classData.tutor.firstName,
                    classData.tutor.lastName
                  )}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {t('classDetailsTutor.instructor')}
                </p>
                <p className="font-semibold">
                  {classData.tutor.firstName} {classData.tutor.lastName}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Students Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {t('classDetailsTutor.classSize')}
                </p>
                <p className="font-semibold">
                  {classData.currentStudents} / {classData.maxStudents}{' '}
                  {t('classDetailsTutor.students')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sessions Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {t('classDetailsTutor.totalSessions')}
                </p>
                <p className="font-semibold">
                  {classData.sessions.length} {t('classDetailsTutor.sessions')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {t('classDetailsTutor.startDate')}
                </p>
                <p className="font-semibold">
                  {formatDate(classData.startDate)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {t('classDetailsTutor.endDate')}
                </p>
                <p className="font-semibold">{formatDate(classData.endDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="sessions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sessions">
            {t('classDetailsTutor.sessions')}
          </TabsTrigger>
          <TabsTrigger value="students">
            {t('classDetailsTutor.students')}
          </TabsTrigger>
          <TabsTrigger value="exams">
            {t('classDetailsTutor.exams')}
          </TabsTrigger>
        </TabsList>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('classDetailsTutor.sessionsList')}</CardTitle>
              <CardDescription>
                {t('classDetailsTutor.allScheduled')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {classData.sessions.map((session: SessionData) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full">
                        <span className="font-bold text-primary">
                          {session.sessionNumber}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold">{t('classDetailsTutor.sessions')} {session.sessionNumber}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {formatDate(session.sessionDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {t('attendance.slot')} {session.slotNumber}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenAttendance(session)}
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      {t('classDetailsTutor.attendance')}
                    </Button>
                  </div>
                ))}
                {classData.sessions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {t('classDetailsTutor.noSessions')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('classDetailsTutor.studentsList')}</CardTitle>
              <CardDescription>
                {t('classDetailsTutor.studentsEnrolled')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {studentsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : students.length > 0 ? (
                <div className="space-y-3">
                  {students.map(student => (
                    <div
                      key={student.enrollmentId}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage
                            src={student.student.avatar}
                            alt={student.student.username}
                          />
                          <AvatarFallback>
                            {getInitials(
                              student.student.firstName,
                              student.student.lastName
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">
                            {student.student.firstName}{' '}
                            {student.student.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {student.student.email}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={student.hasJoined ? 'default' : 'secondary'}
                      >
                        {student.hasJoined
                          ? t('classDetailsTutor.joined')
                          : t('classDetailsTutor.registered')}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {t('classDetailsTutor.noStudentsYet')}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Exams Tab */}
        <TabsContent value="exams" className="space-y-4">
          {/* Create Exam button */}
          <div className="flex justify-end">
            <Button
              onClick={handleOpenCreateExamDialog}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t('classDetailsTutor.createExam')}
            </Button>
          </div>

          {examsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-56 w-full rounded-lg" />
              ))}
            </div>
          ) : exams.length > 0 ? (
            <div className="space-y-6">
              {exams.map(exam => {
                const submissionRate =
                  exam.totalStudents > 0
                    ? (
                      (exam.submittedCount / exam.totalStudents) *
                      100
                    ).toFixed(0)
                    : 0

                return (
                  <Card
                    key={exam.examId}
                    className="overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* Exam Header */}
                    <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-transparent p-6 border-b">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="flex items-center justify-center w-14 h-14 bg-primary/10 rounded-xl shadow-sm">
                            <FileText className="h-7 w-7 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-bold text-xl">
                                {exam.examTitle}
                              </h3>
                              <Badge
                                variant={
                                  exam.status === 'PUBLISHED'
                                    ? 'green' :
                                  exam.status === 'DRAFT'
                                    ? 'yellow' :
                                  exam.status === 'ARCHIVED'
                                    ? 'gray'
                                    : 'default'
                                }
                                className="capitalize"
                              >
                                {t(`classDetailsTutor.exam.status.${exam.status}`)}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <BookOpen className="h-4 w-4" />
                              <p className="text-sm font-medium">
                                {exam.lessonTitle}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-6 text-sm  ">
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  {t('classDetailsTutor.totalStudents')}:
                                </span>
                                <span className="font-semibold">
                                  {exam.totalStudents}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  {t('classDetailsTutor.submitted')} (
                                  {submissionRate}%):
                                </span>
                                <span className="font-semibold">
                                  {exam.submittedCount}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  {t('classDetailsTutor.notSubmitted')}:
                                </span>
                                <span className="font-semibold">
                                  {exam.notSubmittedCount}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  {t('classDetailsTutor.averageScore')}:
                                </span>
                                <span className="font-semibold">
                                  {exam.averageScore
                                    ? exam.averageScore.toFixed(1)
                                    : 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() =>
                              navigate(
                                `/dashboard/tutor/lesson/exam/quizzes/${exam.examId}`
                              )
                            }
                            className="shadow-sm"
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            {t('classDetailsTutor.viewDetails')}
                          </Button>

                          <Button
                            variant="default"
                            size="sm"
                            onClick={() =>
                              navigate(
                                `/dashboard/tutor/exam/results/${exam.examId}`
                              )
                            }
                            className="shadow-sm"
                          >
                            <TrendingUp className="h-4 w-4 mr-2" />
                            {t('classDetailsTutor.viewResults')}
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditExam(exam)}
                            className="shadow-sm"
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            {t('common.edit')}
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteExam(exam.examId)}
                            className="shadow-sm"
                            disabled={exam.submittedCount > 0}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t('common.delete')}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="flex items-center justify-center w-20 h-20 bg-muted rounded-full mb-4">
                  <FileText className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-2">
                  {t('classDetailsTutor.noExams')}
                </h3>
                <p className="text-muted-foreground text-center">
                  {t('classDetailsTutor.noExamsDesc')}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Invitations Dialog */}
      <Dialog
        open={invitationsDialogOpen}
        onOpenChange={setInvitationsDialogOpen}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('classDetailsTutor.inviteDialog')}</DialogTitle>
            <DialogDescription>
              {t('classDetailsTutor.inviteDialogDesc')}
            </DialogDescription>
          </DialogHeader>

          {invitationsLoading ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <>
              {/* Select All Checkbox */}
              {invitations.length > 0 && (
                <div className="flex items-center justify-between p-4 border-b bg-muted/30">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="select-all"
                      checked={
                        selectedStudents.length === invitations.length &&
                        invitations.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                    <label
                      htmlFor="select-all"
                      className="text-sm font-medium cursor-pointer"
                    >
                      {t('classDetailsTutor.selectAll')} ({invitations.length}{' '}
                      {t('classDetailsTutor.students')})
                    </label>
                  </div>
                  {selectedStudents.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-700"
                    >
                      {t('classDetailsTutor.selected')}:{' '}
                      {selectedStudents.length}
                    </Badge>
                  )}
                </div>
              )}

              {/* Students List */}
              <div className="space-y-3 py-4 overflow-y-auto flex-1">
                {invitations.map(invitation => {
                  const isSelected = selectedStudents.includes(
                    invitation.userId.toString()
                  )

                  return (
                    <div
                      key={invitation.userId}
                      className={`flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer ${isSelected ? 'bg-green-50 border-green-300' : ''
                        }`}
                      onClick={() => handleToggleStudent(invitation.userId)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() =>
                          handleToggleStudent(invitation.userId)
                        }
                        className="hidden"
                      />
                      <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{invitation.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {invitation.email}
                        </p>
                      </div>
                    </div>
                  )
                })}
                {invitations.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {t('classDetailsTutor.noAvailable')}
                  </div>
                )}
              </div>
            </>
          )}

          <DialogFooter className="border-t pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setInvitationsDialogOpen(false)
                setSelectedStudents([])
              }}
              disabled={invitingStudents}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleInviteSelectedStudents}
              disabled={invitingStudents || selectedStudents.length === 0}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {invitingStudents ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('classDetailsTutor.inviting')}
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  {t('classDetailsTutor.invite')}{' '}
                  {selectedStudents.length > 0 &&
                    `(${selectedStudents.length})`}{' '}
                  {t('classDetailsTutor.students')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Exam Dialog */}
      <Dialog
        open={createExamDialogOpen}
        onOpenChange={setCreateExamDialogOpen}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('classDetailsTutor.createExamDialog')}</DialogTitle>
            <DialogDescription>
              {t('classDetailsTutor.selectLessonDesc')} {classData?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 overflow-y-auto flex-1">
            {lessons.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium mb-3">
                  {t('classDetailsTutor.selectLessonLabel')}:
                </p>
                {lessons.map(lesson => (
                  <div
                    key={lesson.lessonId}
                    className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${selectedLessonId === lesson.lessonId
                        ? 'bg-primary/10 border-primary'
                        : ''
                      }`}
                    onClick={() => setSelectedLessonId(lesson.lessonId)}
                  >
                    <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{lesson.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {t('classDetailsTutor.lesson')} {lesson.orderNumber} ·{' '}
                        {lesson.durationMinutes}{' '}
                        {t('classDetailsTutor.minutes')}
                      </p>
                    </div>
                    {selectedLessonId === lesson.lessonId && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>{t('classDetailsTutor.noLessons')}</p>
              </div>
            )}
          </div>

          <DialogFooter className="border-t pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setCreateExamDialogOpen(false)
                setSelectedLessonId(null)
              }}
              disabled={creatingExam}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCreateExam}
              disabled={creatingExam || !selectedLessonId}
              className="bg-primary hover:bg-primary/90"
            >
              {creatingExam ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('classDetailsTutor.creating')}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('classDetailsTutor.createExam')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exam Form Modal for Editing */}
      <ExamFormModal
        isOpen={examFormModalOpen}
        onClose={() => {
          setExamFormModalOpen(false)
          setSelectedExam(null)
        }}
        exam={selectedExam}
        lessonId={selectedExam?.examId || 0}
        tutorClassId={Number(classId)}
        onSuccess={fetchExams}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('classDetailsTutor.deleteExamTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('classDetailsTutor.deleteExamDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingExam}>
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteExam}
              disabled={isDeletingExam}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeletingExam ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('classDetailsTutor.deleting')}
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('common.delete')}
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default ClassDetails
