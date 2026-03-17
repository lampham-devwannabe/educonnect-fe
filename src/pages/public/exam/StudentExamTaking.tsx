import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldQuestion,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/useToast'
import {
  getExamDetailsForStudent,
  submitExam,
  type ExamSubmissionPayload,
} from '@/services/api/examApi'
import type { Exam, ExamSubmissionResult } from '@/models/exam'

type AnswerMap = Record<number, string[]>

const StudentExamTaking = () => {
  const { examId } = useParams<{ examId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()

  const [exam, setExam] = useState<Exam | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const [startedAt, setStartedAt] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<ExamSubmissionResult | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)

  // Generate a unique localStorage key for this exam session
  const getStorageKey = useCallback(() => {
    return `exam_session_${examId}`
  }, [examId])

  const fetchExam = useCallback(async () => {
    if (!examId) return
    setError(null)
    setIsLoading(true)
    try {
      const data = await getExamDetailsForStudent(Number(examId))
      setExam(data)

      // Check if there's a saved session in localStorage
      const savedSession = localStorage.getItem(getStorageKey())
      if (savedSession) {
        const session = JSON.parse(savedSession)
        setAnswers(session.answers || {})
        setStartedAt(session.startedAt)
        // Don't set result here, let it be set by the timer initialization
      } else {
        setAnswers({})
        setResult(null)
        setStartedAt(new Date().toISOString())
      }
    } catch (err) {
      console.error('Failed to get exam details', err)
      setError(
        err instanceof Error ? err.message : 'Unable to load exam details.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [examId, getStorageKey])

  useEffect(() => {
    fetchExam()
  }, [fetchExam])

  const quizzes = useMemo(() => {
    if (!exam?.quizzes) return []
    return [...exam.quizzes].sort((a, b) => a.orderNo - b.orderNo)
  }, [exam])

  // Initialize timer when exam loads - with localStorage persistence
  useEffect(() => {
    if (exam && quizzes.length > 0 && !result && startedAt) {
      const savedSession = localStorage.getItem(getStorageKey())

      if (savedSession) {
        const session = JSON.parse(savedSession)
        const startTime = new Date(session.startedAt).getTime()
        const currentTime = new Date().getTime()
        const elapsedSeconds = Math.floor((currentTime - startTime) / 1000)
        const totalTime = quizzes.length * 60 // 1 minute per question
        const remaining = Math.max(0, totalTime - elapsedSeconds)

        setTimeRemaining(remaining)

        // Auto-submit if time has already expired
        if (remaining === 0) {
          toast({
            title: t('public.exam.timeUp'),
            description: t('public.exam.autoSubmitting'),
            variant: 'destructive',
          })
          // Use setTimeout to ensure state is properly set before submitting
          setTimeout(() => {
            handleSubmit(true)
          }, 100)
        }
      } else {
        const totalTime = quizzes.length * 60
        setTimeRemaining(totalTime)

        // Save initial session to localStorage
        localStorage.setItem(
          getStorageKey(),
          JSON.stringify({
            startedAt,
            answers: {},
            totalTime,
          })
        )
      }
    }
  }, [exam, quizzes.length, result, startedAt, getStorageKey])

  // Countdown timer
  useEffect(() => {
    if (timeRemaining <= 0 || result || submitting) return

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining, result, submitting])

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (timeRemaining === 0 && !result && !submitting && exam) {
      toast({
        title: t('public.exam.timeUp'),
        description: t('public.exam.autoSubmitting'),
        variant: 'destructive',
      })
      handleSubmit(true) // Force submit with empty answers for unanswered questions
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining])

  const allAnswered = useMemo(() => {
    if (!quizzes.length) return false
    return quizzes.every(quiz => (answers[quiz.quizId]?.length ?? 0) > 0)
  }, [quizzes, answers])

  const getChoiceKey = (index: number) => String.fromCharCode(65 + index)

  const handleSingleSelect = (quizId: number, value: string) => {
    setAnswers(prev => {
      const newAnswers = {
        ...prev,
        [quizId]: [value],
      }

      // Save to localStorage
      const savedSession = localStorage.getItem(getStorageKey())
      if (savedSession) {
        const session = JSON.parse(savedSession)
        localStorage.setItem(
          getStorageKey(),
          JSON.stringify({
            ...session,
            answers: newAnswers,
          })
        )
      }

      return newAnswers
    })
  }

  const handleMultipleToggle = (quizId: number, value: string) => {
    setAnswers(prev => {
      const existing = new Set(prev[quizId] ?? [])
      if (existing.has(value)) {
        existing.delete(value)
      } else {
        existing.add(value)
      }
      const newAnswers = {
        ...prev,
        [quizId]: Array.from(existing).sort(),
      }

      // Save to localStorage
      const savedSession = localStorage.getItem(getStorageKey())
      if (savedSession) {
        const session = JSON.parse(savedSession)
        localStorage.setItem(
          getStorageKey(),
          JSON.stringify({
            ...session,
            answers: newAnswers,
          })
        )
      }

      return newAnswers
    })
  }

  const resetAttempt = () => {
    setAnswers({})
    setResult(null)
    setStartedAt(new Date().toISOString())

    // Clear localStorage
    localStorage.removeItem(getStorageKey())
  }

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0s'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    const hours = Math.floor(mins / 60) - 7
    const remainingMins = mins % 60
    if (hours > 0) {
      return `${hours}h ${remainingMins}m ${secs}s`
    }
    if (remainingMins > 0) {
      return `${remainingMins}m ${secs}s`
    }
    return `${secs}s`
  }

  const handleSubmit = async (forceSubmit = false) => {
    if (!exam) return

    // If not all answered and not forced, show confirmation dialog
    if (!allAnswered && !forceSubmit) {
      setShowConfirmDialog(true)
      return
    }

    // Close dialog if open
    setShowConfirmDialog(false)

    const payload: ExamSubmissionPayload = {
      startedAt: startedAt || new Date().toISOString(),
      answers: quizzes.map(quiz => ({
        quizId: quiz.quizId,
        answer: (answers[quiz.quizId] ?? []).join(','),
      })),
    }

    try {
      setSubmitting(true)
      const submissionResult = await submitExam(exam.examId, payload)
      setResult(submissionResult)

      // Clear localStorage after successful submission
      localStorage.removeItem(getStorageKey())

      toast({
        title: t('public.exam.examSubmitted'),
        description: t('public.exam.yourScore', {
          score: submissionResult.score.toFixed(2),
        }),
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('Failed to submit exam', err)
      toast({
        title: t('public.exam.submissionFailed'),
        description:
          err instanceof Error ? err.message : t('public.exam.unableToSubmit'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const confirmSubmit = () => {
    handleSubmit(true)
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-6 w-1/4" />
        <div className="grid gap-4">
          {[...Array(3)].map((_, idx) => (
            <Card key={`exam-skeleton-${idx}`}>
              <CardContent className="space-y-4 pt-6">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error || !exam) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10">
        <Alert variant="destructive">
          <AlertTitle>{t('public.exam.unableToOpenExam')}</AlertTitle>
          <AlertDescription>
            {error || t('public.exam.examNotAvailable')}
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t('public.exam.backToPrevious')}
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-y-auto bg-muted/20 pb-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Button
            variant="ghost"
            className="w-fit gap-2"
            onClick={() => navigate('/learning/exams')}
          >
            <ArrowLeft className="h-4 w-4" />
            {t('public.exam.backToExamList')}
          </Button>
          <div className="flex flex-wrap gap-2">
            <Badge variant="blue">
              {t('public.exam.examNumber', { number: exam.examId })}
            </Badge>
            <Badge
              variant={exam.status === 'PUBLISHED' ? 'success' : 'warning'}
            >
              {t(`public.exam.status.${exam.status}`)}
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader className="space-y-2">
            <CardDescription className="uppercase tracking-wide text-primary">
              Lesson #{exam.lessonId}
            </CardDescription>
            <CardTitle className="text-3xl">{exam.field}</CardTitle>
            <p className="text-muted-foreground">
              {t('public.exam.examInstructions', { count: quizzes.length })}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{t('public.exam.beforeYouStart')}</AlertTitle>
              <AlertDescription>
                {t('public.exam.startInstructions')}
              </AlertDescription>
            </Alert>
            {!result && timeRemaining > 0 && (
              <Alert
                variant={
                  timeRemaining < 60
                    ? 'destructive'
                    : timeRemaining < 300
                      ? 'default'
                      : 'default'
                }
                className={
                  timeRemaining < 60
                    ? 'border-red-500 bg-red-50'
                    : timeRemaining < 300
                      ? 'border-yellow-500 bg-yellow-50'
                      : ''
                }
              >
                <Clock className="h-4 w-4" />
                <AlertTitle>{t('public.exam.timeRemaining')}</AlertTitle>
                <AlertDescription>
                  <span className="text-2xl font-bold">
                    {formatDuration(timeRemaining)}
                  </span>

                  {timeRemaining < 60 && (
                    <p className="mt-2 font-semibold text-red-600">
                      ⚠️ {t('public.exam.lessThanMinute')}
                    </p>
                  )}
                </AlertDescription>
              </Alert>
            )}
            {result && (
              <Card className="border-green-500/50 bg-green-50/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="h-5 w-5" />
                    {t('public.exam.latestSubmission')}
                  </CardTitle>
                  <CardDescription>
                    {t('public.exam.submittedOn')}{' '}
                    {new Date(
                      new Date(result.submittedAt).getTime() +
                      7 * 60 * 60 * 1000
                    ).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t('public.exam.score')}
                      </p>
                      <p className="text-2xl font-semibold">
                        {result.score.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t('public.exam.correctAnswers')}
                      </p>
                      <p className="text-2xl font-semibold">
                        {result.correctAnswers}/{result.totalQuestions}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t('public.exam.duration')}
                      </p>
                      <p className="text-2xl font-semibold">
                        {formatDuration(result.durationSeconds)}
                      </p>
                    </div>
                    <div>
                      <Button variant="outline" onClick={resetAttempt}>
                        {t('public.exam.startNewAttempt')}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {result.answers.map(answer => {
                      const quiz = quizzes.find(q => q.quizId === answer.quizId)
                      if (!quiz) return null
                      return (
                        <Card
                          key={`result-${answer.quizId}`}
                          className={
                            answer.isCorrect
                              ? 'border-green-500/60 bg-white'
                              : 'border-red-400/60 bg-white'
                          }
                        >
                          <CardHeader className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <Badge
                                variant={
                                  answer.isCorrect ? 'success' : 'danger'
                                }
                              >
                                {answer.isCorrect
                                  ? t('public.exam.correct')
                                  : t('public.exam.incorrect')}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {t('public.exam.questionNumber', {
                                  number: quiz.orderNo,
                                })}
                              </span>
                            </div>
                            <CardTitle className="text-lg font-semibold">
                              {quiz.text}
                            </CardTitle>
                            <CardDescription>
                              {t('public.exam.type')}:{' '}
                              {t(`public.exam.questionType.${quiz.type}`) ||
                                quiz.type}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <p>
                              <span className="font-semibold">
                                {t('public.exam.yourAnswer')}:
                              </span>{' '}
                              {answer.studentAnswer || '—'}
                            </p>
                            <p>
                              <span className="font-semibold">
                                {t('public.exam.correctAnswer')}:
                              </span>{' '}
                              {answer.correctAnswer}
                            </p>
                            {answer.explanation && (
                              <p className="text-muted-foreground">
                                {answer.explanation}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {quizzes.map((quiz, index) => {
            const isAnswered = (answers[quiz.quizId]?.length ?? 0) > 0
            return (
              <Card
                key={quiz.quizId}
                className={`shadow-sm ${!isAnswered ? 'border-2 border-orange-400 bg-orange-50/30' : ''}`}
              >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <ShieldQuestion className="h-4 w-4 text-primary" />
                      {t('public.exam.questionCount', {
                        current: index + 1,
                      })}{' '}
                      •{' '}
                      {t(`public.exam.questionType.${quiz.type}`) || quiz.type}
                    </div>
                    {!isAnswered && (
                      <Badge
                        variant="warning"
                        className="bg-orange-500 text-white"
                      >
                        {t('public.exam.notAnswered')}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl">{quiz.text}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {quiz.type === 'SINGLE_CHOICE' ||
                    quiz.type === 'TRUE_FALSE' ? (
                    <RadioGroup
                      value={answers[quiz.quizId]?.[0] ?? ''}
                      onValueChange={value =>
                        handleSingleSelect(quiz.quizId, value)
                      }
                      className="space-y-3"
                    >
                      {quiz.options?.map((option, optionIndex) => {
                        const key = getChoiceKey(optionIndex)
                        const optionId = `${quiz.quizId}-${key}`
                        return (
                          <label
                            key={optionId}
                            htmlFor={optionId}
                            className="flex cursor-pointer gap-3 rounded-lg border p-3 hover:border-primary"
                          >
                            <RadioGroupItem
                              id={optionId}
                              value={key}
                              className="mt-1"
                            />
                            <div>
                              <p className="font-semibold">
                                {key}. {option.text}
                              </p>
                            </div>
                          </label>
                        )
                      })}
                    </RadioGroup>
                  ) : (
                    <div className="space-y-3">
                      {quiz.options?.map((option, optionIndex) => {
                        const key = getChoiceKey(optionIndex)
                        const optionId = `${quiz.quizId}-${key}`
                        const checked =
                          answers[quiz.quizId]?.includes(key) || false
                        return (
                          <label
                            key={optionId}
                            htmlFor={optionId}
                            className="flex cursor-pointer gap-3 rounded-lg border p-3 hover:border-primary"
                          >
                            <Checkbox
                              id={optionId}
                              checked={checked}
                              onCheckedChange={() =>
                                handleMultipleToggle(quiz.quizId, key)
                              }
                              className="mt-1"
                            />
                            <div>
                              <p className="font-semibold">
                                {key}. {option.text}
                              </p>
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card>
          <CardContent className="flex flex-col gap-4 pt-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">
                {t('public.exam.submissionInstructions')}
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {t('public.exam.startedAt')}{' '}
                {new Date(startedAt).toLocaleTimeString()}
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={() => handleSubmit()}
                className="gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('public.exam.submitting')}
                  </>
                ) : (
                  <>
                    <BookOpenCheck className="h-4 w-4" />
                    {t('public.exam.submitExam')}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Confirmation Dialog for Unanswered Questions */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('public.exam.submitWithUnanswered')}</DialogTitle>
              <DialogDescription>
                You have{' '}
                {quizzes.length -
                  Object.keys(answers).filter(
                    key => answers[Number(key)]?.length > 0
                  ).length}{' '}
                {t('public.exam.unansweredWarning')}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                {t('public.exam.confirmSubmit')}
              </p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowConfirmDialog(false)}
                disabled={submitting}
              >
                {t('public.exam.cancel')}
              </Button>
              <Button onClick={confirmSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {t('public.exam.submitting')}
                  </>
                ) : (
                  t('public.exam.yesSubmit')
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

export default StudentExamTaking
