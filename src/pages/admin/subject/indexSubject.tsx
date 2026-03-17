import { useState, useEffect } from 'react'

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
} from 'lucide-react'
import {
  fetchSubjectList,
  deleteSubject,
  createSubject,
  updateSubject,
} from '@/services/api/subjectApi'
import { toast } from '@/hooks/useToast'
import type { Subject } from '@/models/subject'
import type { PaginatedResponse } from '@/models/paging'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label'

const SubjectManagement = () => {
  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<Subject> | null>(null)

  // Filter states
  const [filterName, setFilterName] = useState('')
  const [sortBy, setSortBy] = useState('subjectId')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const { i18n, t } = useTranslation()

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [subjectName, setSubjectName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    loadSubjects()
  }, [i18n.language, currentPage, pageSize])

  const loadSubjects = async () => {
    try {
      setLoading(true)
      const data = await fetchSubjectList(
        currentPage,
        pageSize,
        sortBy,
        sortDirection,
        filterName || undefined
      )
      if (data) {
        setPaginatedData(data)
      }
    } catch (error) {
      console.error('Error loading subjects:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.loadSubjectsFailed'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(0)
    loadSubjects()
  }

  const handleClearFilters = () => {
    setFilterName('')
    setSortBy('subjectId')
    setSortDirection('desc')
    setCurrentPage(0)
    loadSubjects()
  }

  const handleDeleteClick = (subject: Subject) => {
    setSubjectToDelete(subject)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!subjectToDelete) return

    try {
      setIsDeleting(true)
      const success = await deleteSubject(subjectToDelete.subjectId.toString())

      if (success) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.subject.subjectDeletedSuccess'),
        })
        await loadSubjects()
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Error deleting subject:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.subjectDeleteFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setSubjectToDelete(null)
    }
  }

  const handleCreateClick = () => {
    setSubjectName('')
    setNameError('')
    setIsCreateModalOpen(true)
  }

  const handleEditClick = (subject: Subject) => {
    setSelectedSubject(subject)
    setSubjectName(subject.name)
    setNameError('')
    setIsEditModalOpen(true)
  }

  const validateForm = (): boolean => {
    if (!subjectName.trim()) {
      setNameError(t('admin.subject.nameRequired'))
      return false
    }
    setNameError('')
    return true
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setIsSubmitting(true)
      const result = await createSubject(subjectName.trim())

      if (result) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.subject.createSuccess'),
        })
        setIsCreateModalOpen(false)
        setSubjectName('')
        await loadSubjects()
      } else {
        throw new Error('Failed to create subject')
      }
    } catch (error) {
      console.error('Error creating subject:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.createFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !selectedSubject) return

    try {
      setIsSubmitting(true)
      const result = await updateSubject(
        selectedSubject.subjectId.toString(),
        subjectName.trim()
      )

      if (result) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.subject.updateSuccess'),
        })
        setIsEditModalOpen(false)
        setSelectedSubject(null)
        setSubjectName('')
        await loadSubjects()
      } else {
        throw new Error('Failed to update subject')
      }
    } catch (error) {
      console.error('Error updating subject:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.subject.updateFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const totalPages = paginatedData?.totalPages || 0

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
            {t('admin.subject.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.subject.subtitle')}</p>
        </div>
        <Button
          onClick={handleCreateClick}
          className="bg-white-600 hover:bg-gray-100"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.subject.createSubject')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            {/* Filter Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 max-w-full">
              {/* Subject Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.subject.name')}
                </label>
                <Input
                  placeholder={t('admin.subject.searchPlaceholder')}
                  value={filterName}
                  onChange={e => setFilterName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Sort By */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.subject.sortBy.label')}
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
                      placeholder={t('admin.subject.sortBy.label')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="subjectId-desc">
                      {t('admin.subject.sortBy.newestFirst')}
                    </SelectItem>
                    <SelectItem value="subjectId-asc">
                      {t('admin.subject.sortBy.oldestFirst')}
                    </SelectItem>
                    <SelectItem value="name-asc">
                      {t('admin.subject.sortBy.nameAZ')}
                    </SelectItem>
                    <SelectItem value="name-desc">
                      {t('admin.subject.sortBy.nameZA')}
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
                {t('admin.subject.clearFilters')}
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
                      <TableHead className="w-[80px]">
                        {t('admin.subject.id')}
                      </TableHead>
                      <TableHead>{t('admin.subject.name')}</TableHead>
                      <TableHead>{t('admin.subject.createdAt')}</TableHead>
                      <TableHead>{t('admin.subject.updatedAt')}</TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData?.content &&
                      paginatedData.content.length > 0 ? (
                      paginatedData.content.map((subject: Subject) => (
                        <TableRow key={subject.subjectId}>
                          <TableCell className="font-medium">
                            {subject.subjectId}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div>
                                <div className="font-medium">
                                  {subject.name}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(subject.createdAt)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(subject.modifiedAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleEditClick(subject)}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  {t('admin.common.edit')}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteClick(subject)}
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
                          colSpan={5}
                          className="text-center py-12 text-gray-500"
                        >
                          {t('admin.subject.noSubjectsFound')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {paginatedData && paginatedData.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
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
                    {t('admin.subject.subjects')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Create Subject Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.subject.createTitle')}</DialogTitle>
            <DialogDescription>
              {t('admin.subject.createDesc')}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">
                {t('admin.subject.nameLabel')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-name"
                type="text"
                placeholder={t('admin.subject.namePlaceholder')}
                value={subjectName}
                onChange={e => {
                  setSubjectName(e.target.value)
                  if (nameError) setNameError('')
                }}
                className={nameError ? 'border-red-500' : ''}
              />
              {nameError && <p className="text-sm text-red-500">{nameError}</p>}
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCreateModalOpen(false)
                  setSubjectName('')
                  setNameError('')
                }}
                disabled={isSubmitting}
              >
                {t('admin.common.cancel')}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t('admin.subject.creating')}
                  </>
                ) : (
                  t('admin.subject.createButton')
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Subject Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.subject.editTitle')}</DialogTitle>
            <DialogDescription>{t('admin.subject.editDesc')}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                {t('admin.subject.nameLabel')}{' '}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-name"
                type="text"
                placeholder={t('admin.subject.namePlaceholder')}
                value={subjectName}
                onChange={e => {
                  setSubjectName(e.target.value)
                  if (nameError) setNameError('')
                }}
                className={nameError ? 'border-red-500' : ''}
              />
              {nameError && <p className="text-sm text-red-500">{nameError}</p>}
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditModalOpen(false)
                  setSelectedSubject(null)
                  setSubjectName('')
                  setNameError('')
                }}
                disabled={isSubmitting}
              >
                {t('admin.common.cancel')}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t('admin.subject.updating')}
                  </>
                ) : (
                  t('admin.common.update')
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.common.areYouSure')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.subject.deleteConfirm', {
                name: subjectToDelete?.name,
              })}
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
                  {t('admin.subject.deleting')}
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

export default SubjectManagement
