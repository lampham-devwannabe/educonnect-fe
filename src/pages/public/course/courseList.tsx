import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BookOpen, Filter, X } from 'lucide-react'
import { fetchCourseList } from '@/services/api/courseApi'
import type { PaginatedResponse } from '@/models/paging'
import { Skeleton } from '@/components/ui/skeleton'
import type { Course } from '@/models/course'
import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/utils/formatCurrency'
import GlobalPagination from '@/components/GlobalPagination'
import CourseFilter, { type CourseFilterState } from './courseFilter'
import { Separator } from '@/components/ui/separator'

const CourseList = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { t } = useTranslation()

  const [courses, setCourses] = useState<PaginatedResponse<Course> | null>(null)
  const [loading, setLoading] = useState(true)
  const [showMobileFilter, setShowMobileFilter] = useState(false)

  // Filter states - applied filters
  const [courseName, setCourseName] = useState(searchParams.get('name') || '')
  const [tutorName, setTutorName] = useState(
    searchParams.get('tutorName') || ''
  )
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') || '')

  // Pagination & Sort
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get('page') || '0')
  )
  const [pageSize] = useState(12)
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'id')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(
    (searchParams.get('sortDirection') as 'asc' | 'desc') || 'desc'
  )

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true)

      const minPriceValue = minPrice ? parseFloat(minPrice) : undefined
      const maxPriceValue = maxPrice ? parseFloat(maxPrice) : undefined

      const data = await fetchCourseList(
        currentPage,
        pageSize,
        sortBy,
        sortDirection,
        courseName || undefined,
        minPriceValue,
        maxPriceValue,
        tutorName || undefined
      )

      if (data) {
        setCourses(data)
      }
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }, [
    currentPage,
    pageSize,
    sortBy,
    sortDirection,
    courseName,
    tutorName,
    minPrice,
    maxPrice,
  ])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  useEffect(() => {
    const params: Record<string, string> = {}
    if (courseName) params.name = courseName
    if (tutorName) params.tutorName = tutorName
    if (minPrice) params.minPrice = minPrice
    if (maxPrice) params.maxPrice = maxPrice
    if (currentPage > 0) params.page = currentPage.toString()
    if (sortBy !== 'id') params.sortBy = sortBy
    if (sortDirection !== 'desc') params.sortDirection = sortDirection

    setSearchParams(params)
  }, [
    courseName,
    tutorName,
    minPrice,
    maxPrice,
    currentPage,
    sortBy,
    sortDirection,
    setSearchParams,
  ])

  const handleCourseClick = (courseId: number) => {
    navigate(`/course/${courseId}`)
  }

  const handleSearch = (newFilters: CourseFilterState) => {
    setCourseName(newFilters.courseName)
    setTutorName(newFilters.tutorName)
    setMinPrice(newFilters.minPrice)
    setMaxPrice(newFilters.maxPrice)
    setSortBy(newFilters.sortBy)
    setSortDirection(newFilters.sortDirection)
    setCurrentPage(0)
    setShowMobileFilter(false)
  }

  const handleClearFilters = () => {
    setCourseName('')
    setTutorName('')
    setMinPrice('')
    setMaxPrice('')
    setSortBy('id')
    setSortDirection('desc')
    setCurrentPage(0)
  }

  const hasActiveFilters =
    courseName ||
    tutorName ||
    minPrice ||
    maxPrice ||
    sortBy !== 'id' ||
    sortDirection !== 'desc'

  // Create filter state object
  const filterState: CourseFilterState = {
    courseName,
    tutorName,
    minPrice,
    maxPrice,
    sortBy,
    sortDirection,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section - Simplified */}
      <div className="bg-gradient-to-r from-pink-50 to-blue-50 border-b border-gray-200">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl md:text-5xl font-bold mb-3 flex items-center justify-center gap-3 text-gray-900">
              {t('public.course.allCourses')}
            </h1>
            <p className="text-sm text-gray-600">
              {t('public.course.welcomeMessage')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <Button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            variant="outline"
            className="flex items-center gap-2 px-4 py-2 h-10"
          >
            <Filter className="h-4 w-4" />
            {t('public.course.filters')}{' '}
            {hasActiveFilters &&
              `(${[courseName, tutorName, minPrice, maxPrice].filter(Boolean).length})`}
          </Button>
        </div>

        {/* Mobile Filter Slide-in Panel */}
        {showMobileFilter && (
          <div className="bg-black/50 w-full h-screen fixed top-0 left-0 z-[9999] overflow-auto">
            <button
              id="toggleClose"
              onClick={() => setShowMobileFilter(false)}
              className="fixed top-2 right-4 z-[100] rounded-full bg-white p-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3 fill-red-600"
                viewBox="0 0 320.591 320.591"
              >
                <path
                  d="M30.391 318.583a30.37 30.37 0 0 1-21.56-7.288c-11.774-11.844-11.774-30.973 0-42.817L266.643 10.665c12.246-11.459 31.462-10.822 42.921 1.424 10.362 11.074 10.966 28.095 1.414 39.875L51.647 311.295a30.366 30.366 0 0 1-21.256 7.288z"
                  data-original="#000000"
                ></path>
                <path
                  d="M287.9 318.583a30.37 30.37 0 0 1-21.257-8.806L8.83 51.963C-2.078 39.225-.595 20.055 12.143 9.146c11.369-9.736 28.136-9.736 39.504 0l259.331 257.813c12.243 11.462 12.876 30.679 1.414 42.922-.456.487-.927.958-1.414 1.414a30.368 30.368 0 0 1-23.078 7.288z"
                  data-original="#000000"
                ></path>
              </svg>
            </button>
            <div className="h-full w-72 bg-white overflow-y-auto pb-20">
              <div className="w-full p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {t('public.course.filters')}
                  </h2>
                </div>
                <CourseFilter
                  filters={filterState}
                  onSearch={handleSearch}
                  onResetFilters={handleClearFilters}
                />
              </div>
            </div>
          </div>
        )}

        {/* Desktop Layout: Sidebar + Content */}
        <div className="flex gap-6">
          {/* Left Sidebar - Desktop Only */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <Card className="sticky top-4 h-fit">
              <CardContent className="p-6">
                <CourseFilter
                  filters={filterState}
                  onSearch={handleSearch}
                  onResetFilters={handleClearFilters}
                />
              </CardContent>
            </Card>
          </aside>

          {/* Right Content - Course Grid */}
          <main className="flex-1 min-w-0">
            {/* Course Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <CardContent className="p-4 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : courses?.content && courses.content.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses.content.map((course: Course) => (
                    <div
                      key={course.id}
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group cursor-pointer"
                      onClick={() => handleCourseClick(course.id)}
                    >
                      {/* Course Image */}
                      <div
                        className={`relative h-48 flex items-center justify-center overflow-hidden ${course.pictureUrl
                            ? 'bg-gradient-to-br from-gray-200 to-gray-400'
                            : 'bg-[#614BD4]'
                          }`}
                      >
                        {course.pictureUrl ? (
                          <img
                            src={course.pictureUrl}
                            alt={course.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <BookOpen className="h-16 w-16 text-white" />
                        )}
                        {/* Type Badge - Top Left */}
                        <Badge className="absolute top-4 left-4 bg-orange-500 hover:bg-orange-600 text-white">
                          {course.type === 'ONLINE'
                            ? t('public.course.typeOnline')
                            : t('public.course.typeSelfPaced')}
                        </Badge>
                      </div>

                      <div className="p-6 space-y-4">
                        {/* Course Title */}
                        <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 min-h-[3.5rem]">
                          {course.name}
                        </h3>

                        {/* Description */}
                        <p className="text-sm text-gray-600 line-clamp-2 min-h-[2.5rem]">
                          {course.description ||
                            t('public.course.noDescription')}
                        </p>

                        <Separator />

                        {/* Rating and Price */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {/* Tutor Info */}
                            {course.tutor && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                {course.tutor.avatar ? (
                                  <img
                                    src={course.tutor.avatar}
                                    alt={`${course.tutor.firstName} ${course.tutor.lastName}`}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-8 h-8 bg-[#6750db] rounded-full flex items-center justify-center text-white font-semibold">
                                    {course.tutor.firstName.charAt(0)}
                                  </div>
                                )}
                                <span>
                                  {course.tutor.firstName}{' '}
                                  {course.tutor.lastName}
                                </span>
                              </div>
                            )}
                          </div>
                          <span className="text-xl font-bold text-[#6750db]">
                            {course.price
                              ? formatCurrency(course.price)
                              : t('public.course.free')}
                            {course.price && 'đ'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {courses.totalPages > 1 && (
                  <div className="mt-8">
                    <GlobalPagination
                      currentPage={currentPage + 1}
                      totalPages={courses.totalPages}
                      totalItems={courses.totalElements}
                      currentPageDataLength={courses.content?.length || 0}
                      onPageChange={page => setCurrentPage(page - 1)}
                      pageSize={pageSize}
                    />
                  </div>
                )}
              </>
            ) : (
              <Card className="border-2 border-dashed border-gray-300">
                <CardContent className="py-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <BookOpen className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {t('public.course.noCoursesFound')}
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {t('public.course.noCoursesMessage')}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      onClick={handleClearFilters}
                      size="lg"
                      className="bg-[--primary] hover:bg-[#6750db]"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t('public.course.clearFilters')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default CourseList
