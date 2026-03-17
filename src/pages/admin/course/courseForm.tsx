import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Combobox, type ComboboxOption } from '@/components/ui/combobox'

import { Loader2, Save, Upload, Image as ImageIcon } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  getCourseByID,
  createCourse,
  updateCourse,
  getTutorsBySubject,
} from '@/services/api/courseApi'
import { fetchSyllabusList } from '@/services/api/syllabusApi'
import { uploadCourseImage } from '@/services/api/imageUploadApi'
import { toast } from '@/hooks/useToast'
import type { Syllabus } from '@/models/syllabus'
import { courseConstants, courseMessages } from '@/constants/const'
import type { CreateCourseRequest, UpdateCourseRequest } from '@/models/course'
import { useTranslation } from 'react-i18next'

const CourseForm = () => {
  const { t } = useTranslation()

  const courseSchema = z.object({
    name: z.string().min(3, t('courseForm.courseNameMinLength')),
    description: z.string().optional(),
    price: z.number().min(0, t('courseForm.priceMinimum')).optional(),
    totalLessons: z
      .number()
      .min(0, t('courseForm.totalLessonsMinimum'))
      .optional(),
    type: z.enum([
      courseConstants.TYPE.ONLINE,
      courseConstants.TYPE.SELF_PACED,
    ] as const),
    status: z.enum([
      courseConstants.STATUS.PLANNED,
      courseConstants.STATUS.ONGOING,
      courseConstants.STATUS.INACTIVE,
    ] as const),
    isCombo: z.boolean(),
    syllabusId: z.number().min(1, t('courseForm.syllabusIsRequired')),
    tutorId: z.string().min(1, t('courseForm.tutorIdRequired')),
    pictureUrl: z.string().optional(),
  })

  type CourseFormValues = z.infer<typeof courseSchema>

  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [syllabuses, setSyllabuses] = useState<Syllabus[]>([])
  const [tutors, setTutors] = useState<any[]>([])
  const [loadingTutors, setLoadingTutors] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      name: '',
      description: '',
      price: undefined,
      totalLessons: 10,
      type: courseConstants.TYPE.ONLINE,
      status: courseConstants.STATUS.PLANNED,
      isCombo: false,
      syllabusId: undefined,
      tutorId: '',
      pictureUrl: undefined,
    },
  })

  const selectedSyllabusId = form.watch('syllabusId')
  const courseType = form.watch('type')
  const totalLessons = form.watch('totalLessons')
  const selectedTutorId = form.watch('tutorId')

  useEffect(() => {
    if (selectedSyllabusId) {
      loadTutorsBySyllabus(selectedSyllabusId)
    } else {
      setTutors([])
      form.setValue('tutorId', '')
    }
  }, [selectedSyllabusId])

  // ✅ Auto-calculate price for ONLINE courses
  useEffect(() => {
    if (
      courseType === courseConstants.TYPE.ONLINE &&
      selectedTutorId &&
      totalLessons
    ) {
      const selectedTutor = tutors.find(t => t.id === selectedTutorId)
      if (selectedTutor?.hourlyRate) {
        const calculatedPrice = Math.round(
          totalLessons * selectedTutor.hourlyRate * 1.5
        )
        form.setValue('price', calculatedPrice)
      }
    }
  }, [courseType, selectedTutorId, totalLessons, tutors])

  useEffect(() => {
    loadSyllabuses()
    if (isEdit && id) {
      loadCourse()
    }
  }, [id, isEdit])

  const loadSyllabuses = async () => {
    try {
      const data = await fetchSyllabusList(0, 1000, 'syllabusId', 'desc')
      if (data?.content) {
        setSyllabuses(data.content)
      }
    } catch (error) {
      console.error('Error loading syllabuses:', error)
    }
  }

  const loadTutorsBySyllabus = async (syllabusId: number) => {
    const selectedSyllabus = syllabuses.find(s => s.syllabusId === syllabusId)
    if (!selectedSyllabus) return

    try {
      setLoadingTutors(true)
      const data = await getTutorsBySubject(selectedSyllabus.subjectId)
      if (data) {
        setTutors(data)
      } else {
        setTutors([])
      }
    } catch (error) {
      console.error('Error loading tutors:', error)
      setTutors([])
      toast({
        title: t('common.error'),
        description: t('courseForm.loadTutorsFailed'),
        variant: 'destructive',
      })
    } finally {
      setLoadingTutors(false)
    }
  }

  const loadCourse = async () => {
    if (!id) return

    try {
      setLoading(true)
      const data = await getCourseByID(id)
      if (data) {
        form.reset({
          name: data.name,
          description: data.description || '',
          price: data.price || 0,
          totalLessons: data.totalLessons || 0,
          type: data.type as (typeof courseConstants.TYPE)[keyof typeof courseConstants.TYPE],
          status:
            data.status as (typeof courseConstants.STATUS)[keyof typeof courseConstants.STATUS],
          isCombo: false,
          syllabusId: data.syllabus?.syllabusId,
          tutorId: data.tutor?.userId || '',
          pictureUrl: data.pictureUrl || undefined,
        })
        if (data.pictureUrl) {
          setPreviewImage(data.pictureUrl)
        }
      }
    } catch (error) {
      console.error('Error loading course:', error)
      toast({
        title: 'Error',
        description: courseMessages.LOAD_ERROR,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: t('common.error'),
        description: t('courseForm.selectValidImage'),
        variant: 'destructive',
      })
      return
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t('common.error'),
        description: t('courseForm.imageSizeLimit'),
        variant: 'destructive',
      })
      return
    }

    try {
      setUploadingImage(true)
      setUploadProgress(0)

      // Create preview
      const reader = new FileReader()
      reader.onload = e => {
        setPreviewImage(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      // For editing existing courses, upload immediately
      if (isEdit && id) {
        const result = await uploadCourseImage(
          parseInt(id),
          file,
          (progress: number) => {
            setUploadProgress(progress)
          }
        )

        if (result) {
          form.setValue('pictureUrl', result)
          toast({
            title: t('common.success'),
            description: t('courseForm.imageUploadSuccess'),
          })
        } else {
          throw new Error('Upload failed - no URL returned')
        }
      } else {
        // For new courses, just store the file temporarily
        // We'll upload it after course creation
        setSelectedFile(file)
        setUploadProgress(100)
        toast({
          title: t('common.success'),
          description: t('courseForm.imageSelectedSuccess'),
        })
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      setPreviewImage(null)
      setSelectedFile(null)
      toast({
        title: t('common.error'),
        description: t('courseForm.imageUploadFailed'),
        variant: 'destructive',
      })
    } finally {
      setUploadingImage(false)
      setUploadProgress(0)
    }
  }

  const onSubmit = async (values: CourseFormValues) => {
    try {
      setSubmitting(true)

      console.log('Form values being submitted:', values)

      if (isEdit && id) {
        // For editing: upload image first if selected, then update course
        let pictureUrl = values.pictureUrl

        if (selectedFile) {
          try {
            setUploadingImage(true)
            pictureUrl = await uploadCourseImage(
              parseInt(id),
              selectedFile,
              (progress: number) => {
                setUploadProgress(progress)
              }
            )
            setUploadingImage(false)
          } catch (error) {
            setUploadingImage(false)
            throw error
          }
        }

        const updateData: UpdateCourseRequest = {
          name: values.name,
          description: values.description,
          price: values.price,
          totalLessons:
            values.type === courseConstants.TYPE.ONLINE
              ? values.totalLessons
              : 0,
          type: values.type,
          status: values.status,
          isCombo: false,
          syllabusId: values.syllabusId,
          tutorId: values.tutorId,
          ...(pictureUrl && { pictureUrl }),
        }
        console.log('Update data being sent:', updateData)
        await updateCourse(parseInt(id), updateData)
        toast({
          title: 'Success',
          description: courseMessages.UPDATE_SUCCESS,
        })
      } else {
        // For creation: create course first, then upload image if selected
        const createData: CreateCourseRequest = {
          name: values.name,
          description: values.description,
          price: values.price,
          totalLessons:
            values.type === courseConstants.TYPE.ONLINE
              ? values.totalLessons
              : 0,
          type: values.type,
          status: values.status,
          isCombo: false,
          syllabusId: values.syllabusId,
          tutorId: values.tutorId,
        }
        console.log('Create data being sent:', createData)
        const createdCourse = await createCourse(createData)

        if (createdCourse && selectedFile) {
          try {
            setUploadingImage(true)
            const pictureUrl = await uploadCourseImage(
              createdCourse.id,
              selectedFile,
              (progress: number) => {
                setUploadProgress(progress)
              }
            )
            setUploadingImage(false)

            // Update the course with the picture URL
            const updateData: UpdateCourseRequest = {
              pictureUrl,
            }
            await updateCourse(createdCourse.id, updateData)
          } catch (error) {
            setUploadingImage(false)
            console.error('Failed to upload course image:', error)
            // Don't fail the entire operation for image upload failure
          }
        }

        toast({
          title: 'Success',
          description: courseMessages.CREATE_SUCCESS,
        })
      }

      // Reset selected file
      setSelectedFile(null)

      // Navigate back with preserved search params
      const params = new URLSearchParams(searchParams)
      navigate(`/dashboard/courses?${params.toString()}`)
    } catch (error: any) {
      console.error('Error saving course:', error)
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || courseMessages.SAVE_ERROR,
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit
            ? t('courseForm.editCourse')
            : t('courseForm.createNewCourse')}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEdit
            ? t('courseForm.updateCourseInfo')
            : t('courseForm.fillDetailsToCreate')}
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('courseForm.courseNameRequired')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('courseForm.courseNamePlaceholder')}
                            value={String(field.value)}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            name={field.name}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('courseForm.description')}</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder={t('courseForm.descriptionPlaceholder')}
                            className="min-h-[120px]"
                            value={String(field.value || '')}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            name={field.name}
                          />
                        </FormControl>
                        <FormDescription>
                          {t('courseForm.provideDetailedDescription')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t('courseForm.courseTypeRequired')}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={String(field.value)}
                            disabled={isEdit}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={t('courseForm.selectCourseType')}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={courseConstants.TYPE.ONLINE}>
                                {courseConstants.TYPE_LABELS.ONLINE}
                              </SelectItem>
                              <SelectItem
                                value={courseConstants.TYPE.SELF_PACED}
                              >
                                {courseConstants.TYPE_LABELS.SELF_PACED}
                              </SelectItem>
                            </SelectContent>
                          </Select>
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
                            {t('courseForm.statusRequired')}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={String(field.value)}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={t('courseForm.selectStatus')}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem
                                value={courseConstants.STATUS.PLANNED}
                              >
                                {courseConstants.STATUS_LABELS.PLANNED}
                              </SelectItem>
                              <SelectItem
                                value={courseConstants.STATUS.ONGOING}
                              >
                                {courseConstants.STATUS_LABELS.ONGOING}
                              </SelectItem>
                              <SelectItem
                                value={courseConstants.STATUS.INACTIVE}
                              >
                                {courseConstants.STATUS_LABELS.INACTIVE}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Total Lessons Field - only for ONLINE courses */}
                  {courseType === courseConstants.TYPE.ONLINE && (
                    <FormField
                      control={form.control}
                      name="totalLessons"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t('courseForm.totalLessonsLabel')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              placeholder={t(
                                'courseForm.totalLessonsPlaceholder'
                              )}
                              value={Number(field.value || 10)}
                              onChange={e =>
                                field.onChange(parseInt(e.target.value) || 10)
                              }
                              onBlur={field.onBlur}
                              name={field.name}
                            />
                          </FormControl>
                          <FormDescription>
                            {t('courseForm.totalLessonsDescription')}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => {
                      // Format number to Vietnamese format (000.000)
                      const formatPrice = (value: number | undefined) => {
                        if (!value && value !== 0) return ''
                        return value.toLocaleString('vi-VN')
                      }

                      // Parse Vietnamese format back to number
                      const parsePrice = (value: string) => {
                        const cleaned = value.replace(/\./g, '')
                        const parsed = parseFloat(cleaned)
                        return isNaN(parsed) ? 0 : parsed
                      }

                      return (
                        <FormItem>
                          <FormLabel>{t('courseForm.price')}</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder={t('courseForm.pricePlaceholder')}
                              value={formatPrice(
                                typeof field.value === 'number'
                                  ? field.value
                                  : undefined
                              )}
                              onChange={e => {
                                const numericValue = parsePrice(e.target.value)
                                field.onChange(numericValue)
                              }}
                              onBlur={field.onBlur}
                              name={field.name}
                              disabled={
                                courseType === courseConstants.TYPE.ONLINE
                              }
                              className={
                                courseType === courseConstants.TYPE.ONLINE
                                  ? 'bg-gray-100'
                                  : ''
                              }
                            />
                          </FormControl>
                          {courseType === courseConstants.TYPE.ONLINE && (
                            <FormDescription className="text-blue-600">
                              {t('courseForm.priceAutoCalculated')}
                            </FormDescription>
                          )}
                          <FormMessage />
                        </FormItem>
                      )
                    }}
                  />
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="syllabusId"
                    render={({ field }) => {
                      const syllabusOptions: ComboboxOption[] = syllabuses.map(
                        syllabus => ({
                          value: syllabus.syllabusId.toString(),
                          label: `${syllabus.name} - ${syllabus.level}`,
                        })
                      )

                      return (
                        <FormItem>
                          <FormLabel>
                            {t('courseForm.syllabusRequired')}
                          </FormLabel>
                          <FormControl>
                            <Combobox
                              options={syllabusOptions}
                              value={field.value?.toString()}
                              onValueChange={value =>
                                field.onChange(
                                  value ? parseInt(value) : undefined
                                )
                              }
                              placeholder={t('courseForm.selectSyllabus')}
                              searchPlaceholder={t('courseForm.searchSyllabus')}
                              emptyText={t('courseForm.noSyllabusFound')}
                              disabled={isEdit}
                            />
                          </FormControl>
                          <FormDescription>
                            {t('courseForm.selectSyllabusToLoadTutors')}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )
                    }}
                  />

                  <FormField
                    control={form.control}
                    name="tutorId"
                    render={({ field }) => {
                      const tutorOptions: ComboboxOption[] = tutors.map(
                        tutor => {
                          const formattedRate = tutor.hourlyRate
                            ? tutor.hourlyRate.toLocaleString('vi-VN')
                            : '0'
                          const email = tutor.email || t('courseForm.noEmail')
                          return {
                            value: tutor.id,
                            label: `${tutor.tutorName} - ${formattedRate} VND - ${email}`,
                          }
                        }
                      )

                      const getPlaceholder = () => {
                        if (loadingTutors) return t('courseForm.loadingTutors')
                        if (!selectedSyllabusId)
                          return t('courseForm.selectSyllabusFirst')
                        return t('courseForm.selectTutor')
                      }

                      return (
                        <FormItem>
                          <FormLabel>{t('courseForm.tutorRequired')}</FormLabel>
                          <FormControl>
                            <Combobox
                              options={tutorOptions}
                              value={field.value ? String(field.value) : ''}
                              onValueChange={field.onChange}
                              placeholder={getPlaceholder()}
                              searchPlaceholder={t('courseForm.searchTutor')}
                              emptyText={t('courseForm.noTutorsAvailable')}
                              disabled={
                                isEdit || !selectedSyllabusId || loadingTutors
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            {t('courseForm.selectTutorForCourse')}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )
                    }}
                  />

                  <div className="space-y-2">
                    <Label>{t('courseForm.courseImage')}</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-gray-50">
                      {previewImage ? (
                        <div className="relative w-full">
                          <img
                            src={previewImage}
                            alt={t('courseForm.coursePreview')}
                            className="w-full h-64 object-cover"
                          />
                          {uploadingImage && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                              <div className="text-white text-lg font-medium">
                                {uploadProgress}%
                              </div>
                            </div>
                          )}
                          <div className="p-4 bg-white border-t">
                            <Label
                              htmlFor="course-image-upload"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                            >
                              <Upload className="w-4 h-4" />
                              {uploadingImage
                                ? t('courseForm.uploading')
                                : t('courseForm.uploadImage')}
                            </Label>
                            <p className="text-sm text-gray-500 mt-2">
                              {t('courseForm.imageFormat')}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="p-8 flex flex-col items-center justify-center gap-4 min-h-[280px]">
                          <ImageIcon className="w-20 h-20 text-gray-400" />
                          <Label
                            htmlFor="course-image-upload"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                          >
                            <Upload className="w-4 h-4" />
                            {uploadingImage
                              ? t('courseForm.uploading')
                              : t('courseForm.uploadImage')}
                          </Label>
                          <p className="text-sm text-gray-500">
                            {t('courseForm.imageFormat')}
                          </p>
                        </div>
                      )}
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="hidden"
                        id="course-image-upload"
                      />
                      {uploadingImage && (
                        <div className="px-4 pb-4">
                          <Progress value={uploadProgress} className="w-full" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-end pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams)
                    navigate(`/dashboard/courses?${params.toString()}`)
                  }}
                  disabled={submitting}
                >
                  {t('courseForm.cancel')}
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {isEdit
                        ? t('courseForm.updating')
                        : t('courseForm.creating')}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {isEdit
                        ? t('courseForm.updateCourse')
                        : t('courseForm.createCourse')}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

export default CourseForm
