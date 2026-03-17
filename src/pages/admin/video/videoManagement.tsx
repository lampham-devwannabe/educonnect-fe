import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import VideoUpload from './videoUpload'
import VideoList from './videoList'
import { useTranslation } from 'react-i18next'
import { Video } from 'lucide-react'

const VideoManagement = () => {
  const { t } = useTranslation()

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Video className="h-8 w-8 text-orange-600" />
            {t('admin.video.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.video.subtitle')}</p>
        </div>
      </div>

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">
            {t('admin.video.uploadVideo')}
          </TabsTrigger>
          <TabsTrigger value="manage">
            {t('admin.video.manageVideos')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <VideoUpload />
        </TabsContent>

        <TabsContent value="manage">
          <VideoList />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default VideoManagement
