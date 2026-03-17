import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Loader2,
  BookOpen,
  Info,
} from 'lucide-react'
import { fetchSyllabusList, deleteSyllabus } from '@/services/api/syllabusApi'
import { toast } from '@/hooks/useToast'
import type { Syllabus } from '@/models/syllabus'
import type { PaginatedResponse } from '@/models/paging'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'

const SyllabusManagement = () => {
  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<Syllabus> | null>(null)

  // Filter states
  const [filterName, setFilterName] = useState('')
  const [filterLevel, setFilterLevel] = useState('')
  const [sortBy, setSortBy] = useState('syllabusId')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [syllabusToDelete, setSyllabusToDelete] = useState<Syllabus | null>(
    null
  )
  const [isDeleting, setIsDeleting] = useState(false)
  const { i18n, t } = useTranslation()

  useEffect(() => {
    loadSyllabuses()
  }, [i18n.language, currentPage, pageSize])

  const loadSyllabuses = async () => {
    try {
      setLoading(true)
      const data = await fetchSyllabusList(
        currentPage,
        pageSize,
        sortBy,
        sortDirection,
        filterName || undefined,
        filterLevel || undefined
      )
      if (data) {
        setPaginatedData(data)
      }
    } catch (error) {
      console.error('Error loading syllabuses:', error)
      toast({
        title: 'Error',
        description: 'Failed to load syllabuses',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(0)
    loadSyllabuses()
  }

  const handleClearFilters = () => {
    setFilterName('')
    setFilterLevel('')
    setSortBy('syllabusId')
    setSortDirection('desc')
    setCurrentPage(0)
    loadSyllabuses()
  }

  const handleDeleteClick = (syllabus: Syllabus) => {
    setSyllabusToDelete(syllabus)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!syllabusToDelete) return

    try {
      setIsDeleting(true)
      const success = await deleteSyllabus(
        syllabusToDelete.syllabusId.toString()
      )

      if (success) {
        toast({
          title: 'Success',
          description: 'Syllabus deleted successfully',
        })
        await loadSyllabuses()
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Error deleting syllabus:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete syllabus',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setSyllabusToDelete(null)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const totalPages = paginatedData?.totalPages || 0

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    pages.push(0)

    if (currentPage > 2) {
      pages.push('ellipsis')
    }

    const start = Math.max(1, currentPage - 1)
    const end = Math.min(totalPages - 2, currentPage + 1)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    if (currentPage < totalPages - 3) {
      pages.push('ellipsis')
    }

    if (totalPages > 1) {
      pages.push(totalPages - 1)
    }

    return pages
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-orange-600" />
            {t('admin.syllabus.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.syllabus.subtitle')}</p>
        </div>
        <Link to="/dashboard/syllabus/create">
          <Button className="bg-white-600 hover:bg-gray-100">
            <Plus className="h-4 w-4 mr-2" />
            {t('admin.syllabus.createSyllabus')}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            {/* Filter Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 max-w-full">
              {/* Syllabus Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.syllabus.name')}
                </label>
                <Input
                  placeholder={t('admin.syllabus.searchPlaceholder')}
                  value={filterName}
                  onChange={e => setFilterName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Level Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.syllabus.level')}
                </label>
                <Input
                  placeholder={t('admin.syllabus.levelPlaceholder')}
                  value={filterLevel}
                  onChange={e => setFilterLevel(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Sort By */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.syllabus.sortBy.label')}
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
                    <SelectValue
                      placeholder={t('admin.syllabus.sortBy.label')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="syllabusId-desc">
                      {t('admin.syllabus.sortBy.newestFirst')}
                    </SelectItem>
                    <SelectItem value="syllabusId-asc">
                      {t('admin.syllabus.sortBy.oldestFirst')}
                    </SelectItem>
                    <SelectItem value="name-asc">
                      {t('admin.syllabus.sortBy.nameAZ')}
                    </SelectItem>
                    <SelectItem value="name-desc">
                      {t('admin.syllabus.sortBy.nameZA')}
                    </SelectItem>
                    <SelectItem value="level-asc">
                      {t('admin.syllabus.sortBy.levelAZ')}
                    </SelectItem>
                    <SelectItem value="level-desc">
                      {t('admin.syllabus.sortBy.levelZA')}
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
                {t('admin.syllabus.clearFilters')}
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
                      <TableHead>{t('admin.syllabus.name')}</TableHead>
                      <TableHead>{t('admin.syllabus.level')}</TableHead>
                      <TableHead>{t('admin.syllabus.target')}</TableHead>
                      <TableHead>{t('admin.syllabus.status')}</TableHead>
                      <TableHead>{t('admin.syllabus.createdAt')}</TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData?.content &&
                      paginatedData.content.length > 0 ? (
                      paginatedData.content.map((syllabus: Syllabus) => (
                        <TableRow key={syllabus.syllabusId}>
                          <TableCell className="font-medium">
                            {syllabus.syllabusId}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div>
                                <div className="font-medium">
                                  {syllabus.name}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{syllabus.level}</Badge>
                          </TableCell>
                          <TableCell className="text-sm max-w-[250px]">
                            {syllabus.target || '-'}
                          </TableCell>
                          <TableCell>
                            <Badge
                              className="text-center"
                              variant={
                                syllabus.status === 'ACTIVE'
                                  ? 'green'
                                  : syllabus.status === 'INACTIVE'
                                    ? 'destructive'
                                    : syllabus.status === 'DRAFT'
                                      ? 'yellow'
                                      : 'secondary'
                              }
                            >
                              {syllabus.status === 'ACTIVE'
                                ? t('admin.syllabus.statusOptions.active')
                                : syllabus.status === 'INACTIVE'
                                  ? t('admin.syllabus.statusOptions.inactive')
                                  : syllabus.status === 'DRAFT'
                                    ? t('admin.syllabus.statusOptions.draft')
                                    : syllabus.status || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(syllabus.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/dashboard/syllabus/view/${syllabus.syllabusId}`}
                                  >
                                    <Info className="h-4 w-4 mr-2" />
                                    {t('admin.common.viewDetails')}
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/dashboard/syllabus/edit/${syllabus.syllabusId}`}
                                  >
                                    <Edit className="h-4 w-4 mr-2" />
                                    {t('admin.common.edit')}
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteClick(syllabus)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  {t('admin.common.delete')}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-12 text-gray-500"
                        >
                          {t('admin.syllabus.noSyllabusesFound')}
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

                  {/* Center: Pagination Component */}
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setCurrentPage(0)}
                          className={
                            currentPage === 0
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>

                      {getPageNumbers().map((page, index) => (
                        <PaginationItem key={index}>
                          {page === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              onClick={() => setCurrentPage(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page + 1}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setCurrentPage(totalPages - 1)}
                          className={
                            currentPage >= totalPages - 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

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
                    {t('admin.syllabus.syllabuses')}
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
              {t('admin.syllabus.deleteDescription')} "
              <strong>{syllabusToDelete?.name}</strong>" (
              {t('admin.syllabus.level')}: {syllabusToDelete?.level}).{' '}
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
                  {t('admin.syllabus.deleting')}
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

export default SyllabusManagement
