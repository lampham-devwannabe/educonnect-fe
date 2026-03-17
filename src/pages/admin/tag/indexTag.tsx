import { useState, useEffect } from 'react'
import { z } from 'zod'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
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
  Tag as TagIcon,
} from 'lucide-react'
import {
  fetchTagList,
  deleteTag,
  createTag,
  updateTag,
} from '@/services/api/tagApi'
import { toast } from '@/hooks/useToast'
import type { Tag, TagRequest } from '@/models/tag'
import type { PaginatedResponse } from '@/models/paging'
import { useTranslation } from 'react-i18next'

// Zod validation schema
const tagSchema = z.object({
  nameVi: z
    .string()
    .trim()
    .min(1, 'Vietnamese name is required')
    .max(100, 'Vietnamese name must be less than 100 characters'),
  nameEn: z
    .string()
    .trim()
    .min(1, 'English name is required')
    .max(100, 'English name must be less than 100 characters'),
})

const TagManagement = () => {
  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<Tag> | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false)
  const [tagToUpdate, setTagToUpdate] = useState<Tag | null>(null)
  const [formData, setFormData] = useState<TagRequest>({
    nameVi: '',
    nameEn: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{
    nameVi?: string
    nameEn?: string
  }>({})
  const { i18n, t } = useTranslation()

  useEffect(() => {
    loadTags()
  }, [i18n.language, currentPage, pageSize])

  const loadTags = async () => {
    try {
      setLoading(true)
      const data = await fetchTagList(currentPage, pageSize, 'id', 'asc')
      if (data) {
        setPaginatedData(data)
      } else {
        setPaginatedData(null)
      }
    } catch (error) {
      console.error('Error loading tags:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.loadFailed'),
        variant: 'destructive',
      })
      setPaginatedData(null)
    } finally {
      setLoading(false)
    }
  }

  // Client-side filtering for search
  const filteredTags =
    paginatedData?.content?.filter(
      tag =>
        tag.nameVi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tag.nameEn?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []

  const handleDeleteClick = (tag: Tag) => {
    setTagToDelete(tag)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!tagToDelete) return

    try {
      setIsDeleting(true)
      const success = await deleteTag(tagToDelete.id.toString())

      if (success) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.tag.deleteSuccess'),
        })
        await loadTags()
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Error deleting tag:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.deleteFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setTagToDelete(null)
    }
  }

  const handleCreateClick = () => {
    setFormData({ nameVi: '', nameEn: '' })
    setFieldErrors({})
    setCreateDialogOpen(true)
  }

  const handleUpdateClick = (tag: Tag) => {
    setTagToUpdate(tag)
    setFormData({ nameVi: tag.nameVi, nameEn: tag.nameEn })
    setFieldErrors({})
    setUpdateDialogOpen(true)
  }

  const handleSubmitCreate = async () => {
    // Validate with Zod
    const validation = tagSchema.safeParse(formData)
    if (!validation.success) {
      const errors: { nameVi?: string; nameEn?: string } = {}
      validation.error.issues.forEach(issue => {
        if (issue.path[0] === 'nameVi') errors.nameVi = issue.message
        if (issue.path[0] === 'nameEn') errors.nameEn = issue.message
      })
      setFieldErrors(errors)
      return
    }

    try {
      setIsSubmitting(true)
      setFieldErrors({})
      const result = await createTag(formData)
      if (result) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.tag.createSuccess'),
        })
        setCreateDialogOpen(false)
        setFormData({ nameVi: '', nameEn: '' })
        await loadTags()
      } else {
        throw new Error('Create failed')
      }
    } catch (error) {
      console.error('Error creating tag:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.createFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitUpdate = async () => {
    if (!tagToUpdate) return

    // Validate with Zod
    const validation = tagSchema.safeParse(formData)
    if (!validation.success) {
      const errors: { nameVi?: string; nameEn?: string } = {}
      validation.error.issues.forEach(issue => {
        if (issue.path[0] === 'nameVi') errors.nameVi = issue.message
        if (issue.path[0] === 'nameEn') errors.nameEn = issue.message
      })
      setFieldErrors(errors)
      return
    }

    try {
      setIsSubmitting(true)
      setFieldErrors({})
      const result = await updateTag(tagToUpdate.id.toString(), formData)
      if (result) {
        toast({
          title: t('admin.common.success'),
          description: t('admin.tag.updateSuccess'),
        })
        setUpdateDialogOpen(false)
        setTagToUpdate(null)
        setFormData({ nameVi: '', nameEn: '' })
        await loadTags()
      } else {
        throw new Error('Update failed')
      }
    } catch (error) {
      console.error('Error updating tag:', error)
      toast({
        title: t('admin.common.error'),
        description: t('admin.tag.updateFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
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
            <TagIcon className="h-8 w-8 text-orange-600" />
            {t('admin.tag.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.tag.subtitle')}</p>
        </div>
        <Button
          onClick={handleCreateClick}
          className="bg-white-600 hover:bg-gray-100"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.tag.createTag')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1 w-full md:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t('admin.tag.searchPlaceholder')}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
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
                        {t('admin.tag.id')}
                      </TableHead>
                      <TableHead>{t('admin.tag.vietnameseName')}</TableHead>
                      <TableHead>{t('admin.tag.englishName')}</TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTags && filteredTags.length > 0 ? (
                      filteredTags.map((tag: Tag) => (
                        <TableRow key={tag.id}>
                          <TableCell className="font-medium">
                            {tag.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div>
                                <div className="font-medium">{tag.nameVi}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{tag.nameEn}</div>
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
                                  onClick={() => handleUpdateClick(tag)}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  {t('admin.common.edit')}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteClick(tag)}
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
                          colSpan={4}
                          className="text-center py-12 text-gray-500"
                        >
                          {t('admin.tag.noTagsFound')}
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
                    {t('admin.tag.tags')}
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
              {t('admin.tag.deleteConfirm', {
                nameVi: tagToDelete?.nameVi,
                nameEn: tagToDelete?.nameEn,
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
                  {t('admin.tag.deleting')}
                </>
              ) : (
                t('admin.common.delete')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.tag.createTitle')}</DialogTitle>
            <DialogDescription>{t('admin.tag.createDesc')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-nameVi">
                {t('admin.tag.nameViLabel')}
              </Label>
              <Input
                id="create-nameVi"
                value={formData.nameVi}
                onChange={e =>
                  setFormData({ ...formData, nameVi: e.target.value })
                }
                placeholder={t('admin.tag.nameViPlaceholder')}
                className={fieldErrors.nameVi ? 'border-red-500' : ''}
              />
              {fieldErrors.nameVi && (
                <p className="text-sm text-red-600">{fieldErrors.nameVi}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-nameEn">
                {t('admin.tag.nameEnLabel')}
              </Label>
              <Input
                id="create-nameEn"
                value={formData.nameEn}
                onChange={e =>
                  setFormData({ ...formData, nameEn: e.target.value })
                }
                placeholder={t('admin.tag.nameEnPlaceholder')}
                className={fieldErrors.nameEn ? 'border-red-500' : ''}
              />
              {fieldErrors.nameEn && (
                <p className="text-sm text-red-600">{fieldErrors.nameEn}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              disabled={isSubmitting}
            >
              {t('admin.common.cancel')}
            </Button>
            <Button onClick={handleSubmitCreate} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.tag.creating')}
                </>
              ) : (
                t('admin.tag.createButton')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.tag.editTitle')}</DialogTitle>
            <DialogDescription>{t('admin.tag.editDesc')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="update-nameVi">
                {t('admin.tag.nameViLabel')}
              </Label>
              <Input
                id="update-nameVi"
                value={formData.nameVi}
                onChange={e =>
                  setFormData({ ...formData, nameVi: e.target.value })
                }
                placeholder={t('admin.tag.nameViPlaceholder')}
                className={fieldErrors.nameVi ? 'border-red-500' : ''}
              />
              {fieldErrors.nameVi && (
                <p className="text-sm text-red-600">{fieldErrors.nameVi}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="update-nameEn">
                {t('admin.tag.nameEnLabel')}
              </Label>
              <Input
                id="update-nameEn"
                value={formData.nameEn}
                onChange={e =>
                  setFormData({ ...formData, nameEn: e.target.value })
                }
                placeholder={t('admin.tag.nameEnPlaceholder')}
                className={fieldErrors.nameEn ? 'border-red-500' : ''}
              />
              {fieldErrors.nameEn && (
                <p className="text-sm text-red-600">{fieldErrors.nameEn}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUpdateDialogOpen(false)}
              disabled={isSubmitting}
            >
              {t('admin.common.cancel')}
            </Button>
            <Button onClick={handleSubmitUpdate} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.tag.updating')}
                </>
              ) : (
                t('admin.tag.updateButton')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default TagManagement
