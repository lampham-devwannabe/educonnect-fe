import { Button } from '@/components/ui/button'
import type { CourseSummary } from '@/models/course'
import { t } from 'i18next'

interface CourseCardProps {
  course: CourseSummary
  onClick: (courseId: number) => void
}

export default function CourseCard({ course, onClick }: CourseCardProps) {
  return (
    <div onClick={() => onClick(course.id)} className="group cursor-pointer">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        {/* Ảnh */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
          {course.pictureUrl ? (
            <img
              src={course.pictureUrl}
              alt={course.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
              {t('courseTutor.noImage')}
            </div>
          )}

          {/* Overlay nhẹ khi hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Nội dung */}
        <div className="flex flex-1 flex-col gap-3 p-4">
          <h3 className="line-clamp-2 text-lg font-semibold">{course.name}</h3>

          <div className="mt-auto">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={e => {
                e.stopPropagation()
                onClick(course.id)
              }}
            >
              {t('courseTutor.viewDetails')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
