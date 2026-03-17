import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, Search, X, Filter } from 'lucide-react'
import { ClassCard } from '@/components/ui/classCard'
import { getUserClasses } from '@/services/api/classApi'
import { toast } from '@/hooks/useToast'
import type { Class } from '@/models/class'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export const StudentClassesPage = () => {
  const { t } = useTranslation()
  const [studentClasses, setStudentClasses] = useState<Class[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Local filter states (not yet applied)
  const [localClassTitle, setLocalClassTitle] = useState('')
  const [localTutorName, setLocalTutorName] = useState('')
  const [localStartDate, setLocalStartDate] = useState('')
  const [localEndDate, setLocalEndDate] = useState('')

  // Applied filter states (sent to API)
  const [appliedClassTitle, setAppliedClassTitle] = useState('')
  const [appliedTutorName, setAppliedTutorName] = useState('')
  const [appliedStartDate, setAppliedStartDate] = useState('')
  const [appliedEndDate, setAppliedEndDate] = useState('')

  // Fetch classes với filter params
  const fetchStudentClasses = useCallback(async () => {
    try {
      setIsLoading(true)
      const classes = await getUserClasses(
        appliedClassTitle || undefined,
        appliedStartDate || undefined,
        appliedEndDate || undefined,
        appliedTutorName || undefined
      )
      setStudentClasses(classes)
    } catch (error) {
      console.error('Failed to fetch student classes:', error)
      toast({
        title: t('common.error'),
        description: t('profilePage.failedToLoadClasses'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [appliedClassTitle, appliedStartDate, appliedEndDate, appliedTutorName, t])

  // Gọi API khi filter thay đổi
  useEffect(() => {
    fetchStudentClasses()
  }, [fetchStudentClasses])

  // Apply filters (search button handler)
  const handleSearch = () => {
    setAppliedClassTitle(localClassTitle)
    setAppliedTutorName(localTutorName)
    setAppliedStartDate(localStartDate)
    setAppliedEndDate(localEndDate)
  }

  // Clear tất cả filters
  const handleClearFilters = () => {
    setLocalClassTitle('')
    setLocalTutorName('')
    setLocalStartDate('')
    setLocalEndDate('')
    setAppliedClassTitle('')
    setAppliedTutorName('')
    setAppliedStartDate('')
    setAppliedEndDate('')
  }

  // Check có filter nào đang active không
  const hasActiveFilters =
    appliedClassTitle || appliedTutorName || appliedStartDate || appliedEndDate

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-3 text-gray-900">
              {t('studentClasses.pageTitle')}
            </h1>
            <p className="text-lg text-gray-600">
              {t('studentClasses.pageSubtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Filter Sidebar Layout */}
        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <Card className="sticky top-4 h-fit">
              <CardContent className="p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-[--primary]" />
                    <h2 className="font-bold text-lg text-gray-900">
                      {t('studentClasses.filters')}
                    </h2>
                  </div>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearFilters}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 -mr-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <Search className="h-4 w-4 text-gray-500" />
                    {t('studentClasses.classTitle')}
                  </label>
                  <Input
                    placeholder={t('studentClasses.searchByTitle')}
                    value={localClassTitle}
                    onChange={e => setLocalClassTitle(e.target.value)}
                    className="h-10"
                  />
                </div>

                {/* Tutor Name Search */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-900">
                    {t('studentClasses.tutorName')}
                  </label>
                  <Input
                    placeholder={t('studentClasses.searchByTutor')}
                    value={localTutorName}
                    onChange={e => setLocalTutorName(e.target.value)}
                    className="h-10"
                  />
                </div>

                {/* Date Range Filters */}
                <div className="border-t border-gray-200 pt-4 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t('studentClasses.dateRange')}
                  </h3>

                  {/* Start Date */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700">
                      {t('studentClasses.startDate')}
                    </label>
                    <Input
                      type="date"
                      value={localStartDate}
                      onChange={e => setLocalStartDate(e.target.value)}
                      className="h-10"
                    />
                  </div>

                  {/* End Date */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700">
                      {t('studentClasses.endDate')}
                    </label>
                    <Input
                      type="date"
                      value={localEndDate}
                      onChange={e => setLocalEndDate(e.target.value)}
                      className="h-10"
                      min={localStartDate || undefined}
                    />
                  </div>
                </div>

                {/* Search Button */}
                <Button
                  onClick={handleSearch}
                  className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white"
                >
                  <Search className="h-4 w-4 mr-2" />
                  {t('public.course.filter.searchButton')}
                </Button>

                {/* Clear All Button */}
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {t('studentClasses.clearAllFilters')}
                  </Button>
                )}
              </CardContent>
            </Card>
          </aside>

          {/* Right Content - Classes Grid */}
          <main className="flex-1 min-w-0">
            {/* Mobile Filter */}
            <div className="lg:hidden mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    {t('studentClasses.filters')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Class Title */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('studentClasses.classTitle')}
                    </label>
                    <Input
                      placeholder={t('studentClasses.searchByTitle')}
                      value={localClassTitle}
                      onChange={e => setLocalClassTitle(e.target.value)}
                    />
                  </div>

                  {/* Tutor Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('studentClasses.tutorName')}
                    </label>
                    <Input
                      placeholder={t('studentClasses.searchByTutor')}
                      value={localTutorName}
                      onChange={e => setLocalTutorName(e.target.value)}
                    />
                  </div>

                  {/* Date Range */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        {t('studentClasses.startDate')}
                      </label>
                      <Input
                        type="date"
                        value={localStartDate}
                        onChange={e => setLocalStartDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        {t('studentClasses.endDate')}
                      </label>
                      <Input
                        type="date"
                        value={localEndDate}
                        onChange={e => setLocalEndDate(e.target.value)}
                        min={localStartDate || undefined}
                      />
                    </div>
                  </div>

                  {/* Search Button */}
                  <Button
                    onClick={handleSearch}
                    className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    {t('public.course.filter.searchButton')}
                  </Button>

                  {/* Clear Button */}
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      onClick={handleClearFilters}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t('studentClasses.clearAllFilters')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="text-gray-600">
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('common.loading')}</span>
                  </div>
                ) : (
                  <span>
                    {t('studentClasses.showing')}{' '}
                    <span className="font-bold text-[--primary]">
                      {studentClasses.length}
                    </span>{' '}
                    {studentClasses.length === 1
                      ? t('studentClasses.class')
                      : t('studentClasses.classes')}
                  </span>
                )}
              </div>
            </div>

            {/* Classes Grid */}
            {isLoading ? (
              <div className="flex items-center justify-center h-[400px]">
                <div className="text-center space-y-4">
                  <Loader2 className="h-12 w-12 animate-spin text-[--primary] mx-auto" />
                  <p className="text-gray-600">{t('common.loading')}</p>
                </div>
              </div>
            ) : studentClasses.length === 0 ? (
              <Card className="border-2 border-dashed border-gray-300">
                <CardContent className="py-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <div className="text-4xl">
                      {hasActiveFilters ? '🔍' : '📚'}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {hasActiveFilters
                      ? t('studentClasses.noMatchingClasses')
                      : t('profilePage.noClassesEnrolled')}
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {hasActiveFilters
                      ? t('studentClasses.tryAdjustingFilters')
                      : t('profilePage.exploreClasses')}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      onClick={handleClearFilters}
                      size="lg"
                      className="bg-[--primary] hover:bg-[#6750db]"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t('studentClasses.clearAllFilters')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {studentClasses.map(classItem => (
                  <ClassCard key={classItem.classId} classData={classItem} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default StudentClassesPage
