import React, { useCallback, useState, useEffect, Suspense, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Star, GraduationCap, Filter, BookOpen, Loader2 } from 'lucide-react'

import GlobalPagination from '@/components/GlobalPagination'
import TutorFilter, { type FilterState } from './tutorFilter'
import {
  fetchTutors,
  searchTutor,
  searchTutorForGuest,
} from '@/services/api/tutorApi'
import {
  type SearchFilters,
  logViewEvent,
  logClickEvent,
  initSearchSession,
  updateSearchSession,
  getSearchContextData,
  clearSearchContext,
} from '@/services/interactionLogger'
import { useUserRole } from '@/redux/hook'
import type { TutorData } from '@/models/tutorProfile'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'

interface TutorCardProps {
  href: string
  name: string
  avatarUrl?: string | null
  headline?: string
  teachingStyle?: string[]
  studentCount?: string
  rating?: number
  numberReviews?: number
  totalLessons?: string
  tutorId: string
  sessionId: string
  userId?: string
  rank: number
  filters: SearchFilters
  onView: (tutorId: string, rank: number) => void // New prop for view tracking
}

export default function AllTutor(): React.ReactElement {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-[300px] rounded-xl" />}>
      <AllTutorComponent />
    </Suspense>
  )
}

function AllTutorComponent(): React.ReactElement {
  const { t } = useTranslation()

  // Khởi tạo trạng thái bộ lọc
  const [filters, setFilters] = useState<FilterState>({
    query: '',
    subject: '',
    levels: [],
    tags: [],
    rating: null,
    availabilities: [],
    price: {
      min: 50000,
      max: 500000,
    },
    page: 1,
    size: 9,
  })

  // Add applied filters state - separate from current filter state
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(filters)

  const [userData, setUserData] = useState<TutorData[] | null>(null)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [totalData, setTotalData] = useState<number>(0)
  const [toggleFilter, setToggleFilter] = useState<boolean>(true)
  const [tutors, setTutors] = useState<TutorData[]>([])
  const [sessionId, setSessionId] = useState<string>('')
  const [viewedTutors, setViewedTutors] = useState<Set<string>>(new Set()) // Track viewed tutors
  const { userInfo } = useUserRole()
  const isLoggedIn = !!userInfo?.userId
  const language = i18n.language
  const [isSearching, setIsSearching] = useState<boolean>(false)

  useEffect(() => {
    const generateSessionId = () => {
      return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    setSessionId(generateSessionId())
  }, [])

  // Handle apply filters - this updates appliedFilters and triggers API call
  const handleApplyFilters = () => {
    const newFilters = { ...filters, page: 1 }
    setFilters(newFilters) // Keep in sync
    setAppliedFilters(newFilters) // Reset to page 1 when applying new filters

    // Clear existing search session when new filters are applied
    clearSearchContext()
  }

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const resetFilters = () => {
    const defaultFilters = {
      query: '',
      subject: '',
      levels: [],
      tags: [],
      rating: null,
      availabilities: [],
      price: {
        min: 50000,
        max: 500000,
      },
      page: 1,
      size: 9,
    }
    setFilters(defaultFilters)
    setAppliedFilters(defaultFilters)

    // Clear search session when resetting filters
    clearSearchContext()
  }

  // Xử lý thay đổi trang - UPDATED to sync both states
  const handlePageChange = (page: number) => {
    setAppliedFilters(prev => ({ ...prev, page }))
    setFilters(prev => ({ ...prev, page })) // Keep filters in sync
    // Scroll to top when page changes
    //window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const fetchFilteredTutors = useCallback(async (): Promise<void> => {
    setIsSearching(true)
    try {
      // Check if user is logged in
      if (!isLoggedIn) {
        // Guest user - only search by subject
        const result = await searchTutorForGuest(
          appliedFilters.subject || '',
          appliedFilters.page - 1,
          appliedFilters.size
        )

        if (result) {
          setUserData(result.tutors)
          setTotalData(result.pagination.totalElements)
          setTotalPages(result.pagination.totalPages)
          setTutors(result.tutors)
        } else {
          // Fallback to mock data
          const mockData = await fetchTutors()
          setUserData(mockData)
          setTotalData(mockData.length)
          setTotalPages(Math.ceil(mockData.length / appliedFilters.size))
          setTutors(mockData)
        }
      } else {
        const searchFilters: SearchFilters = {
          query: appliedFilters.query || undefined,
          subject: appliedFilters.subject || undefined,
          levels:
            appliedFilters.levels.length > 0
              ? appliedFilters.levels
              : undefined,
          tags:
            appliedFilters.tags.length > 0 ? appliedFilters.tags : undefined,
          price: {
            min: appliedFilters.price.min,
            max: appliedFilters.price.max,
          },
          availability:
            appliedFilters.availabilities.length > 0
              ? appliedFilters.availabilities.map(a => ({
                day: a.day,
                startTime: a.startTime,
                endTime: a.endTime,
              }))
              : undefined,
          rating: appliedFilters.rating ?? undefined,
        }

        const result = await searchTutor(
          searchFilters,
          appliedFilters.page - 1,
          appliedFilters.size,
          sessionId,
          userInfo?.userId || ''
        )

        if (result) {
          setUserData(result.tutors)
          setTotalData(result.pagination.totalElements)
          setTotalPages(result.pagination.totalPages)
          setTutors(result.tutors)

          // Initialize search session with backend response data (query and filters from backend)
          if (result.query || (result.filters && result.filters.length > 0)) {
            initSearchSession(result.query, result.filters)
          }
        } else {
          const mockData = await fetchTutors()
          setUserData(mockData)
          setTotalData(mockData.length)
          setTotalPages(Math.ceil(mockData.length / appliedFilters.size))
          setTutors(mockData)
        }
      }
    } catch (error) {
      console.error('Error fetching tutor data:', error)

      try {
        const mockData = await fetchTutors()
        setUserData(mockData)
        setTotalData(mockData.length)
        setTotalPages(Math.ceil(mockData.length / appliedFilters.size))
        setTutors(mockData)
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError)
      }
    } finally {
      setIsSearching(false)
    }
  }, [appliedFilters, sessionId, userInfo?.userId, isLoggedIn])

  useEffect(() => {
    if (sessionId) {
      fetchFilteredTutors()
    }
  }, [fetchFilteredTutors, sessionId, language])

  // Handle view tracking when tutor comes into viewport
  const handleTutorView = useCallback((tutorId: string, rank: number) => {
    if (!isLoggedIn || !userInfo?.userId || viewedTutors.has(tutorId)) {
      return
    }

    // Mark as viewed
    setViewedTutors(prev => new Set(prev).add(tutorId))

    // Log VIEW event
    const searchData = getSearchContextData()
    updateSearchSession({ tutorId, rank })

    logViewEvent(tutorId, userInfo.userId, searchData).catch(err =>
      console.error('Error logging view event:', err)
    )
  }, [isLoggedIn, userInfo?.userId, viewedTutors])

  // Reset viewed tutors when page or filters change
  useEffect(() => {
    setViewedTutors(new Set())
  }, [appliedFilters.page, appliedFilters])

  // Toggle filter trên mobile
  const handleToggleFilter = (): void => {
    setToggleFilter(!toggleFilter)
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="w-full bg-gradient-to-r from-pink-50 to-blue-50">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl md:text-4xl font-bold text-center text-navy-900">
            {t('public.tutor.exploreTutorship')}
          </h1>
          <div className="flex items-center justify-center mt-4 text-sm text-gray-500">
            <span>{t('tutor')}</span>
            <span className="mx-2">→</span>
            <span>{t('public.tutor.exploreTutorshipSubtitle')}</span>
          </div>
        </div>
      </div>
      <div className="container mx-auto pb-4 lg:py-8 px-4 md:px-6">
        <div className="flex flex-col md:flex-row gap-3 lg:gap-8">
          {/* Filter Sidebar - Desktop */}
          <div className="hidden lg:block w-full md:w-72 shrink-0">
            <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-28">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {t('public.tutor.filters')}
                </h2>
              </div>
              <TutorFilter
                filters={filters}
                onFilterChange={handleFilterChange}
                onApplyFilters={handleApplyFilters}
                onResetFilters={resetFilters}
                isGuest={!isLoggedIn} // Pass isGuest prop
              />
            </div>
          </div>

          {/* Filter Sidebar - Mobile */}
          <div className="">
            {!toggleFilter && (
              <div className="bg-black/50 w-full h-screen fixed top-0 left-0 z-[9999] overflow-auto">
                <button
                  id="toggleClose"
                  onClick={handleToggleFilter}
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
                        {t('public.tutor.filters')}
                      </h2>
                    </div>
                    <TutorFilter
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      onApplyFilters={() => {
                        handleApplyFilters()
                        handleToggleFilter()
                      }}
                      onResetFilters={resetFilters}
                      isGuest={!isLoggedIn} // Pass isGuest prop
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-2">
                <div className="lg:hidden w-full">
                  <Button
                    onClick={handleToggleFilter}
                    variant="outline"
                    className="flex items-center font-thin gap-1 px-2 py-0 h-[30px]"
                  >
                    <Filter className="h-4 w-4" />
                    {t('public.tutor.filters')}
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 relative">
              {/* Loading overlay when searching or changing page */}
              {isSearching && userData !== null && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-10 w-10 animate-spin text-[#614BD4]" />
                    <span className="text-sm text-gray-600 font-medium">
                      {t('common.loading')}
                    </span>
                  </div>
                </div>
              )}

              {userData === null || (isSearching && userData.length === 0) ? (
                Array(9)
                  .fill(0)
                  ?.map((_, index) => (
                    <div key={index} className="flex flex-col space-y-3">
                      <Skeleton className="h-80 w-[300px] rounded-xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                      </div>
                    </div>
                  ))
              ) : userData.length === 0 ? (
                // Show "No data found" message
                <div className="text-center text-gray-500 col-span-full py-10 text-lg">
                  {t('public.tutor.noTutors')}
                </div>
              ) : (
                tutors?.map((tutor, index) => {
                  const searchFilters: SearchFilters = {
                    query: appliedFilters.query || undefined,
                    subject: appliedFilters.subject || undefined,
                    levels:
                      appliedFilters.levels.length > 0
                        ? appliedFilters.levels
                        : undefined,
                    tags:
                      appliedFilters.tags.length > 0
                        ? appliedFilters.tags
                        : undefined,
                    price: appliedFilters.price,
                    availability:
                      appliedFilters.availabilities.length > 0
                        ? appliedFilters.availabilities.map(a => ({
                          day: a.day,
                          startTime: a.startTime,
                          endTime: a.endTime,
                        }))
                        : undefined,
                    rating: appliedFilters.rating ?? undefined,
                  }

                  return (
                    <TutorCard
                      key={tutor.id}
                      href={`/tutor/${tutor.id}`}
                      name={tutor.name}
                      avatarUrl={tutor.avatarUrl}
                      studentCount={
                        tutor.studentsCount ? String(tutor.studentsCount) : '0'
                      }
                      rating={tutor.rating}
                      numberReviews={tutor.numberReviews}
                      headline={tutor.headline}
                      teachingStyle={tutor.teachingStyle}
                      totalLessons={tutor.totalLessons}
                      tutorId={tutor.id}
                      sessionId={sessionId}
                      userId={userInfo?.userId}
                      rank={
                        (appliedFilters.page - 1) * appliedFilters.size +
                        index +
                        1
                      }
                      filters={searchFilters}
                      onView={handleTutorView}
                    />
                  )
                })
              )}
            </div>

            {/* Pagination - UPDATED to use appliedFilters.page */}
            {userData && totalPages > 1 && (
              <GlobalPagination
                currentPage={appliedFilters.page}
                totalPages={totalPages}
                totalItems={totalData}
                currentPageDataLength={userData.length}
                onPageChange={handlePageChange}
                pageSize={appliedFilters.size}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Updated TutorCard component with scroll-based view tracking
function TutorCard({
  href,
  name,
  avatarUrl,
  studentCount,
  rating,
  headline,
  teachingStyle,
  totalLessons,
  tutorId,
  userId,
  rank,
  onView,
}: TutorCardProps): React.ReactElement {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const cardRef = useRef<HTMLDivElement>(null)
  const hasBeenViewed = useRef(false)

  // Track when card comes into viewport
  useEffect(() => {
    if (!cardRef.current || hasBeenViewed.current) return

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          // If 50% of the card is visible, count as viewed
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            if (!hasBeenViewed.current) {
              hasBeenViewed.current = true
              onView(tutorId, rank)
            }
          }
        })
      },
      {
        threshold: 0.5, // Trigger when 50% visible
      }
    )

    observer.observe(cardRef.current)

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current)
      }
    }
  }, [tutorId, rank, onView])

  const handleCardClick = async (e: React.MouseEvent): Promise<void> => {
    e.stopPropagation()

    // Log CLICK event (different from VIEW)
    if (userId && userId !== 'guest') {
      const searchData = getSearchContextData()

      await logClickEvent(tutorId, userId, searchData).catch(err =>
        console.error('Error logging click event:', err)
      )
    }

    navigate(href)
  }

  const handleButtonClick = async (e: React.MouseEvent): Promise<void> => {
    e.stopPropagation()

    // Log CLICK event
    if (userId && userId !== 'guest') {
      const searchData = getSearchContextData()

      await logClickEvent(tutorId, userId, searchData).catch(err =>
        console.error('Error logging click event:', err)
      )
    }

    navigate(href)
  }

  return (
    <Card
      ref={cardRef}
      onClick={handleCardClick}
      className="group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer border-0 ring-1 ring-gray-200 hover:ring-[#614BD4] flex flex-col h-full"
    >
      {/* Avatar Section with Gradient Overlay */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#614BD4]">
            <span className="text-6xl font-bold text-white">
              {name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Stats Badge on Hover */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <Badge className="bg-white/90 text-gray-900 backdrop-blur-sm border-0 shadow-lg">
            <GraduationCap className="h-3 w-3 mr-1" />
            {studentCount} {t('students')}
          </Badge>
          {totalLessons && (
            <Badge className="bg-white/90 text-gray-900 backdrop-blur-sm border-0 shadow-lg">
              <BookOpen className="h-3 w-3 mr-1" />
              {totalLessons} {t('public.tutor.lessons')}
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-5 space-y-3 flex-1 flex flex-col">
        {/* Name and Rating Row */}
        <div className="space-y-1.5">
          {/* Name - Full width on its own line */}
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-lg text-gray-900 truncate group-hover:text-[#EF7D21] transition-colors flex-1">
              {name}
            </h3>

            {/* Rating Badge */}
            <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-50 to-orange-50 px-2.5 py-1.5 rounded-lg border border-yellow-200 shadow-sm flex-shrink-0">
              <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
              <span className="font-bold text-sm text-gray-900">
                {rating || 'N/A'}
              </span>
            </div>
          </div>

          {/* Headline - Full width with 2 lines */}
          {headline && (
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed min-h-[2.5rem]">
              {headline}
            </p>
          )}
        </div>

        {/* Teaching Style Tags */}
        {teachingStyle && teachingStyle.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {teachingStyle.slice(0, 3).map((style, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 border-blue-200 font-medium"
              >
                {style}
              </Badge>
            ))}
            {teachingStyle.length > 3 && (
              <Badge
                variant="secondary"
                className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 font-medium"
              >
                +{teachingStyle.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Stats Row - Desktop Only */}
        <div className="hidden sm:flex items-center gap-3 pt-2 border-t border-gray-100 mt-auto">
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
            <span className="font-medium">{t('public.tutor.available')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>
              {studentCount} {t('students')}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="px-5 pb-5 pt-0 mt-auto">
        <Button
          variant="default"
          className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white shadow-sm group-hover:shadow-md transition-all"
          onClick={handleButtonClick}
        >
          <span>{t('public.tutor.viewProfile')}</span>
          <svg
            className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Button>
      </CardFooter>
    </Card>
  )
}
