import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
import { ArrowLeft, Save } from 'lucide-react'
import { toast } from '@/hooks/useToast'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  createLesson,
  updateLesson,
  getLessonById,
} from '@/services/api/lessonApi'
import { getModuleById } from '@/services/api/moduleApi'
import type { LessonDetail } from '@/models/lesson'
import type { ModuleDetail } from '@/models/module'
import { getLessonsByModule } from '@/services/api/lessonApi'
import { useTranslation } from 'react-i18next'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'
import { uploadFile } from '@/utils/fileUpload'

// CK Editor Upload Adapter
class MyUploadAdapter {
  loader: any

  constructor(loader: any) {
    this.loader = loader
  }

  upload() {
    return this.loader.file.then((file: File) => {
      const fileId = `lesson-image-${Date.now()}-${file.name}`

      return uploadFile(file, {
        fileId,
        accessType: 'PUBLIC',
        contentDisposition: 'inline',
        onProgress: progress => {
          this.loader.uploadTotal = 100
          this.loader.uploaded = progress
        },
      }).then(result => {
        return {
          default: result.url,
        }
      })
    })
  }

  abort() {
    // Abort upload if needed
  }
}

function MyCustomUploadAdapterPlugin(editor: any) {
  editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => {
    return new MyUploadAdapter(loader)
  }
}

