import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  Save,
  UserCheck,
  UserX,
  Calendar,
  Clock,
  ChevronDown,
  CheckCircle2,
  Notebook,
} from 'lucide-react'
import {
  getClassAttendance,
  createClassAttendance,
  updateClassAttendance,
  getStudentListByClassID,
} from '@/services/api/classApi'
import type {
  ClassAttendance,
  ClassAttendanceRequest,
  StudentInClass,
} from '@/models/class'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'

const ClassAttendancePage = () => {
  const { t } = useTranslation()
  const { classId } = useParams<{ classId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const sessionId = searchParams.get('sessionId')
  const sessionNumber = searchParams.get('sessionNumber')
  const sessionTopic = searchParams.get('topic')
  const sessionDate = searchParams.get('date')
  const slotNumber = searchParams.get('slot')

  const [students, setStudents] = useState<StudentInClass[]>([])
  const [attendanceData, setAttendanceData] = useState<
    Map<number, { attended: boolean; notes: string }>
  >(new Map())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isNewAttendance, setIsNewAttendance] = useState(false)
  const [expandedNotes, setExpandedNotes] = useState<Set<number>>(new Set())
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)

  useEffect(() => {
    if (!classId || !sessionId) {
      toast({
        title: t('attendance.error'),
        description: t('attendance.missingInfo'),
        variant: 'destructive',
      })
      navigate(-1)
      return
    }

    fetchAttendanceData()
  }, [classId, sessionId])

  const fetchAttendanceData = async () => {
    if (!classId || !sessionId) return

    try {
      setLoading(true)

      const [attendanceResponse, studentsResponse] = await Promise.all([
        getClassAttendance(Number(sessionId)),
        getStudentListByClassID(Number(classId)),
      ])

      setStudents(studentsResponse)

      if (attendanceResponse.length === 0) {
        setIsNewAttendance(true)
        initializeNewAttendance(studentsResponse)
      } else {
        setIsNewAttendance(false)
        initializeAttendanceData(attendanceResponse)
      }
    } catch (error) {
      toast({
        title: t('attendance.error'),
        description: t('attendance.errorLoading'),
        variant: 'destructive',
      })
      console.error('Error fetching attendance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const initializeNewAttendance = (studentsList: StudentInClass[]) => {
    const attendanceMap = new Map()
    studentsList.forEach(student => {
      attendanceMap.set(student.enrollmentId, {
        attended: false,
        notes: '',
      })
    })
    setAttendanceData(attendanceMap)
  }

  const initializeAttendanceData = (attendances: ClassAttendance[]) => {
    const attendanceMap = new Map()
    attendances.forEach(att => {
      attendanceMap.set(att.enrollmentId, {
        attended: att.attended,
        notes: att.notes || '',
      })
    })
    setAttendanceData(attendanceMap)
  }

  const handleAttendanceChange = (enrollmentId: number, attended: boolean) => {
    setAttendanceData(prev => {
      const newMap = new Map(prev)
      const current = newMap.get(enrollmentId) || { attended: false, notes: '' }
      newMap.set(enrollmentId, { ...current, attended })
      return newMap
    })
  }

  const handleNotesChange = (enrollmentId: number, notes: string) => {
    setAttendanceData(prev => {
      const newMap = new Map(prev)
      const current = newMap.get(enrollmentId) || { attended: false, notes: '' }
      newMap.set(enrollmentId, { ...current, notes })
      return newMap
    })
  }

  const handleSaveAttendance = async () => {
    if (!sessionId) return

    try {
      setSaving(true)

      const attendanceRequests: ClassAttendanceRequest[] = Array.from(
        attendanceData.entries()
      ).map(([enrollmentId, data]) => ({
        sessionId: Number(sessionId),
        enrollmentId,
        attended: data.attended,
        notes: data.notes,
      }))

      if (isNewAttendance) {
        await createClassAttendance(attendanceRequests)
        setIsNewAttendance(false)
        toast({
          title: t('common.success'),
          description: t('attendance.createSuccess'),
        })
      } else {
        await updateClassAttendance(attendanceRequests)
        toast({
          title: t('common.success'),
          description: t('attendance.updateSuccess'),
        })
      }

      setLastSavedAt(new Date())
    } catch (error) {
      toast({
        title: t('attendance.error'),
        description: t('attendance.saveError'),
        variant: 'destructive',
      })
      console.error('Error saving attendance:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleNotes = (enrollmentId: number) => {
    setExpandedNotes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(enrollmentId)) {
        newSet.delete(enrollmentId)
      } else {
        newSet.add(enrollmentId)
      }
      return newSet
    })
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  const attendedCount = Array.from(attendanceData.values()).filter(
    data => data.attended
  ).length
  const absentCount = attendanceData.size - attendedCount

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/dashboard/tutor/class/${classId}`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{t('attendance.title')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('attendance.session')} {sessionNumber}: {sessionTopic}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastSavedAt && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>
                {t('attendance.savedAt')} {formatTime(lastSavedAt)}
              </span>
            </div>
          )}
          <Button onClick={handleSaveAttendance} disabled={saving} size="lg">
            <Save className="h-5 w-5 mr-2" />
            {saving ? t('attendance.saving') : t('attendance.save')}
          </Button>
        </div>
      </div>

      {/* Session Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.classDate')}
                </p>
                <p className="font-semibold">{formatDate(sessionDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.period')}
                </p>
                <p className="font-semibold">
                  {t('attendance.slot')} {slotNumber}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                <UserCheck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.status')}
                </p>
                <Badge variant={isNewAttendance ? 'secondary' : 'default'}>
                  {isNewAttendance
                    ? t('attendance.notTaken')
                    : t('attendance.taken')}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-950 rounded-lg">
                <UserCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.totalStudents')}
                </p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-950 rounded-lg">
                <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.present')}
                </p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {attendedCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-red-100 dark:bg-red-950 rounded-lg">
                <UserX className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('attendance.absent')}
                </p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {absentCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance List - REDESIGNED */}
      <Card>
        <CardHeader>
          <CardTitle>{t('attendance.attendanceList')}</CardTitle>
          <CardDescription>{t('attendance.attendanceDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          {students.length > 0 ? (
            <div className="space-y-2">
              {students.map(student => {
                const attendance = attendanceData.get(student.enrollmentId)
                const isAttended = attendance?.attended || false
                const isNotesExpanded = expandedNotes.has(student.enrollmentId)
                const hasNotes = (attendance?.notes || '').trim().length > 0

                return (
                  <div
                    key={student.enrollmentId}
                    className="border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    {/* Main Row */}
                    <div className="flex items-center gap-4 p-4">
                      {/* Avatar & Name */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Avatar className="h-10 w-10 shrink-0">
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
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-base truncate">
                            {student.student.firstName}{' '}
                            {student.student.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {student.student.email}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Notes Toggle Button */}
                        <Button
                          variant={hasNotes ? 'default' : 'outline'}
                          size="sm"
                          onClick={() =>
                            handleToggleNotes(student.enrollmentId)
                          }
                          className="relative"
                        >
                          <Notebook className="h-4 w-4 mr-1" />
                          <span className="hidden sm:inline">
                            {t('attendance.notes')}
                          </span>
                          {hasNotes && (
                            <span className="absolute -top-1 -right-1 h-3 w-3 bg-primary rounded-full border-2 border-background" />
                          )}
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 ml-1 transition-transform',
                              isNotesExpanded && 'rotate-180'
                            )}
                          />
                        </Button>

                        {/* Attendance Toggle Buttons */}
                        <div className="flex gap-1 p-1 bg-muted rounded-lg">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleAttendanceChange(student.enrollmentId, true)
                            }
                            className={cn(
                              'gap-1.5 transition-all',
                              isAttended
                                ? 'bg-green-500 text-white hover:bg-green-600 hover:text-white'
                                : 'hover:bg-muted-foreground/10'
                            )}
                          >
                            <UserCheck className="h-4 w-4" />
                            <span className="hidden sm:inline">
                              {t('attendance.presentBtn')}
                            </span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleAttendanceChange(
                                student.enrollmentId,
                                false
                              )
                            }
                            className={cn(
                              'gap-1.5 transition-all',
                              !isAttended
                                ? 'bg-red-500 text-white hover:bg-red-600 hover:text-white'
                                : 'hover:bg-muted-foreground/10'
                            )}
                          >
                            <UserX className="h-4 w-4" />
                            <span className="hidden sm:inline">
                              {t('attendance.absentBtn')}
                            </span>
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Notes Section */}
                    {isNotesExpanded && (
                      <div className="px-4 pb-4 pt-0 border-t bg-muted/20">
                        <div className="pt-3 space-y-2">
                          <Label
                            htmlFor={`notes-${student.enrollmentId}`}
                            className="text-sm font-medium"
                          >
                            {t('attendance.notesLabel')}
                          </Label>
                          <Textarea
                            id={`notes-${student.enrollmentId}`}
                            placeholder={t('attendance.notesPlaceholder')}
                            value={attendance?.notes || ''}
                            onChange={e =>
                              handleNotesChange(
                                student.enrollmentId,
                                e.target.value
                              )
                            }
                            rows={3}
                            className="resize-none"
                          />
                          <p className="text-xs text-muted-foreground">
                            {t('attendance.notesHelp')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <UserX className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">
                {t('attendance.noStudents')}
              </p>
              <p className="text-sm">{t('attendance.noStudentsDesc')}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button (Mobile) */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleSaveAttendance}
          disabled={saving}
          size="lg"
          className="rounded-full shadow-lg"
        >
          <Save className="h-5 w-5 mr-2" />
          {saving ? t('attendance.saving') : t('attendance.saveShort')}
        </Button>
      </div>
    </div>
  )
}

export default ClassAttendancePage
