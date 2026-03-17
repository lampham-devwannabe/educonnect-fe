import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  BookOpen,
  Eye,
} from 'lucide-react'

import { toast } from '@/hooks/useToast'
import { deleteCourse, getAdminCourseList } from '@/services/api/courseApi'
import { fetchSyllabusList } from '@/services/api/syllabusApi'
import type { Syllabus } from '@/models/syllabus'
import type { PaginatedResponse } from '@/models/paging'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { CourseDetails } from '@/models/course'
import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/utils/formatCurrency'
import { Combobox, type ComboboxOption } from '@/components/ui/combobox'

const CourseManagement = () => {
  const { i18n, t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<CourseDetails> | null>(null)

  // Initialize states from URL parameters
  const [currentPage, setCurrentPage] = useState(() =>
    parseInt(searchParams.get('page') || '0')
  )
  const [pageSize, setPageSize] = useState(() =>
    parseInt(searchParams.get('pageSize') || '10')
  )
  const [sortBy, setSortBy] = useState<string>(
    () => searchParams.get('sortBy') || 'id'
  )
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(
    () => (searchParams.get('sortDir') as 'asc' | 'desc') || 'desc'
  )
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [courseToDelete, setCourseToDelete] = useState<CourseDetails | null>(
    null
  )
  const [isDeleting, setIsDeleting] = useState(false)

  // Filter states - Initialize from URL
  const [filterName, setFilterName] = useState(
    () => searchParams.get('search') || ''
  )
  const [filterMinPrice, setFilterMinPrice] = useState(
    () => searchParams.get('minPrice') || ''
  )
  const [filterMaxPrice, setFilterMaxPrice] = useState(
    () => searchParams.get('maxPrice') || ''
  )
  const [filterTutorName, setFilterTutorName] = useState(
    () => searchParams.get('tutor') || ''
  )
  const [filterSyllabusId, setFilterSyllabusId] = useState(
    () => searchParams.get('syllabus') || 'all'
  )
  const [filterType, setFilterType] = useState<'ONLINE' | 'SELF_PACED' | 'all'>(
    () => (searchParams.get('type') as 'ONLINE' | 'SELF_PACED' | 'all') || 'all'
  )
  const [syllabuses, setSyllabuses] = useState<Syllabus[]>([])
  const [syllabusOptions, setSyllabusOptions] = useState<ComboboxOption[]>([])

  useEffect(() => {
    loadSyllabuses()
  }, [])

  // Sync URL parameters when filter/pagination/sort state changes
  useEffect(() => {
    const params: Record<string, string> = {}

    if (filterName) params.search = filterName
    if (filterMinPrice) params.minPrice = filterMinPrice
    if (filterMaxPrice) params.maxPrice = filterMaxPrice
    if (filterTutorName) params.tutor = filterTutorName
    if (filterSyllabusId !== 'all') params.syllabus = filterSyllabusId
    if (filterType !== 'all') params.type = filterType
    if (currentPage > 0) params.page = currentPage.toString()
    if (pageSize !== 10) params.pageSize = pageSize.toString()
    if (sortBy !== 'id') params.sortBy = sortBy
    if (sortDirection !== 'desc') params.sortDir = sortDirection

    setSearchParams(params, { replace: true })
  }, [
    filterName,
    filterMinPrice,
    filterMaxPrice,
    filterTutorName,
    filterSyllabusId,
    filterType,
    currentPage,
    pageSize,
    sortBy,
    sortDirection,
  ])

  useEffect(() => {
    loadCourses()
  }, [
    i18n.language,
    currentPage,
    pageSize,
    sortBy,
    sortDirection,
    filterName,
    filterMinPrice,
    filterMaxPrice,
    filterTutorName,
    filterSyllabusId,
    filterType,
  ])

  // Update combobox options when language or syllabuses change
  useEffect(() => {
    if (syllabuses.length > 0) {
      const options: ComboboxOption[] = [
        { value: 'all', label: t('admin.course.allSyllabuses') },
        ...syllabuses.map(syllabus => ({
          value: syllabus.syllabusId.toString(),
          label: syllabus.name,
        })),
      ]
      setSyllabusOptions(options)
    }
  }, [syllabuses, i18n.language, t])

  const loadSyllabuses = async () => {
    try {
      const data = await fetchSyllabusList(0, 1000)
      if (data?.content) {
        setSyllabuses(data.content)
      }
    } catch (error) {
      console.error('Error loading syllabuses:', error)
    }
  }

  const loadCourses = async () => {
    try {
      setLoading(true)
      const data = await getAdminCourseList(
        currentPage,
        pageSize,
        sortBy,
        sortDirection,
        filterName || undefined,
        filterMinPrice ? parseFloat(filterMinPrice) : undefined,
        filterMaxPrice ? parseFloat(filterMaxPrice) : undefined,
        filterTutorName || undefined,
        filterSyllabusId !== 'all' ? parseInt(filterSyllabusId) : undefined,
        filterType !== 'all' ? filterType : undefined
      )
      if (data) {
        setPaginatedData(data)
      }
    } catch (error) {
      console.error('Error loading courses:', error)
      toast({
        title: 'Error',
        description: 'Failed to load courses',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    setCurrentPage(0)
    loadCourses()
  }

  const handleClearFilters = () => {
    setFilterName('')
    setFilterMinPrice('')
    setFilterMaxPrice('')
    setFilterTutorName('')
    setFilterSyllabusId('all')
    setFilterType('all')
    setCurrentPage(0)
    loadCourses()
  }

  const handleDeleteClick = (course: CourseDetails) => {
    setCourseToDelete(course)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!courseToDelete) return

    setIsDeleting(true)
    try {
      await deleteCourse(courseToDelete.id)
      toast({
        title: 'Success',
        description: 'Course deleted successfully',
      })
      loadCourses()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete course',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setCourseToDelete(null)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'PLANNED':
        return 'orange'
      case 'ONGOING':
        return 'green'
      case 'INACTIVE':
        return 'red'
      default:
        return 'outline'
    }
  }

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'ONLINE':
        return 'bg-blue-500 text-white text-center'
      case 'SELF_PACED':
        return 'bg-gray-500 text-white text-center'
      default:
        return 'bg-gray-100 text-gray-700 text-center'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-orange-600" />
            {t('admin.course.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.course.subtitle')}</p>
        </div>
        <Link to="/dashboard/course/create">
          <Button className="bg-white-600 hover:bg-gray-100">
            <Plus className="h-4 w-4 mr-2" />
            {t('admin.course.createCourse')}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            {/* Filter Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 max-w-full">
              {/* Course Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.courseName')}
                </label>
                <Input
                  placeholder={t('admin.course.searchPlaceholder')}
                  value={filterName}
                  onChange={e => setFilterName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Min Price */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.minPrice')}
                </label>
                <Input
                  type="number"
                  placeholder={t('admin.course.minPricePlaceholder')}
                  value={filterMinPrice}
                  onChange={e => setFilterMinPrice(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Max Price */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.maxPrice')}
                </label>
                <Input
                  type="number"
                  placeholder={t('admin.course.maxPricePlaceholder')}
                  value={filterMaxPrice}
                  onChange={e => setFilterMaxPrice(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Tutor Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.instructor')}
                </label>
                <Input
                  placeholder={t('admin.course.instructorPlaceholder')}
                  value={filterTutorName}
                  onChange={e => setFilterTutorName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Syllabus Select */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.syllabus')}
                </label>
                <Combobox
                  options={syllabusOptions}
                  value={filterSyllabusId}
                  onValueChange={setFilterSyllabusId}
                  placeholder={t('admin.course.selectSyllabus')}
                  searchPlaceholder={t(
                    'admin.course.searchSyllabusPlaceholder'
                  )}
                  emptyText={
                    t('admin.course.noSyllabusFound') || 'No syllabus found.'
                  }
                  className="w-full"
                />
              </div>

              {/* Course Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.type.label')}
                </label>
                <Select
                  value={filterType}
                  onValueChange={value =>
                    setFilterType(value as 'ONLINE' | 'SELF_PACED' | 'all')
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('admin.course.selectType')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t('admin.course.allTypes')}
                    </SelectItem>
                    <SelectItem value="ONLINE">
                      {t('admin.course.type.ONLINE')}
                    </SelectItem>
                    <SelectItem value="SELF_PACED">
                      {t('admin.course.type.SELF_PACED')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sort By */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.course.sortBy.label')}
                </label>
                <Select
                  value={`${sortBy}-${sortDirection}`}
                  onValueChange={value => {
                    const [field, dir] = value.split('-')
                    setSortBy(field)
                    setSortDirection(dir as 'asc' | 'desc')
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('admin.course.sortBy.label')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="id-desc">
                      {t('admin.course.sortBy.newestFirst')}
                    </SelectItem>
                    <SelectItem value="id-asc">
                      {t('admin.course.sortBy.oldestFirst')}
                    </SelectItem>
                    <SelectItem value="name-asc">
                      {t('admin.course.sortBy.nameAZ')}
                    </SelectItem>
                    <SelectItem value="name-desc">
                      {t('admin.course.sortBy.nameZA')}
                    </SelectItem>
                    <SelectItem value="price-desc">
                      {t('admin.course.sortBy.priceHighLow')}
                    </SelectItem>
                    <SelectItem value="price-asc">
                      {t('admin.course.sortBy.priceLowHigh')}
                    </SelectItem>
                    <SelectItem value="type-asc">
                      {t('admin.course.sortBy.typeAZ')}
                    </SelectItem>
                    <SelectItem value="type-desc">
                      {t('admin.course.sortBy.typeZA')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Button
                onClick={handleSearch}
                className="bg-orange-600 hover:bg-orange-700 text-white w-full sm:w-auto"
              >
                <Search className="h-4 w-4 mr-2" />
                {t('admin.common.search')}
              </Button>
              <Button
                onClick={handleClearFilters}
                variant="outline"
                className="w-full sm:w-auto"
              >
                {t('admin.course.clearFilters')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">ID</TableHead>
                      <TableHead>{t('admin.course.courseName')}</TableHead>
                      <TableHead>{t('admin.course.instructor')}</TableHead>
                      <TableHead>{t('admin.course.price')}</TableHead>
                      <TableHead>{t('admin.syllabus.status')}</TableHead>
                      <TableHead>{t('admin.syllabus.type')}</TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData?.content &&
                      paginatedData.content.length > 0 ? (
                      paginatedData.content.map((course: CourseDetails) => (
                        <TableRow
                          key={course.id}
                          className={
                            course.isDeleted ? 'opacity-50 bg-gray-50' : ''
                          }
                        >
                          <TableCell className="font-medium">
                            {course.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div>
                                <div className="font-medium flex items-center gap-2">
                                  {course.name}
                                  {course.isDeleted && (
                                    <Badge
                                      variant="destructive"
                                      className="text-xs"
                                    >
                                      {i18n.language === 'vi'
                                        ? 'Đã xóa'
                                        : 'Deleted'}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={course.tutor?.avatar || ''} />
                                <AvatarFallback>
                                  {course.tutor?.firstName?.charAt(0)}
                                  {course.tutor?.lastName?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="text-sm font-medium">
                                  {course.tutor?.firstName}{' '}
                                  {course.tutor?.lastName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  @{course.tutor?.username}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 font-semibold text-green-700">
                              {formatCurrency(course.price || 0)} đ
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className="text-center"
                              variant={getStatusBadgeVariant(course.status)}
                            >
                              {t(`admin.course.status.${course.status}`)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getTypeBadgeColor(course.type)}>
                              {t(`admin.course.type.${course.type}`)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={course.isDeleted}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    const params = new URLSearchParams(
                                      searchParams
                                    )
                                    navigate(
                                      `/dashboard/course/${course.id}?${params.toString()}`
                                    )
                                  }}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  {t('admin.common.viewDetails')}
                                </DropdownMenuItem>
                                {!course.isDeleted && (
                                  <>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        const params = new URLSearchParams(
                                          searchParams
                                        )
                                        navigate(
                                          `/dashboard/course/edit/${course.id}?${params.toString()}`
                                        )
                                      }}
                                    >
                                      <Edit className="h-4 w-4 mr-2" />
                                      {t('admin.common.edit')}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteClick(course)}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      {t('admin.common.delete')}
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          className="text-center py-12 text-gray-500"
                        >
                          {t('admin.course.noCoursesFound')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {paginatedData && paginatedData.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  {/* Left: Page Size Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {t('admin.common.pageSize')}:
                    </span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={value => {
                        setPageSize(parseInt(value))
                        setCurrentPage(0)
                      }}
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Center: Pagination Controls */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(0)}
                      disabled={currentPage === 0}
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => prev - 1)}
                      disabled={currentPage === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm px-3">
                      Page {currentPage + 1} of {paginatedData.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => prev + 1)}
                      disabled={currentPage >= paginatedData.totalPages - 1}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage(paginatedData.totalPages - 1)
                      }
                      disabled={currentPage >= paginatedData.totalPages - 1}
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Right: Info Text */}
                  <div className="text-sm text-muted-foreground">
                    {t('admin.common.showing')}{' '}
                    <strong>{currentPage * pageSize + 1}</strong>{' '}
                    {t('admin.common.to')}{' '}
                    <strong>
                      {Math.min(
                        (currentPage + 1) * pageSize,
                        paginatedData.totalElements
                      )}
                    </strong>{' '}
                    {t('admin.common.of')}{' '}
                    <strong>{paginatedData.totalElements}</strong>{' '}
                    {t('admin.course.courses')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.common.areYouSure')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.course.deleteDescription')} "{courseToDelete?.name}".
              {t('admin.common.cannotBeUndone')}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('admin.common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.common.loading')}...
                </>
              ) : (
                t('admin.common.delete')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default CourseManagement
