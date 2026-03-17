import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  ChevronDown,
  ChevronRight,
  Save,
  Clock,
  FileText,
  ArrowUp,
  ArrowDown,
  Loader2,
} from 'lucide-react'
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { toast } from '@/hooks/useToast'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { fetchSyllabusById, deleteSyllabus } from '@/services/api/syllabusApi'
import {
  getModulesBySyllabusIdPaginated,
  createModule,
  updateModule,
  deleteModule,
  reorderModule,
} from '@/services/api/moduleApi'
import {
  getLessonsByModule,
  deleteLesson,
  reorderLesson,
} from '@/services/api/lessonApi'
import type { Syllabus } from '@/models/syllabus'
import type { ModuleDetail } from '@/models/module'
import type { LessonDetail } from '@/models/lesson'
import type { PaginatedResponse } from '@/models/paging'

interface ModuleWithLessons extends ModuleDetail {
  lessons: LessonDetail[]
  isOpen?: boolean
}

export default function SyllabusDetail() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null)
  const [modules, setModules] = useState<ModuleWithLessons[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false)

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(0)
  const pageSize = 5
  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<ModuleDetail> | null>(null)

  // Module states
  const [isModuleDialogOpen, setIsModuleDialogOpen] = useState(false)
  const [editingModule, setEditingModule] = useState<ModuleDetail | null>(null)
  const [deleteModuleId, setDeleteModuleId] = useState<number | null>(null)
  const [deleteLessonId, setDeleteLessonId] = useState<number | null>(null)

  // Zod Schema for Module
  const moduleSchema = z.object({
    title: z
      .string()
      .min(1, {
        message: t(
          'admin.syllabus.detail.moduleDialog.validation.titleRequired'
        ),
      })
      .max(200, {
        message: t('admin.syllabus.detail.moduleDialog.validation.titleMax'),
      }),
    orderNumber: z
      .number()
      .int()
      .positive({
        message: t(
          'admin.syllabus.detail.moduleDialog.validation.orderPositive'
        ),
      }),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  })

  type ModuleFormValues = z.infer<typeof moduleSchema>

  const moduleForm = useForm<ModuleFormValues>({
    resolver: zodResolver(moduleSchema),
    defaultValues: {
      title: '',
      orderNumber: 1,
      status: 'DRAFT',
    },
  })

  useEffect(() => {
    if (!id) return
    loadAllData()
  }, [id, currentPage, pageSize, t])

  const loadAllData = async () => {
    if (!id) return

    try {
      setLoading(true)
      const syllabusData = await fetchSyllabusById(id)

      if (!syllabusData) {
        toast({
          variant: 'destructive',
          title: t('admin.syllabus.detail.toast.error'),
          description: t('admin.syllabus.detail.toast.syllabusNotFound'),
        })
        navigate('/dashboard/syllabus')
        return
      }

      setSyllabus(syllabusData)
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu giáo trình:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: t('admin.syllabus.detail.toast.loadFailed'),
      })
    } finally {
      setLoading(false)
    }
  }

  const loadModules = async (syllabusId: number) => {
    try {
      // Sử dụng API pagination từ backend
      const response = await getModulesBySyllabusIdPaginated(
        syllabusId,
        currentPage,
        pageSize,
        'orderNumber',
        'asc'
      )

      if (!response) {
        toast({
          variant: 'destructive',
          title: t('admin.syllabus.detail.toast.error'),
          description: t('admin.syllabus.detail.toast.loadModulesFailed'),
        })
        return
      }

      setPaginatedData(response)

      // Load lessons cho các modules trong trang hiện tại
      const modulesWithLessons = await Promise.all(
        response.content.map(async module => {
          try {
            const lessons = await getLessonsByModule(module.moduleId)
            return {
              ...module,
              lessons,
              isOpen: false,
            }
          } catch (error) {
            console.error(
              `Lỗi khi tải lessons cho module ${module.moduleId}:`,
              error
            )
            return {
              ...module,
              lessons: [],
              isOpen: false,
            }
          }
        })
      )

      setModules(modulesWithLessons)
    } catch (error) {
      console.error('Lỗi khi tải danh sách modules:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: t('admin.syllabus.detail.toast.loadModulesFailed'),
      })
    }
  }

  const handleDeleteSyllabus = async () => {
    if (!id) return

    try {
      const success = await deleteSyllabus(id)
      if (!success) {
        throw new Error('Xóa giáo trình thất bại')
      }

      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.deleteSyllabusSuccess'),
      })
      navigate('/dashboard/syllabus')
    } catch (error) {
      console.error('Lỗi khi xóa giáo trình:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: t('admin.syllabus.detail.toast.deleteSyllabusFailed'),
      })
    } finally {
      setDeleteDialogOpen(false)
    }
  }

  const openModuleDialog = (module?: ModuleDetail) => {
    if (module) {
      setEditingModule(module)
      moduleForm.reset({
        title: module.title,
        orderNumber: module.orderNumber,
        status: module.status,
      })
    } else {
      setEditingModule(null)
      // Tính orderNumber dựa trên tổng số modules hiện có
      const nextOrderNumber = (paginatedData?.totalElements || 0) + 1
      moduleForm.reset({
        title: '',
        orderNumber: nextOrderNumber,
        status: 'DRAFT',
      })
    }
    setIsModuleDialogOpen(true)
  }

  const handleSaveModule = async (data: ModuleFormValues) => {
    if (!id) return

    try {
      if (editingModule) {
        await updateModule(
          editingModule.moduleId,
          editingModule.syllabusId,
          data.title,
          data.orderNumber,
          data.status
        )
        toast({
          title: t('admin.syllabus.detail.toast.success'),
          description: t('admin.syllabus.detail.toast.moduleUpdateSuccess'),
        })
      } else {
        await createModule(
          Number(id),
          data.title,
          data.orderNumber,
          data.status
        )
        toast({
          title: t('admin.syllabus.detail.toast.success'),
          description: t('admin.syllabus.detail.toast.moduleCreateSuccess'),
        })
      }

      setIsModuleDialogOpen(false)
      await loadModules(Number(id))
    } catch (error: any) {
      console.error('Lỗi khi lưu module:', error)
      const errorMessage =
        error.response?.data?.message ||
        t('admin.syllabus.detail.toast.moduleSaveFailed')
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: errorMessage,
      })
    }
  }

  const handleDeleteModule = async (moduleId: number) => {
    if (!id) return

    try {
      await deleteModule(moduleId)
      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.moduleDeleteSuccess'),
      })
      setDeleteModuleId(null)

      // Nếu xóa module cuối cùng trong trang và không phải trang đầu, quay về trang trước
      if (
        modules.length === 1 &&
        currentPage > 0 &&
        paginatedData?.totalElements
      ) {
        setCurrentPage(prev => prev - 1)
      } else {
        await loadModules(Number(id))
      }
    } catch (error) {
      console.error('Lỗi khi xóa module:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: t('admin.syllabus.detail.toast.moduleDeleteFailed'),
      })
    }
  }

  const handleMoveModuleUp = async (index: number) => {
    if (index === 0) return
    if (!id) return

    const currentModule = modules[index]
    const previousModule = modules[index - 1]

    try {
      // Thực hiện reorder tuần tự để tránh race condition
      await reorderModule(currentModule.moduleId, previousModule.orderNumber)
      await reorderModule(previousModule.moduleId, currentModule.orderNumber)

      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.moduleReorderSuccess'),
      })
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi sắp xếp module:', error)
      toast({
        variant: 'destructive',
        title: 'Lỗi',
        description: 'Không thể sắp xếp lại module',
      })
    }
  }

  const handleMoveModuleDown = async (index: number) => {
    if (index >= modules.length - 1) return
    if (!id) return

    const currentModule = modules[index]
    const nextModule = modules[index + 1]

    try {
      // Thực hiện reorder tuần tự để tránh race condition
      await reorderModule(currentModule.moduleId, nextModule.orderNumber)
      await reorderModule(nextModule.moduleId, currentModule.orderNumber)

      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.moduleReorderSuccess'),
      })
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi sắp xếp module:', error)
      toast({
        variant: 'destructive',
        title: 'Lỗi',
        description: 'Không thể sắp xếp lại module',
      })
    }
  }

  const openLessonDialog = (moduleId: number, lesson?: LessonDetail) => {
    if (lesson) {
      navigate(`/dashboard/lesson/edit/${lesson.lessonId}`)
    } else {
      navigate(`/dashboard/lesson/create/${moduleId}`)
    }
  }

  const handleDeleteLesson = async (lessonId: number) => {
    if (!id) return

    try {
      await deleteLesson(lessonId)
      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.lessonDeleteSuccess'),
      })
      setDeleteLessonId(null)
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi xóa bài học:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.detail.toast.error'),
        description: t('admin.syllabus.detail.toast.lessonDeleteFailed'),
      })
    }
  }

  const handleMoveLessonUp = async (moduleId: number, lessonIndex: number) => {
    if (lessonIndex === 0) return
    if (!id) return

    const module = modules.find(m => m.moduleId === moduleId)
    if (!module) return

    const currentLesson = module.lessons[lessonIndex]
    const previousLesson = module.lessons[lessonIndex - 1]

    try {
      // Thực hiện reorder tuần tự để tránh race condition
      await reorderLesson(currentLesson.lessonId, previousLesson.orderNumber)
      await reorderLesson(previousLesson.lessonId, currentLesson.orderNumber)

      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.lessonReorderSuccess'),
      })
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi sắp xếp bài học:', error)
      toast({
        variant: 'destructive',
        title: 'Lỗi',
        description: 'Không thể sắp xếp lại bài học',
      })
    }
  }

  const handleMoveLessonDown = async (
    moduleId: number,
    lessonIndex: number
  ) => {
    if (!id) return

    const module = modules.find(m => m.moduleId === moduleId)
    if (!module || lessonIndex >= module.lessons.length - 1) return

    const currentLesson = module.lessons[lessonIndex]
    const nextLesson = module.lessons[lessonIndex + 1]

    try {
      // Thực hiện reorder tuần tự để tránh race condition
      await reorderLesson(currentLesson.lessonId, nextLesson.orderNumber)
      await reorderLesson(nextLesson.lessonId, currentLesson.orderNumber)

      toast({
        title: t('admin.syllabus.detail.toast.success'),
        description: t('admin.syllabus.detail.toast.lessonReorderSuccess'),
      })
      await loadModules(Number(id))
    } catch (error) {
      console.error('Lỗi khi sắp xếp bài học:', error)
      toast({
        variant: 'destructive',
        title: 'Lỗi',
        description: 'Không thể sắp xếp lại bài học',
      })
    }
  }

  const toggleModule = (moduleId: number) => {
    setModules(prev =>
      prev.map(m => (m.moduleId === moduleId ? { ...m, isOpen: !m.isOpen } : m))
    )
  }

  const renderStatus = (status: string) => {
    const statusUpper = status?.toUpperCase()

    if (statusUpper === 'ACTIVE' || statusUpper === 'PUBLISHED') {
      return (
        <Badge className="bg-green-100 text-green-800">
          {t('admin.syllabus.detail.status.active')}
        </Badge>
      )
    }

    if (statusUpper === 'INACTIVE' || statusUpper === 'ARCHIVED') {
      return (
        <Badge className="bg-gray-100 text-gray-800">
          {t('admin.syllabus.detail.status.inactive')}
        </Badge>
      )
    }

    if (statusUpper === 'DRAFT') {
      return (
        <Badge className="bg-yellow-100 text-yellow-800">
          {t('admin.syllabus.detail.status.draft')}
        </Badge>
      )
    }

    return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (!syllabus) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-medium">
          {t('admin.syllabus.detail.notFound')}
        </h3>
        <Button
          className="mt-4"
          onClick={() => navigate('/dashboard/syllabus')}
        >
          {t('admin.syllabus.detail.backToList')}
        </Button>
      </div>
    )
  }

  return (
    <div className="container p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard/syllabus')}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {t('admin.syllabus.detail.title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('admin.syllabus.detail.subtitle')}
          </p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Syllabus Info */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>
                    {t('admin.syllabus.detail.syllabusInfo')}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {t('admin.syllabus.detail.syllabusInfoDesc')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  {t('admin.syllabus.detail.syllabusName')}
                </h3>
                <p className="font-semibold text-lg">{syllabus.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    {t('admin.syllabus.detail.level')}
                  </h3>
                  <p className="font-medium">{syllabus.level}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    {t('admin.syllabus.detail.statusLabel')}
                  </h3>
                  {renderStatus(syllabus.status)}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  {t('admin.syllabus.detail.target')}
                </h3>
                <p className="text-sm">
                  {syllabus.target ||
                    t('admin.syllabus.detail.targetPlaceholder')}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  {t('admin.syllabus.detail.description')}
                </h3>
                <p className="text-sm whitespace-pre-wrap">
                  {syllabus.description ||
                    t('admin.syllabus.detail.descriptionPlaceholder')}
                </p>
              </div>

              {syllabus.createdAt && (
                <div className="pt-4 border-t space-y-3">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      {t('admin.syllabus.detail.createdBy')}
                    </h3>
                    <p className="text-sm">{syllabus.createdBy || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(syllabus.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {syllabus.modifiedAt && (
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">
                        {t('admin.syllabus.detail.lastModified')}
                      </h3>
                      <p className="text-sm">{syllabus.modifiedBy || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(syllabus.modifiedAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                className="flex-1 w-full sm:w-auto mb-2.5"
                onClick={() =>
                  navigate(`/dashboard/syllabus/edit/${syllabus.syllabusId}`)
                }
              >
                <Edit className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">
                  {t('admin.syllabus.detail.edit')}
                </span>
              </Button>
              <Button
                variant="destructive"
                className="flex-1 w-full sm:w-auto mb-2.5"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">
                  {t('admin.syllabus.detail.delete')}
                </span>
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column - Modules & Lessons */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="border-b bg-gray-50/50">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div>
                  <CardTitle>
                    {t('admin.syllabus.detail.modulesAndLessons')}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {t('admin.syllabus.detail.modulesAndLessonsDesc')}
                  </CardDescription>
                </div>
                <Button
                  onClick={() => openModuleDialog()}
                  size="sm"
                  className="w-full sm:w-auto"
                >
                  <Plus className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">
                    {t('admin.syllabus.detail.addModule')}
                  </span>
                  <span className="sm:hidden">
                    {t('admin.syllabus.detail.addModule')}
                  </span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3 min-h-[400px]">
                {modules.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <FileText className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-muted-foreground font-medium mb-2">
                      {t('admin.syllabus.detail.noModulesYet')}
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t('admin.syllabus.detail.createFirstModule')}
                    </p>
                    <Button
                      onClick={() => openModuleDialog()}
                      variant="outline"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('admin.syllabus.detail.createModule')}
                    </Button>
                  </div>
                ) : (
                  modules.map((module, index) => (
                    <Collapsible
                      key={module.moduleId}
                      open={module.isOpen}
                      onOpenChange={() => toggleModule(module.moduleId)}
                    >
                      <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                              <CollapsibleTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="shrink-0"
                                >
                                  {module.isOpen ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>

                              <div className="flex flex-col gap-0.5 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 w-5 p-0 hover:bg-blue-50"
                                  onClick={() => handleMoveModuleUp(index)}
                                  disabled={index === 0}
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 w-5 p-0 hover:bg-blue-50"
                                  onClick={() => handleMoveModuleDown(index)}
                                  disabled={index === modules.length - 1}
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </Button>
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm sm:text-base truncate">
                                    Module {module.orderNumber}: {module.title}
                                  </span>
                                  {renderStatus(module.status)}
                                </div>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                  {module.lessons.length} bài học
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openModuleDialog(module)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setDeleteModuleId(module.moduleId)
                                }
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>

                        <CollapsibleContent>
                          <CardContent className="p-4 pt-0">
                            <div className="space-y-2 ml-8">
                              <div className="flex justify-between items-center mb-2">
                                <h4 className="text-sm font-medium">
                                  {t('admin.syllabus.detail.lessons')}
                                </h4>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    openLessonDialog(module.moduleId)
                                  }
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  {t('admin.syllabus.detail.addLesson')}
                                </Button>
                              </div>

                              {module.lessons.length === 0 ? (
                                <div className="text-center py-6 bg-gray-50 rounded">
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {t('admin.syllabus.detail.noLessonsYet')}
                                  </p>
                                  <Button
                                    variant="link"
                                    size="sm"
                                    onClick={() =>
                                      openLessonDialog(module.moduleId)
                                    }
                                  >
                                    {t('admin.syllabus.detail.addFirstLesson')}
                                  </Button>
                                </div>
                              ) : (
                                module.lessons.map((lesson, lessonIndex) => (
                                  <Card
                                    key={lesson.lessonId}
                                    className="border bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() =>
                                      navigate(
                                        `/dashboard/lesson/${lesson.lessonId}`
                                      )
                                    }
                                  >
                                    <CardContent className="p-3">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 flex-1">
                                          <div className="flex flex-col gap-0.5">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-4 w-4 p-0 hover:bg-blue-50"
                                              onClick={e => {
                                                e.stopPropagation()
                                                handleMoveLessonUp(
                                                  module.moduleId,
                                                  lessonIndex
                                                )
                                              }}
                                              disabled={lessonIndex === 0}
                                            >
                                              <ArrowUp className="h-2.5 w-2.5" />
                                            </Button>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-4 w-4 p-0 hover:bg-blue-50"
                                              onClick={e => {
                                                e.stopPropagation()
                                                handleMoveLessonDown(
                                                  module.moduleId,
                                                  lessonIndex
                                                )
                                              }}
                                              disabled={
                                                lessonIndex ===
                                                module.lessons.length - 1
                                              }
                                            >
                                              <ArrowDown className="h-2.5 w-2.5" />
                                            </Button>
                                          </div>

                                          <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                              <span className="font-medium text-sm">
                                                {t(
                                                  'admin.syllabus.detail.lesson'
                                                )}{' '}
                                                {lesson.orderNumber}:{' '}
                                                {lesson.title}
                                              </span>
                                              {renderStatus(lesson.status)}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                              <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {lesson.durationMinutes}{' '}
                                                {t(
                                                  'admin.syllabus.detail.minutes'
                                                )}
                                              </span>
                                              {lesson.description && (
                                                <span className="truncate max-w-xs">
                                                  {lesson.description}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={e => {
                                              e.stopPropagation()
                                              openLessonDialog(
                                                module.moduleId,
                                                lesson
                                              )
                                            }}
                                          >
                                            <Edit className="h-3 w-3" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={e => {
                                              e.stopPropagation()
                                              setDeleteLessonId(lesson.lessonId)
                                            }}
                                          >
                                            <Trash2 className="h-3 w-3 text-red-600" />
                                          </Button>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))
                              )}
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  ))
                )}
              </div>
            </CardContent>

            {/* Custom Pagination - giống indexSyllabus */}
            {paginatedData && paginatedData.totalPages > 1 && (
              <CardFooter className="border-t">
                <div className="flex items-center justify-between w-full">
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
                </div>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>

      {/* Dialogs - giữ nguyên */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('admin.syllabus.detail.deleteConfirmTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.syllabus.detail.deleteSyllabusDesc', {
                name: syllabus.name,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('admin.syllabus.detail.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSyllabus}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('admin.syllabus.detail.confirmDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isModuleDialogOpen} onOpenChange={setIsModuleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingModule
                ? t('admin.syllabus.detail.moduleDialog.editTitle')
                : t('admin.syllabus.detail.moduleDialog.createTitle')}
            </DialogTitle>
            <DialogDescription>
              {editingModule
                ? t('admin.syllabus.detail.moduleDialog.editDesc')
                : t('admin.syllabus.detail.moduleDialog.createDesc')}
            </DialogDescription>
          </DialogHeader>
          <Form {...moduleForm}>
            <form
              onSubmit={moduleForm.handleSubmit(handleSaveModule)}
              className="space-y-4"
            >
              <FormField
                control={moduleForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('admin.syllabus.detail.moduleDialog.titleLabel')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          'admin.syllabus.detail.moduleDialog.titlePlaceholder'
                        )}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={moduleForm.control}
                name="orderNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('admin.syllabus.detail.moduleDialog.orderLabel')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={e =>
                          field.onChange(parseInt(e.target.value) || 1)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={moduleForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('admin.syllabus.detail.moduleDialog.statusLabel')}
                    </FormLabel>
                    <Select
                      value={field.value as string}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DRAFT">
                          {t('admin.syllabus.detail.moduleDialog.statusDraft')}
                        </SelectItem>
                        <SelectItem value="PUBLISHED">
                          {t(
                            'admin.syllabus.detail.moduleDialog.statusPublished'
                          )}
                        </SelectItem>
                        <SelectItem value="ARCHIVED">
                          {t(
                            'admin.syllabus.detail.moduleDialog.statusArchived'
                          )}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModuleDialogOpen(false)}
                >
                  {t('admin.syllabus.detail.moduleDialog.cancel')}
                </Button>
                <Button type="submit">
                  <Save className="h-4 w-4 mr-2" />
                  {editingModule
                    ? t('admin.syllabus.detail.moduleDialog.update')
                    : t('admin.syllabus.detail.moduleDialog.create')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteModuleId !== null}
        onOpenChange={() => setDeleteModuleId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('admin.syllabus.detail.deleteModuleTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.syllabus.detail.deleteModuleDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('admin.syllabus.detail.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteModuleId && handleDeleteModule(deleteModuleId)
              }
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('admin.syllabus.detail.confirmDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteLessonId !== null}
        onOpenChange={() => setDeleteLessonId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('admin.syllabus.detail.deleteLessonTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.syllabus.detail.deleteLessonDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('admin.syllabus.detail.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteLessonId && handleDeleteLesson(deleteLessonId)
              }
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('admin.syllabus.detail.confirmDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