export default function LessonForm() {
  const { moduleId, lessonId } = useParams<{
    moduleId?: string
    lessonId?: string
  }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [module, setModule] = useState<ModuleDetail | null>(null)
  const [lesson, setLesson] = useState<LessonDetail | null>(null)
  const { t, i18n } = useTranslation()

  const isEdit = !!lessonId

  // Zod Schema for Lesson
  const lessonSchema = z.object({
    title: z
      .string()
      .min(1, {
        message: t('admin.syllabus.lessonForm.validation.titleRequired'),
      })
      .max(200, {
        message: t('admin.syllabus.lessonForm.validation.titleMax'),
      }),
    description: z
      .string()
      .min(1, {
        message: t('admin.syllabus.lessonForm.validation.descriptionRequired'),
      })
      .max(10000, {
        message: t('admin.syllabus.lessonForm.validation.descriptionMax'),
      }),
    orderNumber: z
      .number()
      .int()
      .positive({
        message: t('admin.syllabus.lessonForm.validation.orderPositive'),
      }),
    durationMinutes: z
      .number()
      .int()
      .min(1, {
        message: t('admin.syllabus.lessonForm.validation.durationMin'),
      })
      .positive({
        message: t('admin.syllabus.lessonForm.validation.durationPositive'),
      }),
    objectives: z
      .string()
      .min(1, {
        message: t('admin.syllabus.lessonForm.validation.objectivesRequired'),
      })
      .max(2000, {
        message: t('admin.syllabus.lessonForm.validation.objectivesMax'),
      }),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  })

  type LessonFormValues = z.infer<typeof lessonSchema>

  const lessonForm = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: '',
      description: '',
      orderNumber: 1,
      durationMinutes: 60,
      objectives: '',
      status: 'DRAFT',
    },
  })

  useEffect(() => {
    loadData()
  }, [moduleId, lessonId, i18n.language])

  const loadData = async () => {
    try {
      setLoading(true)

      if (isEdit && lessonId) {
        // Edit mode: load lesson and its module
        const lessonData = await getLessonById(Number(lessonId))
        if (lessonData) {
          setLesson(lessonData)
          lessonForm.reset({
            title: lessonData.title,
            description: lessonData.description,
            orderNumber: lessonData.orderNumber,
            durationMinutes: lessonData.durationMinutes,
            objectives: lessonData.objectives,
            status: lessonData.status,
          })

          // Load module info
          const moduleData = await getModuleById(lessonData.moduleId)
          setModule(moduleData)
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Lesson not found',
          })
          navigate('/dashboard/syllabus')
        }
      } else if (moduleId) {
        // Create mode: load module info
        const moduleData = await getModuleById(Number(moduleId))
        const lessons = await getLessonsByModule(Number(moduleId))
        if (moduleData) {
          setModule(moduleData)
          // Set default order number
          lessonForm.reset({
            ...lessonForm.getValues(),
            orderNumber: lessons.length + 1,
          })
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Module not found',
          })
          navigate('/dashboard/syllabus')
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load form data',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (data: LessonFormValues) => {
    if (!module) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Module information is missing',
      })
      return
    }

    try {
      setSaving(true)

      if (isEdit && lesson) {
        await updateLesson(
          lesson.lessonId,
          lesson.syllabusId,
          lesson.moduleId,
          data.title,
          data.description || '',
          data.orderNumber,
          data.durationMinutes,
          data.objectives || '',
          data.status
        )
        toast({
          title: 'Success',
          description: 'Lesson updated successfully',
        })
      } else {
        await createLesson(
          module.syllabusId,
          module.moduleId,
          data.title,
          data.description || '',
          data.orderNumber,
          data.durationMinutes,
          data.objectives || '',
          data.status
        )
        toast({
          title: 'Success',
          description: 'Lesson created successfully',
        })
      }

      // Navigate back to syllabus detail
      navigate(`/dashboard/syllabus/view/${module.syllabusId}`)
    } catch (error: any) {
      console.error('Error saving lesson:', error)
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Failed to save lesson'
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage,
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!module) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-medium">Module not found</h3>
        <Button
          className="mt-4"
          onClick={() => navigate('/dashboard/syllabus')}
        >
          Back to Syllabus List
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4 pt-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() =>
            navigate(`/dashboard/syllabus/view/${module.syllabusId}`)
          }
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {isEdit ? 'Edit Lesson' : 'Create New Lesson'}
          </h1>
          <p className="text-muted-foreground">Module: {module.title}</p>
        </div>
      </div>

      {/* Form Content */}
      <Form {...lessonForm}>
        <form
          onSubmit={lessonForm.handleSubmit(handleSave)}
          className="space-y-6 px-6 pb-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <FormField
                control={lessonForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Lesson title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={lessonForm.control}
                name="orderNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order Number</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        value={field.value}
                        onChange={e =>
                          field.onChange(parseInt(e.target.value) || 1)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={lessonForm.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        value={field.value}
                        onChange={e =>
                          field.onChange(parseInt(e.target.value) || 60)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={lessonForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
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
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="PUBLISHED">Published</SelectItem>
                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div>
            <FormField
              control={lessonForm.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <div className="border rounded-md">
                      <CKEditor
                        editor={ClassicEditor as any}
                        data={(field.value as string) || ''}
                        onChange={(_, editor) => {
                          const data = editor.getData()
                          field.onChange(data)
                        }}
                        config={{
                          extraPlugins: [MyCustomUploadAdapterPlugin],
                          toolbar: [
                            'heading',
                            '|',
                            'bold',
                            'italic',
                            'underline',
                            'strikethrough',
                            '|',
                            'link',
                            'bulletedList',
                            'numberedList',
                            '|',
                            'indent',
                            'outdent',
                            '|',
                            'blockQuote',
                            'insertTable',
                            'imageUpload',
                            'mediaEmbed',
                            '|',
                            'horizontalLine',
                            'specialCharacters',
                            '|',
                            'undo',
                            'redo',
                          ],
                          image: {
                            toolbar: [
                              'imageStyle:full',
                              'imageStyle:side',
                              '|',
                              'imageTextAlternative',
                            ],
                          },
                          table: {
                            contentToolbar: [
                              'tableColumn',
                              'tableRow',
                              'mergeTableCells',
                            ],
                          },
                          mediaEmbed: {
                            previewsInData: true,
                          },
                        }}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <FormField
              control={lessonForm.control}
              name="objectives"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Objectives</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Learning objectives"
                      rows={4}
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                navigate(`/dashboard/syllabus/view/${module.syllabusId}`)
              }
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Update Lesson'
                  : 'Create Lesson'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
