import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Calendar, Users, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import GlobalSkeletonLoader from '@/components/GlobalSkeletonLoader'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { getClassListofTutor } from '@/services/api/classApi'
import type { ClassListResponse } from '@/models/class'
import type { PaginatedResponse } from '@/models/paging'
import { useToast } from '@/hooks/useToast'

const PAGE_SIZE = 9

const ClassList = () => {
  const { t } = useTranslation()
  const [classesData, setClassesData] =
    useState<PaginatedResponse<ClassListResponse> | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const { toast } = useToast()

  const handleFetchClasses = useCallback(
    async (page: number) => {
      try {
        setIsLoading(true)
        const response = await getClassListofTutor(page, PAGE_SIZE)
        setClassesData(response)
      } catch (error) {
        console.error('Error fetching classes:', error)
        toast({
          title: t('common.error'),
          description: t('classList.errorLoading'),
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    },
    [toast]
  )

  useEffect(() => {
    handleFetchClasses(currentPage)
  }, [currentPage, handleFetchClasses])

  const handleNavigateToDetail = useCallback(
    (classId: number) => {
      navigate(`/dashboard/tutor/class/${classId}`)
    },
    [navigate]
  )

  const handleCreateClass = useCallback(() => {
    navigate('/dashboard/class-register')
  }, [navigate])

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const formatDate = useCallback((dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }, [])

  const getStatusBadge = useCallback((startDate: string, endDate: string) => {
    const now = new Date()
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (now < start) {
      return <Badge variant="secondary">{t('classList.upcoming')}</Badge>
    }
    if (now > end) {
      return <Badge variant="outline">{t('classList.ended')}</Badge>
    }
    return <Badge variant="green">{t('classList.ongoing')}</Badge>
  }, [])

  // Tính toán các biến phân trang
  const isFirstPage = currentPage === 0
  const isLastPage = currentPage === (classesData?.totalPages ?? 1) - 1
  const totalPages = classesData?.totalPages ?? 0

  // Hàm tạo danh sách số trang với ellipsis
  const getPageNumbers = useCallback((): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    if (currentPage < 3) {
      return [0, 1, 2, 3, 4, 'ellipsis', totalPages - 1]
    }

    if (currentPage > totalPages - 4) {
      return [
        0,
        'ellipsis',
        totalPages - 5,
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
      ]
    }

    return [
      0,
      'ellipsis',
      currentPage - 1,
      currentPage,
      currentPage + 1,
      'ellipsis',
      totalPages - 1,
    ]
  }, [currentPage, totalPages])

  if (isLoading) {
    return <GlobalSkeletonLoader />
  }

  const classes = classesData?.content || []
  const isEmpty = classes.length === 0

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('classList.title')}</h1>
          <p className="text-muted-foreground mt-2">
            {t('classList.subtitle')}
          </p>
        </div>
        <Button onClick={handleCreateClass}>{t('classList.createNew')}</Button>
      </div>

      {isEmpty ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {t('classList.noClasses')}
            </h3>
            <p className="text-muted-foreground mb-4">
              {t('classList.createFirstClass')}
            </p>
            <Button onClick={handleCreateClass}>
              {t('classList.createClass')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {classes.map(classItem => (
              <Card
                key={classItem.id}
                className="cursor-pointer transition-shadow hover:shadow-lg"
                onClick={() => handleNavigateToDetail(classItem.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="flex-1 text-lg line-clamp-2">
                      {classItem.title}
                    </CardTitle>
                    {getStatusBadge(classItem.startDate, classItem.endDate)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="h-4 w-4 flex-shrink-0" />
                    <span className="line-clamp-1">
                      {classItem.course.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 flex-shrink-0" />
                    <span className="line-clamp-1">
                      {formatDate(classItem.startDate)} -{' '}
                      {formatDate(classItem.endDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    <span className="font-medium">
                      {classItem.currentStudents}/{classItem.maxStudents}
                    </span>
                    <span className="text-muted-foreground">
                      {t('classList.students')}
                    </span>
                  </div>

                  <div className="pt-4 border-t">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={e => {
                        e.stopPropagation()
                        handleNavigateToDetail(classItem.id)
                      }}
                    >
                      {t('classList.viewDetails')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={e => {
                    e.preventDefault()
                    if (!isFirstPage && !isLoading) {
                      handlePageChange(currentPage - 1)
                    }
                  }}
                  className={
                    isFirstPage || isLoading
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>

              {getPageNumbers().map((page, index) =>
                page === 'ellipsis' ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={e => {
                        e.preventDefault()
                        if (!isLoading) {
                          handlePageChange(page as number)
                        }
                      }}
                      isActive={currentPage === page}
                      className={
                        isLoading
                          ? 'pointer-events-none opacity-50'
                          : 'cursor-pointer'
                      }
                    >
                      {(page as number) + 1}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={e => {
                    e.preventDefault()
                    if (!isLastPage && !isLoading) {
                      handlePageChange(currentPage + 1)
                    }
                  }}
                  className={
                    isLastPage || isLoading
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </div>
  )
}

export default ClassList
