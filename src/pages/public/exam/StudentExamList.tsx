import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpenCheck, Loader2, RefreshCw, GraduationCap } from 'lucide-react'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import { useToast } from '@/hooks/useToast'
import { getExamList } from '@/services/api/examApi'
import { getUserClasses } from '@/services/api/classApi'
import type { ExamShortInfo } from '@/models/exam'
import type { PaginatedResponse } from '@/models/paging'
import type { Class } from '@/models/class'

const PAGE_SIZE = 6

const StudentExamList = () => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()

  const [page, setPage] = useState(0)
  const [examPage, setExamPage] =
    useState<PaginatedResponse<ExamShortInfo> | null>(null)
  const [classes, setClasses] = useState<Class[]>([])
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null)
  const [isLoadingClasses, setIsLoadingClasses] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load user classes on mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setIsLoadingClasses(true)
        const userClasses = await getUserClasses()
        setClasses(userClasses)

        // Get classId from URL params if present
        const classIdParam = searchParams.get('classId')
        if (
          classIdParam &&
          userClasses.some(c => c.classId === Number(classIdParam))
        ) {
          setSelectedClassId(Number(classIdParam))
        } else if (userClasses.length > 0) {
          // Default to first class if no param or invalid param
          setSelectedClassId(userClasses[0].classId)
        }
      } catch (err) {
        console.error('Failed to fetch classes', err)
        toast({
          title: t('public.exam.error'),
          description: t('public.exam.unableToLoadClasses'),
          variant: 'destructive',
        })
      } finally {
        setIsLoadingClasses(false)
      }
    }

    fetchClasses()
  }, [])

  const fetchExams = useCallback(
    async (
      classId: number,
      pageIndex: number,
      options?: { showSpinner?: boolean }
    ) => {
      setError(null)

      if (options?.showSpinner) {
        setIsRefreshing(true)
      } else {
        setIsLoading(true)
      }

      try {
        const data = await getExamList(classId, pageIndex, PAGE_SIZE)
        setExamPage(data)
        if (options?.showSpinner) {
          toast({
            title: t('public.exam.examListRefreshed'),
            description: t('public.exam.pickAssessment'),
          })
        }
      } catch (err) {
        console.error('Failed to fetch exams', err)
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load exams, please try again.'
        )
      } finally {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    },
    [toast]
  )

  useEffect(() => {
    if (selectedClassId !== null) {
      fetchExams(selectedClassId, page)
    }
  }, [selectedClassId, page, fetchExams])

  const handleClassChange = (classId: string) => {
    const newClassId = Number(classId)
    setSelectedClassId(newClassId)
    setPage(0) // Reset to first page when changing class
    setSearchParams({ classId: classId })
  }

  const handlePageChange = (nextPage: number) => {
    if (
      nextPage < 0 ||
      (examPage && nextPage >= (examPage.totalPages || 1)) ||
      nextPage === page
    ) {
      return
    }
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPaginationItems = () => {
    if (!examPage) return null

    const { totalPages, number } = examPage
    const items = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 0; i < totalPages; i++) {
        items.push(
          <PaginationItem key={`page-${i}`}>
            <PaginationLink
              isActive={i === number}
              onClick={() => handlePageChange(i)}
              className="cursor-pointer"
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        )
      }
      return items
    }

    items.push(
      <PaginationItem key="first">
        <PaginationLink
          isActive={number === 0}
          onClick={() => handlePageChange(0)}
          className="cursor-pointer"
        >
          1
        </PaginationLink>
      </PaginationItem>
    )

    if (number > 2) {
      items.push(
        <PaginationItem key="ellipsis-start">
          <PaginationEllipsis />
        </PaginationItem>
      )
    }

    const start = Math.max(1, number - 1)
    const end = Math.min(totalPages - 2, number + 1)

    for (let i = start; i <= end; i++) {
      items.push(
        <PaginationItem key={`middle-${i}`}>
          <PaginationLink
            isActive={i === number}
            onClick={() => handlePageChange(i)}
            className="cursor-pointer"
          >
            {i + 1}
          </PaginationLink>
        </PaginationItem>
      )
    }

    if (number < totalPages - 3) {
      items.push(
        <PaginationItem key="ellipsis-end">
          <PaginationEllipsis />
        </PaginationItem>
      )
    }

    items.push(
      <PaginationItem key="last">
        <PaginationLink
          isActive={number === totalPages - 1}
          onClick={() => handlePageChange(totalPages - 1)}
          className="cursor-pointer"
        >
          {totalPages}
        </PaginationLink>
      </PaginationItem>
    )

    return items
  }

  const handleStartExam = (examId: number) => {
    navigate(`/learning/exams/${examId}`)
  }

  const handleRefresh = () => {
    if (selectedClassId !== null) {
      fetchExams(selectedClassId, page, { showSpinner: true })
    }
  }

  const renderLoadingState = () => (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, idx) => (
          <Card key={`stat-skeleton-${idx}`}>
            <CardContent className="space-y-3 pt-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <GlobalSkeletonLoader count={6} width="100%" height={220} />
      </div>
    </div>
  )

  if (isLoadingClasses || (isLoading && selectedClassId === null)) {
    return renderLoadingState()
  }

  // If no classes available
  if (!isLoadingClasses && classes.length === 0) {
    return (
      <div className="bg-muted/20">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <GraduationCap className="h-12 w-12 text-muted-foreground" />
              <div>
                <h3 className="text-xl font-semibold">
                  {t('public.exam.noClassesEnrolled')}
                </h3>
                <p className="text-muted-foreground">
                  {t('public.exam.needToEnroll')}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-muted/20">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('public.exam.examList')}
            </h1>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="w-full gap-2 md:w-auto"
            disabled={isRefreshing || selectedClassId === null}
          >
            {isRefreshing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('public.exam.refreshing')}
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                {t('public.exam.refreshList')}
              </>
            )}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>{t('public.exam.unableToLoadExams')}</AlertTitle>
            <AlertDescription className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <span>{error}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  selectedClassId !== null && fetchExams(selectedClassId, page)
                }
                disabled={selectedClassId === null}
              >
                {t('public.exam.tryAgain')}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Class Tabs - All Classes Visible */}
        <div className="flex flex-wrap gap-2">
          {classes.map(classItem => (
            <button
              key={classItem.classId}
              onClick={() => handleClassChange(classItem.classId.toString())}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                selectedClassId === classItem.classId
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              )}
            >
              <GraduationCap className="h-4 w-4" />
              <span className="max-w-[200px] truncate">
                {classItem.classTitle}
              </span>
            </button>
          ))}
        </div>

        {/* Exam List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {[...Array(6)].map((_, idx) => (
                  <Card key={`skeleton-${idx}`}>
                    <CardContent className="space-y-4 pt-6">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-2 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : !examPage || examPage.content.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                  <BookOpenCheck className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <h3 className="text-xl font-semibold">
                      {t('public.exam.nothingToShow')}
                    </h3>
                    <p className="text-muted-foreground">
                      {t('public.exam.examsWillAppear')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-1 xl:grid-cols-2">
                {examPage.content.map(exam => (
                  <Card
                    key={exam.examId}
                    className="flex h-full flex-col border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                  >
                    <CardHeader className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={exam.submitted ? 'success' : 'warning'}
                          className="uppercase"
                        >
                          {exam.submitted
                            ? t('public.exam.submitted')
                            : t('public.exam.notSubmitted')}
                        </Badge>
                      </div>
                      <CardTitle className="text-2xl">
                        {exam.examTitle}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {exam.lessonTitle}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col gap-4">
                      <div className="grid gap-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">
                            {t('public.exam.bestScore')}
                          </span>
                          <span className="font-semibold">
                            {exam.bestScore !== null
                              ? `${exam.bestScore.toFixed(1)}%`
                              : t('public.exam.noScoreYet')}
                          </span>
                        </div>
                        <Progress value={exam.bestScore ?? 0} />
                        <div className="flex items-center justify-between text-muted-foreground">
                          <span>{t('public.exam.totalAttempts')}</span>
                          <span className="font-medium text-foreground">
                            {exam.submissionCount}
                          </span>
                        </div>
                      </div>

                      <Button
                        onClick={() => handleStartExam(exam.examId)}
                        className="mt-auto w-full"
                      >
                        {exam.submitted
                          ? t('public.exam.retakeExam')
                          : t('public.exam.startExam')}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

        {examPage && examPage.totalPages > 1 && (
          <Pagination className="pt-2">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(page - 1)}
                  className={
                    !examPage || examPage.first
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>
              {renderPaginationItems()}
              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(page + 1)}
                  className={
                    !examPage || examPage.last
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  )
}

export default StudentExamList
