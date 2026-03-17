import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/useToast'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  fetchSyllabusById,
  createSyllabus,
  updateSyllabus,
} from '@/services/api/syllabusApi'
import { fetchSubjectList } from '@/services/api/subjectApi'
import type { Subject } from '@/models/subject'
import { useTranslation } from 'react-i18next'

type StatusType = 'ACTIVE' | 'INACTIVE' | 'DRAFT'

interface SyllabusFormProps {
  mode: 'create' | 'edit'
}

export default function SyllabusForm({ mode }: SyllabusFormProps) {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState<boolean>(false)
  const [initialLoading, setInitialLoading] = useState<boolean>(true)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectsLoading, setSubjectsLoading] = useState<boolean>(true)

  const syllabusSchema = z.object({
    name: z
      .string()
      .min(3, { message: t('admin.syllabus.form.validation.nameMin') })
      .max(100, { message: t('admin.syllabus.form.validation.nameMax') }),
    level: z
      .string()
      .min(1, { message: t('admin.syllabus.form.validation.levelRequired') })
      .max(50, { message: t('admin.syllabus.form.validation.levelMax') }),
    subjectId: z
      .number()
      .int()
      .positive({
        message: t('admin.syllabus.form.validation.subjectRequired'),
      }),
    target: z
      .string()
      .min(1, { message: t('admin.syllabus.form.validation.targetRequired') })
      .max(200, { message: t('admin.syllabus.form.validation.targetMax') }),
    description: z
      .string()
      .min(1, {
        message: t('admin.syllabus.form.validation.descriptionRequired'),
      })
      .max(1000, {
        message: t('admin.syllabus.form.validation.descriptionMax'),
      }),
    status: z.enum(['ACTIVE', 'INACTIVE', 'DRAFT']),
  })

  type SyllabusFormValues = z.infer<typeof syllabusSchema>

  const form = useForm<SyllabusFormValues>({
    resolver: zodResolver(syllabusSchema),
    defaultValues: {
      name: '',
      level: '',
      subjectId: 0,
      target: '',
      description: '',
      status: 'DRAFT' as StatusType,
    },
  })

  // Fetch subjects từ API
  useEffect(() => {
    const loadSubjects = async () => {
      try {
        setSubjectsLoading(true)
        const response = await fetchSubjectList(0, 100, 'subjectId', 'asc')

        if (response?.content && response.content.length > 0) {
          setSubjects(response.content)

          // Set subjectId mặc định nếu đang ở chế độ create và chưa có giá trị
          if (mode === 'create' && !form.getValues('subjectId')) {
            form.setValue('subjectId', response.content[0].subjectId)
          }
        } else {
          toast({
            variant: 'destructive',
            title: t('admin.syllabus.form.toast.warningTitle'),
            description: t('admin.syllabus.form.toast.noSubjects'),
          })
        }
      } catch (error) {
        console.error('Lỗi khi tải danh sách môn học:', error)
        toast({
          variant: 'destructive',
          title: t('admin.syllabus.form.toast.errorTitle'),
          description: t('admin.syllabus.form.toast.loadSubjectsFailed'),
        })
      } finally {
        setSubjectsLoading(false)
      }
    }

    loadSubjects()
  }, [mode, form])

  // Load syllabus data khi ở chế độ edit
  useEffect(() => {
    const loadSyllabus = async () => {
      if (mode === 'edit' && id) {
        try {
          setInitialLoading(true)
          const syllabus = await fetchSyllabusById(id)

          if (syllabus) {
            const formData = {
              name: syllabus.name || '',
              level: syllabus.level || '',
              subjectId: syllabus.subjectId || 0,
              target: syllabus.target || '',
              description: syllabus.description || '',
              status: (syllabus.status as StatusType) || 'DRAFT',
            }
            form.reset(formData)
          } else {
            toast({
              variant: 'destructive',
              title: t('admin.syllabus.form.toast.errorTitle'),
              description: t('admin.syllabus.form.toast.syllabusNotFound'),
            })
            navigate('/dashboard/syllabus')
          }
        } catch (error) {
          console.error('Lỗi khi tải dữ liệu giáo trình:', error)
          toast({
            variant: 'destructive',
            title: t('admin.syllabus.form.toast.errorTitle'),
            description: t('admin.syllabus.form.toast.loadSyllabusFailed'),
          })
          navigate('/dashboard/syllabus')
        } finally {
          setInitialLoading(false)
        }
      } else {
        setInitialLoading(false)
      }
    }

    loadSyllabus()
  }, [mode, id, navigate, form])

  const onSubmit = async (data: SyllabusFormValues) => {
    // Validate subjectId trước khi submit
    if (!data.subjectId || data.subjectId === 0) {
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.form.toast.errorTitle'),
        description: t('admin.syllabus.form.toast.selectSubject'),
      })
      return
    }

    setLoading(true)
    try {
      const formattedData = {
        ...data,
        target: data.target || '',
        description: data.description || '',
      }

      if (mode === 'create') {
        const newSyllabus = await createSyllabus(formattedData)
        if (newSyllabus) {
          toast({
            title: t('admin.syllabus.form.toast.successTitle'),
            description: t('admin.syllabus.form.toast.createSuccess'),
          })
          navigate('/dashboard/syllabus')
        } else {
          throw new Error(t('admin.syllabus.form.toast.createFailed'))
        }
      } else if (mode === 'edit' && id) {
        const updatedSyllabus = await updateSyllabus(id, formattedData)
        if (updatedSyllabus) {
          toast({
            title: t('admin.syllabus.form.toast.successTitle'),
            description: t('admin.syllabus.form.toast.updateSuccess'),
          })
          navigate('/dashboard/syllabus')
        } else {
          throw new Error(t('admin.syllabus.form.toast.updateFailed'))
        }
      }
    } catch (error) {
      console.error('Lỗi khi lưu giáo trình:', error)
      toast({
        variant: 'destructive',
        title: t('admin.syllabus.form.toast.errorTitle'),
        description:
          mode === 'create'
            ? t('admin.syllabus.form.toast.createFailed')
            : t('admin.syllabus.form.toast.updateFailed'),
      })
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading || subjectsLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  // Kiểm tra nếu không có subjects
  if (subjects.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard/syllabus')}
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {mode === 'create'
                  ? t('admin.syllabus.form.createTitle')
                  : t('admin.syllabus.form.editTitle')}
              </h1>
            </div>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                <p>{t('admin.syllabus.form.emptyState.noSubjects')}</p>
                <p className="mt-2">
                  {t('admin.syllabus.form.emptyState.createSubjectFirst')}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard/syllabus')}
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {mode === 'create'
                ? t('admin.syllabus.form.createTitle')
                : t('admin.syllabus.form.editTitle')}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {mode === 'create'
                ? t('admin.syllabus.form.createSubtitle')
                : t('admin.syllabus.form.editSubtitle')}
            </p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* General Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.syllabus.form.generalInfo')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('admin.syllabus.form.nameLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t(
                              'admin.syllabus.form.namePlaceholder'
                            )}
                            disabled={loading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subjectId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('admin.syllabus.form.subjectLabel')}
                        </FormLabel>
                        <Select
                          value={field.value?.toString() || ''}
                          onValueChange={value =>
                            field.onChange(parseInt(value, 10))
                          }
                          disabled={loading || subjectsLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={t(
                                  'admin.syllabus.form.subjectPlaceholder'
                                )}
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {subjects.map(subject => (
                              <SelectItem
                                key={subject.subjectId}
                                value={subject.subjectId.toString()}
                              >
                                {subject.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="level"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('admin.syllabus.form.levelLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t(
                              'admin.syllabus.form.levelPlaceholder'
                            )}
                            disabled={loading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="target"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('admin.syllabus.form.targetLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t(
                              'admin.syllabus.form.targetPlaceholder'
                            )}
                            disabled={loading}
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('admin.syllabus.form.statusLabel')}
                        </FormLabel>
                        <Select
                          value={field.value?.toString() || 'DRAFT'}
                          onValueChange={field.onChange}
                          disabled={loading}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue
                                placeholder={t(
                                  'admin.syllabus.form.statusPlaceholder'
                                )}
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="DRAFT">
                              {t('admin.syllabus.form.statusDraft')}
                            </SelectItem>
                            <SelectItem value="ACTIVE">
                              {t('admin.syllabus.form.statusActive')}
                            </SelectItem>
                            <SelectItem value="INACTIVE">
                              {t('admin.syllabus.form.statusInactive')}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Syllabus Description Card */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {t('admin.syllabus.form.syllabusDescription')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t('admin.syllabus.form.descriptionLabel')}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t(
                            'admin.syllabus.form.descriptionPlaceholder'
                          )}
                          className="resize-none min-h-[120px]"
                          disabled={loading}
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/dashboard/syllabus')}
                disabled={loading}
              >
                {t('admin.syllabus.form.cancel')}
              </Button>
              <Button type="submit" disabled={loading || subjects.length === 0}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'create'
                  ? t('admin.syllabus.form.createButton')
                  : t('admin.syllabus.form.updateButton')}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
