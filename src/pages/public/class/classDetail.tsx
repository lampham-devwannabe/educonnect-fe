import { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Calendar,
  Users,
  Clock,
  ArrowLeft,
  GraduationCap,
  Star,
  PlayCircle,
  FileText,
  ExternalLink,
  Presentation,
  BookCheck,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import RatingDialog from '@/components/ratingDialog'
import {
  getClassDetailsByID,
  getStudentAttendance,
} from '@/services/api/studentApi'
import { getUserClasses } from '@/services/api/classApi'
import { getMyRatingForTutor } from '@/services/api/ratingApi'
import { getExamList } from '@/services/api/examApi'
import type { ClassDataWithNewTutor } from '@/models/schedule'
import type { StudentClassAttendance } from '@/models/class'
import type { TutorRatingDTO } from '@/models/rating'
import type { ExamShortInfo } from '@/models/exam'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'

const ClassDetailView = () => {
  const { classId } = useParams<{ classId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t, i18n } = useTranslation()

  const lessonIdParam = searchParams.get('lessonId')

  const [classData, setClassData] = useState<ClassDataWithNewTutor | null>(null)
  const [attendanceData, setAttendanceData] = useState<
    StudentClassAttendance[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [enrollmentId, setEnrollmentId] = useState<number | null>(null)
  const [myRating, setMyRating] = useState<TutorRatingDTO | null>(null)
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false)
  const [exams, setExams] = useState<ExamShortInfo[]>([])
  const [isLoadingExams, setIsLoadingExams] = useState(false)

  const attendanceMap = useMemo(() => {
    const map = new Map<number, StudentClassAttendance>()
    attendanceData.forEach(attendance => {
      map.set(attendance.sessionId, attendance)
    })
    return map
  }, [attendanceData])

  useEffect(() => {
    const fetchClassDetails = async () => {
      if (!classId) {
        toast({
          title: t('error'),
          description: t('classDetails.invalidClassId'),
          variant: 'destructive',
        })
        navigate('/my-learnings')
        return
      }

      try {
        setIsLoading(true)

        const [data, userClasses, attendanceResponse] = await Promise.all([
          getClassDetailsByID(Number(classId)),
          getUserClasses(),
          getStudentAttendance(classId).catch(error => {
            console.error('Error fetching attendance:', error)
            return []
          }),
        ])

        setClassData(data)
        setAttendanceData(attendanceResponse)

        const userClass = userClasses.find(c => c.classId === Number(classId))
        if (userClass?.enrollmentId) {
          setEnrollmentId(userClass.enrollmentId)
        }

        // Fetch exams for this class
        setIsLoadingExams(true)
        try {
          const examResponse = await getExamList(Number(classId), 0, 100)
          setExams(examResponse.content || [])
        } catch (error) {
          console.error('Error fetching exams:', error)
        } finally {
          setIsLoadingExams(false)
        }
      } catch (error) {
        console.error('Error fetching class details:', error)
        toast({
          title: t('error'),
          description: t('classDetails.fetchError'),
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchClassDetails()
  }, [classId, toast, navigate, t])

  const fetchMyRating = useCallback(async () => {
    if (!classData?.tutor?.userId) return

    try {
      const rating = await getMyRatingForTutor(classData.tutor.userId)
      setMyRating(rating)
    } catch (error) {
      console.error('Error fetching my rating:', error)
    }
  }, [classData?.tutor?.userId])

  useEffect(() => {
    if (classData?.tutor?.userId) {
      fetchMyRating()
    }
  }, [fetchMyRating, classData?.tutor?.userId])

  const formatDate = useCallback(
    (dateString: string): string => {
      return new Date(dateString).toLocaleDateString(
        i18n.language === 'vi' ? 'vi-VN' : 'en-US',
        {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }
      )
    },
    [i18n.language]
  )

  const formatTime = useCallback((slotNumber: number): string => {
    // Each slot is 1.5 hours, starting from 7:00
    const startMinutes = 7 * 60 + (slotNumber - 1) * 90 // 90 minutes = 1.5 hours
    const endMinutes = startMinutes + 90

    const formatTimeMinutes = (totalMinutes: number) => {
      const hours = Math.floor(totalMinutes / 60)
      const mins = totalMinutes % 60
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
    }

    return `${formatTimeMinutes(startMinutes)} - ${formatTimeMinutes(endMinutes)}`
  }, [])

  const getClassStatus = useCallback(
    (startDate: string, endDate: string) => {
      const now = new Date()
      const start = new Date(startDate)
      const end = new Date(endDate)

      if (now < start) {
        return (
          <Badge variant="secondary" className="text-sm">
            {t('classDetails.upcoming')}
          </Badge>
        )
      }
      if (now > end) {
        return (
          <Badge variant="teal" className="text-sm">
            {t('classDetails.completed')}
          </Badge>
        )
      }
      return (
        <Badge className="text-sm bg-green-600 hover:bg-green-700">
          {t('classDetails.ongoing')}
        </Badge>
      )
    },
    [t]
  )

  const tutorFullName = useMemo(() => {
    if (!classData?.tutor) return ''
    return `${classData.tutor.lastName} ${classData.tutor.firstName}`
  }, [classData?.tutor])

  const getSessionStatus = useCallback(
    (session: any, allSessions: any[], currentTime: Date): 'completed' | 'nextSession' | 'upcoming' | 'cancelled' => {
      const sessionDate = new Date(session.sessionDate)
      const isPast = sessionDate < currentTime

      if (isPast) return 'completed'

      const upcomingSessions = allSessions
        .filter(s => new Date(s.sessionDate) >= currentTime)
        .sort((a, b) => new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime())

      if (upcomingSessions.length > 0 && upcomingSessions[0].id === session.id) {
        return 'nextSession'
      }

      return 'upcoming'
    },
    []
  )

  const getAttendanceLabel = useCallback(
    (attendance: StudentClassAttendance | undefined, sessionStatus: string) => {
      if (sessionStatus === 'completed') {
        if (!attendance) return t('classDetails.attendanceStatus.notTaken')
        return attendance.attended
          ? t('classDetails.attendanceStatus.attended')
          : t('classDetails.attendanceStatus.absent')
      }
      return t('classDetails.attendanceStatus.notStarted')
    },
    [t]
  )


  const handleRatingSuccess = (): void => {
    fetchMyRating()
    toast({
      title: t('success'),
      description: t('submitRating'),
    })
  }

  const handleStartLearning = () => {
    if (enrollmentId && classData?.course.id) {
      // Include lessonId if available from URL parameter
      const baseUrl = `/course/${enrollmentId}/learn?courseId=${classData.course.id}&classId=${classId}`
      const urlWithLesson = lessonIdParam
        ? `${baseUrl}&lessonId=${lessonIdParam}`
        : baseUrl
      navigate(urlWithLesson)
    }
  }

  if (isLoading) {
    return <GlobalSkeletonLoader />
  }

  if (!classData) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Presentation className="h-16 w-16 mb-4 text-muted-foreground" />
            <h3 className="mb-2 text-xl font-semibold">
              {t('classDetails.notFound')}
            </h3>
            <p className="mb-4 text-muted-foreground">
              {t('classDetails.notFoundDescription')}
            </p>
            <Button onClick={() => navigate('/profile')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('classDetails.backToProfile')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate('/my-learnings')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('classDetails.backToMyCourses')}
          </Button>
          <div className="flex items-center gap-3">
            {enrollmentId && (
              <Button
                onClick={handleStartLearning}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <PlayCircle className="h-4 w-4" />
                {t('classDetails.startLearning', 'Start Learning')}
              </Button>
            )}
            {classData.sessions &&
              classData.sessions.length > 0 &&
              getClassStatus(classData.startDate, classData.endDate)}
          </div>
        </div>

        {/* Course & Class Name Banner */}
        <Card className="bg-gradient-to-r from-[#6750db] to-[#8b7de8] text-white border-none">
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <BookCheck className="h-10 w-10 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div>
                  <p className="text-sm opacity-90 font-medium mb-1">
                    {t('classDetails.course', 'Course Name')}
                  </p>
                  <h2 className="text-2xl font-bold">
                    {classData.course.name}
                  </h2>
                </div>
                <div className="border-t border-white/20 pt-2">
                  <p className="text-sm opacity-90 font-medium mb-1">
                    {t('classDetails.className', 'Class Name')}
                  </p>
                  <h3 className="text-xl font-semibold">{classData.title}</h3>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* No Sessions Layout - Simplified single column */}
        {!classData.sessions || classData.sessions.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            {/* Combined Card: Tutor, Exams, Rating */}
            <Card>
              <CardContent className="p-6 space-y-6">
                {/* Tutor Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <GraduationCap className="h-5 w-5 text-[#6750db]" />
                    <h3 className="text-lg font-semibold">
                      {t('classDetails.tutor', 'Tutor')}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                    <GraduationCap className="h-8 w-8 text-[#6750db] flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-500 font-normal mb-1">
                        {t('classDetails.instructor', 'Instructor')}
                      </p>
                      <p className="font-bold text-lg text-gray-900 dark:text-gray-100">
                        {tutorFullName}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 dark:border-gray-800"></div>

                {/* Exam Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-5 w-5 text-[#6750db]" />
                    <h3 className="text-lg font-semibold">
                      {t('classDetails.exams', 'Exams')}
                    </h3>
                  </div>
                  {isLoadingExams ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#6750db]"></div>
                      <span className="ml-2 text-sm text-gray-500">
                        {t('loading', 'Loading...')}
                      </span>
                    </div>
                  ) : exams.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                        <div className="flex items-center gap-3">
                          <FileText className="h-8 w-8 text-[#6750db]" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                              {t('classDetails.totalExams', 'Total Exams')}
                            </p>
                            <p className="text-2xl font-bold text-[#6750db]">
                              {exams.length}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() =>
                          navigate(`/learning/exams?classId=${classId}`)
                        }
                        className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                        size="sm"
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {t('classDetails.viewAllExams', 'View All Exams')}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <FileText className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-gray-500 text-xs">
                        {t('classDetails.noExams', 'No exams available yet')}
                      </p>
                    </div>
                  )}
                </div>

                {/* Divider */}
                {classData.tutor && (
                  <div className="border-t border-gray-200 dark:border-gray-800"></div>
                )}

                {/* Rate Tutor Section */}
                {classData.tutor && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-5 w-5 text-[#6750db]" />
                      <h3 className="text-lg font-semibold">
                        {t('classDetails.rating.classView.title')}
                      </h3>
                    </div>
                    {myRating ? (
                      <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= myRating.rating
                                    ? 'fill-[#6750db] text-[#6750db]'
                                    : 'text-gray-300'
                                    }`}
                                />
                              ))}
                              <Badge className="bg-gray-100 text-gray-700 border-gray-300 font-semibold">
                                {myRating.rating.toFixed(1)}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-gray-600 hover:text-gray-900"
                              onClick={() => setIsRatingDialogOpen(true)}
                            >
                              {t('classDetails.rating.myRatings.edit')}
                            </Button>
                          </div>
                          {myRating.content && (
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {myRating.content}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            {new Date(myRating.createdAt).toLocaleDateString(
                              i18n.language === 'vi' ? 'vi-VN' : 'en-US'
                            )}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-3">
                        <p className="text-gray-500 text-sm mb-3">
                          {t('classDetails.rating.classView.notRatedYet')}
                        </p>
                        <Button
                          onClick={() => setIsRatingDialogOpen(true)}
                          size="sm"
                          className="bg-[#6750db] hover:bg-[#5640c5] text-white w-fit"
                        >
                          <Star className="mr-2 h-4 w-4" />
                          {t('classDetails.rating.classView.rateTutor')}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          /* 2-Column Layout with Sessions */
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column: Class Info */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    {t('classDetails.classInfo', 'Class Information')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Minimalist Grid Layout */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
                      <GraduationCap className="h-5 w-5 text-[#6750db] flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                          {t('classDetails.tutor', 'Tutor')}
                        </p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                          {tutorFullName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
                      <Users className="h-5 w-5 text-[#6750db] flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                          {t('classDetails.students', 'Students')}
                        </p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                          {classData.currentStudents}/{classData.maxStudents}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
                      <Calendar className="h-5 w-5 text-[#6750db] flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                          {t('classDetails.startDate', 'Start')}
                        </p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                          {new Date(classData.startDate).toLocaleDateString(
                            i18n.language === 'vi' ? 'vi-VN' : 'en-US',
                            { day: '2-digit', month: 'short', year: 'numeric' }
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
                      <Calendar className="h-5 w-5 text-[#6750db] flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                          {t('classDetails.endDate', 'End')}
                        </p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                          {new Date(classData.endDate).toLocaleDateString(
                            i18n.language === 'vi' ? 'vi-VN' : 'en-US',
                            { day: '2-digit', month: 'short', year: 'numeric' }
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Exam Section - Compact */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="h-4 w-4 text-[#6750db]" />
                    {t('classDetails.exams', 'Exams')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingExams ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#6750db]"></div>
                      <span className="ml-2 text-sm text-gray-500">
                        {t('loading', 'Loading...')}
                      </span>
                    </div>
                  ) : exams.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm">
                        <div className="flex items-center gap-3">
                          <FileText className="h-8 w-8 text-[#6750db]" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-500 font-normal">
                              {t('classDetails.totalExams', 'Total Exams')}
                            </p>
                            <p className="text-2xl font-bold text-[#6750db]">
                              {exams.length}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() =>
                          navigate(`/learning/exams?classId=${classId}`)
                        }
                        className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                        size="sm"
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {t('classDetails.viewAllExams', 'View All Exams')}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <FileText className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-gray-500 text-xs">
                        {t('classDetails.noExams', 'No exams available yet')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Rate Tutor Section - Compact */}
              {classData.tutor && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Star className="h-4 w-4 text-[#6750db]" />
                      {t('classDetails.rating.classView.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {myRating ? (
                      <div className="p-3 rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-sm">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= myRating.rating
                                    ? 'fill-[#6750db] text-[#6750db]'
                                    : 'text-gray-300'
                                    }`}
                                />
                              ))}
                              <Badge className="bg-gray-100 text-gray-700 border-gray-300 font-semibold">
                                {myRating.rating.toFixed(1)}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-gray-600 hover:text-gray-900"
                              onClick={() => setIsRatingDialogOpen(true)}
                            >
                              {t('classDetails.rating.myRatings.edit')}
                            </Button>
                          </div>
                          {myRating.content && (
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {myRating.content}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            {new Date(myRating.createdAt).toLocaleDateString(
                              i18n.language === 'vi' ? 'vi-VN' : 'en-US'
                            )}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-3">
                        <p className="text-gray-500 text-sm mb-3">
                          {t('classDetails.rating.classView.notRatedYet')}
                        </p>
                        <Button
                          onClick={() => setIsRatingDialogOpen(true)}
                          size="sm"
                          className="bg-[#6750db] hover:bg-[#5640c5] text-white w-fit"
                        >
                          <Star className="mr-2 h-4 w-4" />
                          {t('classDetails.rating.classView.rateTutor')}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column: Sessions */}
            <div className="space-y-6">
              <Card className="h-fit">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Calendar className="h-5 w-5" />
                    {t('classDetails.sessions')} ({classData.sessions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[600px] pr-4 ">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {classData.sessions.map(session => {
                        const now = new Date()
                        const attendance = attendanceMap.get(session.id)
                        const sessionStatus = getSessionStatus(session, classData.sessions, now)

                        const statusConfig = {
                          completed: {
                            cardClass: 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800',
                            badgeClass: 'bg-gray-100 text-gray-700 border-gray-300',
                            iconColor: 'text-gray-400',
                            textColor: 'text-gray-700 dark:text-gray-300'
                          },
                          nextSession: {
                            cardClass: 'bg-orange-50/30 dark:bg-orange-950/10 border-2 border-orange-400 shadow-md',
                            badgeClass: 'bg-orange-500 text-white border-none font-semibold',
                            iconColor: 'text-orange-600',
                            textColor: 'text-orange-900 dark:text-orange-100 font-semibold'
                          },
                          upcoming: {
                            cardClass: 'bg-green-50/20 dark:bg-green-950/10 border border-green-300',
                            badgeClass: 'bg-green-50 text-green-700 border-green-400',
                            iconColor: 'text-green-600',
                            textColor: 'text-green-800 dark:text-green-200 font-medium'
                          },
                          cancelled: {
                            cardClass: 'bg-red-50/20 dark:bg-red-950/10 border border-red-300',
                            badgeClass: 'bg-red-100 text-red-700 border-red-400',
                            iconColor: 'text-red-600',
                            textColor: 'text-red-800 dark:text-red-200'
                          }
                        }

                        const config = statusConfig[sessionStatus]

                        return (
                          <div
                            key={session.id}
                            className={`relative rounded-lg transition-all hover:shadow-md ${config.cardClass}`}
                          >
                            {/* Header: Session number + Status badge */}
                            <div className="px-4 pt-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                              <div className="flex flex-row justify-between gap-2">
                                <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                  {t('classDetails.sessionInfo', { number: session.sessionNumber })}
                                </h4>
                                <Badge variant="outline" className={`text-xs w-fit ${config.badgeClass}`}>
                                  {t(`classDetails.sessionStatus.${sessionStatus}`)}
                                </Badge>
                              </div>
                            </div>

                            {/* Body: Date/Time */}
                            <div className="px-4 py-3 space-y-3">
                              {/* Date & Time - Vertical stacking */}
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <Calendar className={`h-4 w-4 ${config.iconColor}`} />
                                  <span className={`font-medium ${config.textColor}`}>
                                    {formatDate(session.sessionDate)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Clock className={`h-4 w-4 ${config.iconColor}`} />
                                  <span className={`font-medium ${config.textColor}`}>
                                    {formatTime(session.slotNumber)}
                                  </span>
                                </div>
                              </div>

                              {/* Attendance */}
                              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-row justify-between">
                                <div className="text-sm font-medium">
                                  {t('classDetails.attendance')}
                                </div>
                                <Badge variant="outline" className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-900 ">
                                  {getAttendanceLabel(attendance, sessionStatus)}
                                </Badge>
                              </div>
                            </div>

                            {/* Footer: Meeting Link */}
                            <div className="px-4 pb-4">
                              {session.meetingJoinUrl ? (
                                <Button
                                  variant={sessionStatus === 'nextSession' ? 'default' : 'outline'}
                                  size="sm"
                                  className={`w-full ${sessionStatus === 'nextSession'
                                    ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md font-semibold'
                                    : sessionStatus === 'completed'
                                      ? 'border-gray-300 text-gray-500 hover:bg-gray-50'
                                      : 'border-green-500 text-green-700 hover:bg-green-50 bg-green-50/50'
                                    }`}
                                  onClick={() => window.open(session.meetingJoinUrl, '_blank')}
                                >
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  {sessionStatus === 'nextSession'
                                    ? t('classDetails.joinNow')
                                    : t('classDetails.joinMeeting')}
                                </Button>
                              ) : (
                                <div className="w-full p-3 text-center bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-md">
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {t('classDetails.noMeetingLink')}
                                  </p>
                                </div>
                              )}
                            </div>


                            {/* Notes if available */}
                            {attendance?.notes && (
                              <div className="px-4 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800">
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  <span className="font-medium">
                                    {t('classDetails.notes')}:
                                  </span>{' '}
                                  {attendance.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Rating Dialog */}
      {classData?.tutor && (
        <RatingDialog
          open={isRatingDialogOpen}
          onOpenChange={setIsRatingDialogOpen}
          tutorId={classData.tutor.userId}
          tutorName={tutorFullName}
          existingRating={myRating}
          onSuccess={handleRatingSuccess}
        />
      )}
    </div>
  )
}

export default ClassDetailView
