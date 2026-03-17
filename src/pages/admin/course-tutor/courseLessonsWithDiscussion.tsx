import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
    ArrowLeft,
    BookOpen,
    AlertCircle,
    Clock,
    Target,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion'

import { getModulesBySyllabusId } from '@/services/api/moduleApi'
import { getLessonsByModule } from '@/services/api/lessonApi'
import { useToast } from '@/hooks/useToast'
import { getCourseByID } from '@/services/api/courseApi'
import type { CourseDetails } from '@/models/course'
import type { ModuleDetail } from '@/models/module'
import type { LessonDetail } from '@/models/lesson'
import LessonDiscussion from '@/components/lessonDiscussion'

export default function CourseLessonsWithDiscussion() {
    const { t } = useTranslation()
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { toast } = useToast()

    const [course, setCourse] = useState<CourseDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [modules, setModules] = useState<ModuleDetail[]>([])
    const [lessonsMap, setLessonsMap] = useState<Map<number, LessonDetail[]>>(
        new Map()
    )
    const [syllabusLoading, setSyllabusLoading] = useState(false)

    useEffect(() => {
        const fetchCourseData = async () => {
            if (!id) return

            setLoading(true)
            try {
                const courseData = await getCourseByID(id)
                if (courseData) {
                    setCourse(courseData)
                }
            } catch (error) {
                console.error('Error fetching course details:', error)
                toast({
                    title: t('common.error'),
                    description: t('courseDetails.errorLoadingCourse'),
                    variant: 'destructive',
                })
            } finally {
                setLoading(false)
            }
        }

        fetchCourseData()
    }, [id, toast])

    const loadSyllabusContent = async () => {
        if (!course?.syllabus?.syllabusId) return

        setSyllabusLoading(true)
        try {
            // Fetch modules
            const modulesData = await getModulesBySyllabusId(
                course.syllabus.syllabusId
            )
            if (modulesData) {
                setModules(modulesData)

                // Fetch lessons for each module
                const lessonsData = new Map<number, LessonDetail[]>()
                for (const module of modulesData) {
                    const lessons = await getLessonsByModule(module.moduleId)
                    if (lessons) {
                        lessonsData.set(module.moduleId, lessons)
                    }
                }
                setLessonsMap(lessonsData)
            }
        } catch (error) {
            console.error('Error loading syllabus content:', error)
            toast({
                title: t('common.error'),
                description: t('courseDetails.errorLoadingSyllabus'),
                variant: 'destructive',
            })
        } finally {
            setSyllabusLoading(false)
        }
    }

    useEffect(() => {
        if (course?.syllabus?.syllabusId) {
            loadSyllabusContent()
        }
    }, [course?.syllabus?.syllabusId])

    const getStatusBadge = (status: string) => {
        const statusColors: Record<string, string> = {
            DRAFT: 'bg-gray-100 text-gray-800',
            PUBLISHED: 'bg-green-100 text-green-800',
            ARCHIVED: 'bg-red-100 text-red-800',
        }
        return (
            <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
                {t(`courseDetails.statusBadge.${status}`) || status}
            </Badge>
        )
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                <Skeleton className="h-8 w-48 mb-6" />
                <Skeleton className="h-12 w-96 mb-4" />
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }

    if (!course) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                <Card>
                    <CardContent className="pt-8 text-center">
                        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            {t('courseDetails.notFound')}
                        </h2>
                        <p className="text-gray-600 mb-6">
                            {t('courseDetails.notFoundDesc')}
                        </p>
                        <Button onClick={() => navigate('/dashboard/courses/tutor')}>
                            {t('courseDetails.backToCourses')}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Breadcrumb Navigation */}
            <div className="flex items-center justify-between">
                <Button
                    variant="ghost"
                    onClick={() => navigate(`/dashboard/courses/tutor/${course.id}`)}
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    {t('courseDetails.backToCourses')}
                </Button>
            </div>

            {/* Course Title */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {t('courseDetails.lessonsAndDiscussionsTitle')}
                </h1>
                <p className="text-lg text-gray-600">{course.name}</p>
            </div>

            {/* Main Content */}
            {!course.syllabus ? (
                <Card className="flex items-center justify-center" style={{ minHeight: '400px' }}>
                    <CardContent className="text-center py-12">
                        <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">
                            {t('courseDetails.noSyllabusAvailable')}
                        </h3>
                        <p className="text-gray-500 text-sm">
                            {t('courseDetails.noSyllabusDesc')}
                        </p>
                    </CardContent>
                </Card>
            ) : syllabusLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            ) : modules && modules.length > 0 ? (
                <div className="space-y-4">
                    {modules
                        .sort((a, b) => a.orderNumber - b.orderNumber)
                        .map((module) => {
                            const moduleLessons = lessonsMap.get(module.moduleId) || []
                            return (
                                <Card key={module.moduleId}>
                                    <CardHeader className="bg-gray-50">
                                        <CardTitle className="flex items-center justify-between">
                                            <span className="text-xl font-semibold">
                                                {module.title}
                                            </span>
                                            <Badge variant="outline">
                                                {moduleLessons.length} {t('courseDetails.lessons')}
                                            </Badge>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        {moduleLessons.length === 0 ? (
                                            <div className="text-center py-8 text-gray-500">
                                                {t('courseDetails.noLessons')}
                                            </div>
                                        ) : (
                                            <Accordion type="single" collapsible className="w-full">
                                                {moduleLessons
                                                    .sort((a, b) => a.orderNumber - b.orderNumber)
                                                    .map((lesson) => (
                                                        <AccordionItem
                                                            key={lesson.lessonId}
                                                            value={`lesson-${lesson.lessonId}`}
                                                        >
                                                            <AccordionTrigger className="px-6 hover:bg-gray-50">
                                                                <div className="flex items-center gap-3 text-left w-full">
                                                                    <div className="flex-1">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-medium">
                                                                                {lesson.title}
                                                                            </span>
                                                                            {getStatusBadge(lesson.status)}
                                                                        </div>

                                                                    </div>
                                                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                                                        <Clock className="h-4 w-4" />
                                                                        {lesson.durationMinutes} {t('courseDetails.minutes')}
                                                                    </div>
                                                                </div>
                                                            </AccordionTrigger>
                                                            <AccordionContent className="px-6 pb-6">
                                                                <div className="space-y-6 pt-4">
                                                                    {/* Lesson Details */}
                                                                    <div className="space-y-4">
                                                                        <div>
                                                                            <h4 className="text-sm font-semibold text-gray-700 mb-2">
                                                                                {t('courseDetails.lessonDetails')}
                                                                            </h4>
                                                                            <div
                                                                                className="html-content text-sm leading-relaxed text-foreground/90 
                                                                                        [&>p]:mb-3 [&>p:last-child]:mb-0
                                                                                        [&>h1]:text-xl [&>h1]:font-bold [&>h1]:mb-3 [&>h1]:mt-4 [&>h1:first-child]:mt-0
                                                                                        [&>h2]:text-lg [&>h2]:font-bold [&>h2]:mb-2 [&>h2]:mt-4 [&>h2:first-child]:mt-0
                                                                                        [&>h3]:text-base [&>h3]:font-semibold [&>h3]:mb-2 [&>h3]:mt-3 [&>h3:first-child]:mt-0
                                                                                        [&>h4]:text-sm [&>h4]:font-semibold [&>h4]:mb-2 [&>h4]:mt-3 [&>h4:first-child]:mt-0
                                                                                        [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ul]:space-y-1
                                                                                        [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>ol]:space-y-1
                                                                                        [&_li]:pl-1
                                                                                        [&>blockquote]:border-l-4 [&>blockquote]:border-muted-foreground/30 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:my-3
                                                                                        [&_strong]:font-semibold [&_b]:font-semibold
                                                                                        [&_em]:italic [&_i]:italic
                                                                                        [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:no-underline
                                                                                        [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
                                                                                        [&>pre]:bg-muted [&>pre]:p-3 [&>pre]:rounded-md [&>pre]:overflow-x-auto [&>pre]:my-3
                                                                                        [&>hr]:border-muted-foreground/20 [&>hr]:my-4
                                                                                        [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-3 [&_img]:border [&_img]:border-muted [&_img]:block [&_img]:mx-auto
                                                                                        [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-muted [&_th]:px-3 [&_th]:py-2 [&_th]:bg-muted [&_th]:text-left [&_td]:border [&_td]:border-muted [&_td]:px-3 [&_td]:py-2"
                                                                                dangerouslySetInnerHTML={{
                                                                                    __html: lesson.description,
                                                                                }}
                                                                            />
                                                                        </div>

                                                                        {lesson.objectives && (
                                                                            <div>
                                                                                <div className="flex items-center gap-2 mb-2">
                                                                                    <Target className="h-4 w-4 text-blue-600" />
                                                                                    <h4 className="text-sm font-semibold text-gray-700">
                                                                                        {t('courseDetails.lessonObjectives')}
                                                                                    </h4>
                                                                                </div>
                                                                                <div
                                                                                    className="html-content text-sm leading-relaxed text-foreground/90 
                                                                                                [&>p]:mb-3 [&>p:last-child]:mb-0
                                                                                                [&>h1]:text-xl [&>h1]:font-bold [&>h1]:mb-3 [&>h1]:mt-4 [&>h1:first-child]:mt-0
                                                                                                [&>h2]:text-lg [&>h2]:font-bold [&>h2]:mb-2 [&>h2]:mt-4 [&>h2:first-child]:mt-0
                                                                                                [&>h3]:text-base [&>h3]:font-semibold [&>h3]:mb-2 [&>h3]:mt-3 [&>h3:first-child]:mt-0
                                                                                                [&>h4]:text-sm [&>h4]:font-semibold [&>h4]:mb-2 [&>h4]:mt-3 [&>h4:first-child]:mt-0
                                                                                                [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ul]:space-y-1
                                                                                                [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>ol]:space-y-1
                                                                                                [&_li]:pl-1
                                                                                                [&>blockquote]:border-l-4 [&>blockquote]:border-muted-foreground/30 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:my-3
                                                                                                [&_strong]:font-semibold [&_b]:font-semibold
                                                                                                [&_em]:italic [&_i]:italic
                                                                                                [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:no-underline
                                                                                                [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
                                                                                                [&>pre]:bg-muted [&>pre]:p-3 [&>pre]:rounded-md [&>pre]:overflow-x-auto [&>pre]:my-3
                                                                                                [&>hr]:border-muted-foreground/20 [&>hr]:my-4
                                                                                                [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-3 [&_img]:border [&_img]:border-muted [&_img]:block [&_img]:mx-auto
                                                                                                [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-muted [&_th]:px-3 [&_th]:py-2 [&_th]:bg-muted [&_th]:text-left [&_td]:border [&_td]:border-muted [&_td]:px-3 [&_td]:py-2"
                                                                                    dangerouslySetInnerHTML={{
                                                                                        __html: lesson.objectives,
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        )}

                                                                        <div className="flex items-center gap-4 text-sm">
                                                                            <div className="flex items-center gap-1 text-gray-600">
                                                                                <Clock className="h-4 w-4" />
                                                                                <span>
                                                                                    {t('courseDetails.lessonDuration')}:{' '}
                                                                                    {lesson.durationMinutes}{' '}
                                                                                    {t('courseDetails.minutes')}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <Separator />

                                                                    {/* Discussion Section */}
                                                                    <div>
                                                                        <LessonDiscussion
                                                                            lessonId={lesson.lessonId}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </AccordionContent>
                                                        </AccordionItem>
                                                    ))}
                                            </Accordion>
                                        )}
                                    </CardContent>
                                </Card>
                            )
                        })}
                </div>
            ) : (
                <Card>
                    <CardContent className="text-center py-12">
                        <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-sm text-gray-500">
                            {t('courseDetails.noModules')}
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
