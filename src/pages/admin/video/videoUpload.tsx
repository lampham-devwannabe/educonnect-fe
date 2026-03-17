import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { videoService } from '@/services/videoService'
import { useAuth } from '@/providers/AuthProvider'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import GlobalPagination from '@/components/GlobalPagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { fetchSyllabusList } from '@/services/api/syllabusApi'
import { getModulesBySyllabusIdPaginated } from '@/services/api/moduleApi'
import { getLessonsByModulePaginated } from '@/services/api/lessonApi'
import type { Syllabus } from '@/models/syllabus'
import type { PaginatedResponse } from '@/models/paging'
import type { ModuleDetail } from '@/models/module'
import type { LessonDetail } from '@/models/lesson'
import {
  ChevronRight,
  Home,
  BookOpen,
  FolderOpen,
  FileText,
  Upload,
  Loader2,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useTranslation } from 'react-i18next'

type NavigationStep = 'syllabus' | 'module' | 'lesson' | 'upload'

interface BreadcrumbItem {
  label: string
  step: NavigationStep
  id?: number
}

const VideoUpload = () => {
  const { token } = useAuth()
  const { t } = useTranslation()

  // Navigation state
  const [currentStep, setCurrentStep] = useState<NavigationStep>('syllabus')
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
  ])

  // Selected items
  const [selectedSyllabus, setSelectedSyllabus] = useState<Syllabus | null>(
    null
  )
  const [selectedModule, setSelectedModule] = useState<ModuleDetail | null>(
    null
  )
  const [selectedLesson, setSelectedLesson] = useState<LessonDetail | null>(
    null
  )

  // Data lists
  const [syllabuses, setSyllabuses] =
    useState<PaginatedResponse<Syllabus> | null>(null)
  const [modules, setModules] =
    useState<PaginatedResponse<ModuleDetail> | null>(null)
  const [lessons, setLessons] =
    useState<PaginatedResponse<LessonDetail> | null>(null)

  // Pagination
  const [syllabusPage, setSyllabusPage] = useState(0)
  const [modulePage, setModulePage] = useState(0)
  const [lessonPage, setLessonPage] = useState(0)
  const pageSize = 10

  // Upload state
  const [file, setFile] = useState<File | null>(null)
  const [videoTitle, setVideoTitle] = useState('')
  const [videoDescription, setVideoDescription] = useState('')
  const [videoType, setVideoType] = useState<
    'THEORY' | 'PRACTICE' | 'DEMO' | 'REVIEW' | 'RECORDING'
  >('THEORY')
  const [accessType, setAccessType] = useState<
    'PUBLIC' | 'ENROLLED_ONLY' | 'PAID_ONLY'
  >('ENROLLED_ONLY')
  const [isPreview, setIsPreview] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load data based on current step
  useEffect(() => {
    loadCurrentStepData()
  }, [currentStep, syllabusPage, modulePage, lessonPage])

  const loadCurrentStepData = async () => {
    if (!token) {
      setError(t('admin.videoList.noAuthToken'))
      return
    }

    try {
      setLoading(true)
      setError('')

      switch (currentStep) {
        case 'syllabus':
          await loadSyllabuses()
          break
        case 'module':
          if (selectedSyllabus) {
            await loadModules(selectedSyllabus.syllabusId)
          }
          break
        case 'lesson':
          if (selectedModule) {
            await loadLessons(selectedModule.moduleId)
          }
          break
      }
    } catch (err) {
      console.error('Error loading data:', err)
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const loadSyllabuses = async () => {
    const data = await fetchSyllabusList(
      syllabusPage,
      pageSize,
      'syllabusId',
      'asc'
    )
    if (data) {
      setSyllabuses(data)
    }
  }

  const loadModules = async (syllabusId: number) => {
    const data = await getModulesBySyllabusIdPaginated(
      syllabusId,
      modulePage,
      pageSize,
      'orderNumber',
      'asc'
    )
    setModules(data)
  }

  const loadLessons = async (moduleId: number) => {
    const data = await getLessonsByModulePaginated(
      moduleId,
      lessonPage,
      pageSize,
      'orderNumber',
      'asc'
    )
    setLessons(data)
  }

  // Navigation handlers
  const handleSelectSyllabus = async (syllabus: Syllabus) => {
    setSelectedSyllabus(syllabus)
    setCurrentStep('module')
    setModulePage(0)
    setBreadcrumbs([
      { label: t('admin.videoList.syllabuses'), step: 'syllabus' },
      { label: syllabus.name, step: 'module', id: syllabus.syllabusId },
    ])
  }

  const handleSelectModule = (module: ModuleDetail) => {
    setSelectedModule(module)
    setCurrentStep('lesson')
    setLessonPage(0)
    setBreadcrumbs([
      { label: 'Syllabuses', step: 'syllabus' },
      {
        label: selectedSyllabus?.name || 'Syllabus',
        step: 'module',
        id: selectedSyllabus?.syllabusId,
      },
      { label: module.title, step: 'lesson', id: module.moduleId },
    ])
  }

  const handleSelectLesson = (lesson: LessonDetail) => {
    setSelectedLesson(lesson)
    setCurrentStep('upload')
    setVideoTitle('') // Reset form
    setVideoDescription('')
    setBreadcrumbs([
      { label: 'Syllabuses', step: 'syllabus' },
      {
        label: selectedSyllabus?.name || 'Syllabus',
        step: 'module',
        id: selectedSyllabus?.syllabusId,
      },
      {
        label: selectedModule?.title || 'Module',
        step: 'lesson',
        id: selectedModule?.moduleId,
      },
      { label: lesson.title, step: 'upload', id: lesson.lessonId },
    ])
  }

  const handleBreadcrumbClick = (step: NavigationStep) => {
    setCurrentStep(step)

    // Reset breadcrumbs based on step
    const stepIndex = breadcrumbs.findIndex(b => b.step === step)
    if (stepIndex !== -1) {
      setBreadcrumbs(breadcrumbs.slice(0, stepIndex + 1))
    }

    // Reset pagination and selections for future steps
    if (step === 'syllabus') {
      setSelectedSyllabus(null)
      setSelectedModule(null)
      setSelectedLesson(null)
      setModulePage(0)
      setLessonPage(0)
      resetUploadForm()
    } else if (step === 'module') {
      setSelectedModule(null)
      setSelectedLesson(null)
      setLessonPage(0)
      resetUploadForm()
    } else if (step === 'lesson') {
      setSelectedLesson(null)
      resetUploadForm()
    }
  }

  const resetUploadForm = () => {
    setFile(null)
    setVideoTitle('')
    setVideoDescription('')
    setUploadProgress(0)
    setProcessingProgress(0)
    setStatus('')
    setError('')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type.startsWith('video/')) {
      setFile(selectedFile)
      if (!videoTitle) {
        setVideoTitle(selectedFile.name.replace(/\.[^/.]+$/, ''))
      }
      setError('')
    } else {
      setError(t('admin.videoList.selectValidVideo'))
    }
  }

  const handleUpload = async () => {
    if (!file || !token || !selectedLesson) return

    setIsUploading(true)
    setError('')

    try {
      setStatus(t('admin.videoList.creatingVideoLesson'))
      const videoLesson = await videoService.createVideoLesson(token, {
        lessonId: selectedLesson.lessonId,
        title: videoTitle || file.name.replace(/\.[^/.]+$/, ''),
        description: videoDescription,
        videoType,
        accessType,
        isPreview,
      })

      setStatus(t('admin.videoList.gettingUploadUrl'))
      const { uploadUrl } = await videoService.getUploadUrl(
        videoLesson.videoLessonId,
        token
      )

      setStatus(t('admin.videoList.uploadingVideo'))
      await videoService.uploadToS3(uploadUrl, file, percent => {
        setUploadProgress(percent)
      })

      setStatus(t('admin.videoList.processingVideo'))
      setUploadProgress(100)

      await videoService.waitUntilReady(
        videoLesson.videoLessonId,
        token,
        60,
        10000
      )

      setProcessingProgress(100)
      setStatus(t('admin.videoList.uploadSuccess'))

      setTimeout(() => {
        resetUploadForm()
      }, 3000)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('admin.videoList.uploadFailed')
      )
      setStatus('')
    } finally {
      setIsUploading(false)
    }
  }

  if (loading && !syllabuses && !modules && !lessons) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        <span>{t('admin.videoList.loading')}</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 flex-wrap">
            <Home className="h-4 w-4" />
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="h-4 w-4" />}
                <Button
                  variant={
                    index === breadcrumbs.length - 1 ? 'default' : 'ghost'
                  }
                  size="sm"
                  onClick={() => handleBreadcrumbClick(crumb.step)}
                  disabled={isUploading}
                >
                  {crumb.label}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Syllabus List */}
      {currentStep === 'syllabus' && syllabuses && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              <CardTitle>{t('admin.videoList.selectSyllabus')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.videoList.name')}</TableHead>
                  <TableHead>{t('admin.videoList.level')}</TableHead>
                  <TableHead>{t('admin.videoList.target')}</TableHead>
                  <TableHead>{t('admin.videoList.status')}</TableHead>
                  <TableHead>{t('admin.videoList.action')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syllabuses.content.map(syllabus => (
                  <TableRow key={syllabus.syllabusId}>
                    <TableCell className="font-medium">
                      {syllabus.name}
                    </TableCell>
                    <TableCell>{syllabus.level}</TableCell>
                    <TableCell>{syllabus.target}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{syllabus.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => handleSelectSyllabus(syllabus)}
                      >
                        {t('admin.videoList.select')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          {syllabuses.totalPages > 1 && (
            <GlobalPagination
              currentPage={syllabusPage + 1}
              totalPages={syllabuses.totalPages}
              pageSize={pageSize}
              totalItems={syllabuses.totalElements}
              currentPageDataLength={syllabuses.content.length}
              onPageChange={page => setSyllabusPage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Module List */}
      {currentStep === 'module' && modules && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              <CardTitle>{t('admin.videoList.selectModule')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.videoList.order')}</TableHead>
                      <TableHead>{t('admin.videoList.title')}</TableHead>
                      <TableHead>{t('admin.videoList.status')}</TableHead>
                      <TableHead>{t('admin.videoList.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {modules.content.map(module => (
                      <TableRow key={module.moduleId}>
                        <TableCell>{module.orderNumber}</TableCell>
                        <TableCell className="font-medium">
                          {module.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{module.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handleSelectModule(module)}
                          >
                            {t('admin.videoList.select')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
          {modules.totalPages > 1 && (
            <GlobalPagination
              currentPage={modulePage + 1}
              totalPages={modules.totalPages}
              pageSize={pageSize}
              totalItems={modules.totalElements}
              currentPageDataLength={modules.content.length}
              onPageChange={page => setModulePage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Lesson List */}
      {currentStep === 'lesson' && lessons && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <CardTitle>{t('admin.videoList.selectLesson')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.videoList.order')}</TableHead>
                      <TableHead>{t('admin.videoList.title')}</TableHead>
                      <TableHead>{t('admin.videoList.duration')}</TableHead>
                      <TableHead>{t('admin.videoList.status')}</TableHead>
                      <TableHead>{t('admin.videoList.action')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lessons.content.map(lesson => (
                      <TableRow key={lesson.lessonId}>
                        <TableCell>{lesson.orderNumber}</TableCell>
                        <TableCell className="font-medium">
                          {lesson.title}
                        </TableCell>
                        <TableCell>{lesson.durationMinutes}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{lesson.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handleSelectLesson(lesson)}
                          >
                            {t('admin.videoList.select')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
          {lessons.totalPages > 1 && (
            <GlobalPagination
              currentPage={lessonPage + 1}
              totalPages={lessons.totalPages}
              pageSize={pageSize}
              totalItems={lessons.totalElements}
              currentPageDataLength={lessons.content.length}
              onPageChange={page => setLessonPage(page - 1)}
            />
          )}
        </Card>
      )}

      {/* Upload Form */}
      {currentStep === 'upload' && selectedLesson && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              <CardTitle>
                {t('admin.videoList.uploadVideo')}: {selectedLesson.title}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="video-file">
                {t('admin.videoList.videoFile')} *
              </Label>
              <Input
                id="video-file"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              {file && (
                <p className="text-sm text-gray-600">
                  {t('admin.videoList.selected')}: {file.name} (
                  {(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="video-title">
                {t('admin.videoList.videoTitle')} *
              </Label>
              <Input
                id="video-title"
                value={videoTitle}
                onChange={e => setVideoTitle(e.target.value)}
                placeholder={t('admin.videoList.titlePlaceholder')}
                disabled={isUploading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="video-description">
                {t('admin.videoList.description')}
              </Label>
              <Textarea
                id="video-description"
                value={videoDescription}
                onChange={e => setVideoDescription(e.target.value)}
                placeholder={t('admin.videoList.descriptionPlaceholder')}
                disabled={isUploading}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="video-type">
                  {t('admin.videoList.videoType')}
                </Label>
                <Select
                  value={videoType}
                  onValueChange={(value: any) => setVideoType(value)}
                  disabled={isUploading}
                >
                  <SelectTrigger id="video-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="THEORY">
                      {t('admin.videoList.theory')}
                    </SelectItem>
                    <SelectItem value="PRACTICE">
                      {t('admin.videoList.practice')}
                    </SelectItem>
                    <SelectItem value="DEMO">
                      {t('admin.videoList.demo')}
                    </SelectItem>
                    <SelectItem value="REVIEW">
                      {t('admin.videoList.review')}
                    </SelectItem>
                    <SelectItem value="RECORDING">
                      {t('admin.videoList.recording')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="access-type">
                  {t('admin.videoList.accessType')}
                </Label>
                <Select
                  value={accessType}
                  onValueChange={(value: any) => setAccessType(value)}
                  disabled={isUploading}
                >
                  <SelectTrigger id="access-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PUBLIC">
                      {t('admin.videoList.public')}
                    </SelectItem>
                    <SelectItem value="ENROLLED_ONLY">
                      {t('admin.videoList.enrolledOnly')}
                    </SelectItem>
                    <SelectItem value="PAID_ONLY">
                      {t('admin.videoList.paidOnly')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="is-preview"
                checked={isPreview}
                onChange={e => setIsPreview(e.target.checked)}
                disabled={isUploading}
                className="h-4 w-4"
              />
              <Label htmlFor="is-preview" className="cursor-pointer">
                {t('admin.videoList.markAsPreview')}
              </Label>
            </div>

            <Button
              onClick={handleUpload}
              disabled={!file || !videoTitle.trim() || isUploading}
              className="w-full"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.videoList.uploading')}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  {t('admin.videoList.uploadButton')}
                </>
              )}
            </Button>

            {uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  {t('admin.videoList.uploadProgress')}:{' '}
                  {uploadProgress.toFixed(1)}%
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {processingProgress > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  {t('admin.videoList.processing')}: {processingProgress}%
                </div>
                <Progress value={processingProgress} />
              </div>
            )}

            {status && (
              <Alert>
                <AlertDescription>{status}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default VideoUpload
