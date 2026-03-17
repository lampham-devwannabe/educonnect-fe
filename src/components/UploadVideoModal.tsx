import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Upload, X, FileVideo, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/useToast'
import { videoService } from '@/services/videoService'
import type { VideoLessonRequest } from '@/models/videoLesson'
import { getCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'

interface UploadVideoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lessonId: number
  onUploadSuccess?: () => void
}

type UploadStage =
  | 'idle'
  | 'creating'
  | 'uploading'
  | 'processing'
  | 'completed'

export function UploadVideoModal({
  open,
  onOpenChange,
  lessonId,
  onUploadSuccess,
}: UploadVideoModalProps) {
  const { t } = useTranslation()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadStage, setUploadStage] = useState<UploadStage>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [videoType, setVideoType] = useState<
    'THEORY' | 'PRACTICE' | 'DEMO' | 'REVIEW' | 'RECORDING'
  >('THEORY')
  const [accessType, setAccessType] = useState<
    'PUBLIC' | 'ENROLLED_ONLY' | 'PAID_ONLY'
  >('ENROLLED_ONLY')
  const [isPreview, setIsPreview] = useState(false)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        toast({
          variant: 'destructive',
          title: t('common.error'),
          description: t('admin.videoList.selectValidVideo'),
        })
        return
      }
      setSelectedFile(file)
      // Auto-fill title if empty
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''))
      }
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setUploadProgress(0)
  }

  const resetForm = () => {
    setSelectedFile(null)
    setTitle('')
    setDescription('')
    setVideoType('THEORY')
    setAccessType('ENROLLED_ONLY')
    setIsPreview(false)
    setUploadStage('idle')
    setUploadProgress(0)
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        variant: 'destructive',
        title: t('common.error'),
        description: t('admin.videoList.selectValidVideo'),
      })
      return
    }

    if (!title.trim()) {
      toast({
        variant: 'destructive',
        title: t('common.error'),
        description: t('admin.videoList.titlePlaceholder'),
      })
      return
    }

    // Get token from cookie or sessionStorage
    const token =
      getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (!token) {
      toast({
        variant: 'destructive',
        title: t('common.error'),
        description: t('admin.videoList.noAuthToken'),
      })
      return
    }

    try {
      // Stage 1: Create video lesson
      setUploadStage('creating')
      toast({
        title: t('admin.videoList.creatingVideoLesson'),
      })

      const payload: VideoLessonRequest = {
        lessonId,
        title: title.trim(),
        description: description.trim() || undefined,
        videoType,
        accessType,
        isPreview,
      }

      const videoLesson = await videoService.createVideoLesson(token, payload)

      // Stage 2: Get upload URL
      toast({
        title: t('admin.videoList.gettingUploadUrl'),
      })

      const { uploadUrl } = await videoService.getUploadUrl(
        videoLesson.videoLessonId,
        token
      )

      // Stage 3: Upload to S3
      setUploadStage('uploading')
      toast({
        title: t('admin.videoList.uploadingVideo'),
      })

      await videoService.uploadToS3(uploadUrl, selectedFile, percent => {
        setUploadProgress(Math.round(percent))
      })

      // Upload completed - show success and close modal
      toast({
        title: t('common.success'),
        description:
          'Video uploaded successfully! Processing will continue in the background.',
      })

      // Refresh the video list to show the new video with Processing status
      onUploadSuccess?.()

      // Close modal and reset form
      onOpenChange(false)
      resetForm()

      // Note: Video will continue processing in the background
      // The video list will show "Processing" status until it's ready
    } catch (error) {
      console.error('Upload failed:', error)
      toast({
        variant: 'destructive',
        title: t('common.error'),
        description:
          error instanceof Error
            ? error.message
            : t('admin.videoList.uploadFailed'),
      })
      setUploadStage('idle')
      setUploadProgress(0)
    }
  }

  const isUploading = uploadStage !== 'idle' && uploadStage !== 'completed'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {t('admin.videoList.uploadVideo')} Lesson
          </DialogTitle>
          <DialogDescription>
            Upload a video for this lesson. Fill in the details below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="video-file" className="text-sm font-medium">
              {t('admin.videoList.videoFile')} *
            </Label>
            {!selectedFile ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  id="video-file"
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={isUploading}
                />
                <label
                  htmlFor="video-file"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-12 w-12 text-gray-400 mb-3" />
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    Click to upload video
                  </p>
                  <p className="text-xs text-gray-500">
                    MP4, MOV, AVI or other video formats
                  </p>
                </label>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded">
                      <FileVideo className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  {!isUploading && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveFile}
                      className="h-8 w-8"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              {t('admin.videoList.videoTitle')} *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t('admin.videoList.titlePlaceholder')}
              disabled={isUploading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              {t('admin.videoList.description')}
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={t('admin.videoList.descriptionPlaceholder')}
              rows={3}
              disabled={isUploading}
            />
          </div>

          {/* Video Type */}
          <div className="space-y-2">
            <Label htmlFor="video-type" className="text-sm font-medium">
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

          {/* Access Type */}
          <div className="space-y-2">
            <Label htmlFor="access-type" className="text-sm font-medium">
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

          {/* Is Preview */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is-preview"
              checked={isPreview}
              onCheckedChange={setIsPreview}
              disabled={isUploading}
            />
            <Label
              htmlFor="is-preview"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {t('admin.videoList.markAsPreview')}
            </Label>
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2 pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">
                  {uploadStage === 'creating' && 'Creating video lesson...'}
                  {uploadStage === 'uploading' &&
                    `${t('admin.videoList.uploading')} ${uploadProgress}%`}
                </span>
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              </div>
              {uploadStage === 'uploading' && (
                <Progress value={uploadProgress} className="h-2" />
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              resetForm()
            }}
            disabled={isUploading}
          >
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || !title.trim() || isUploading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
