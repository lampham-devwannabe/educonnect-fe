import { BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/utils/formatCurrency'
import { Separator } from '@/components/ui/separator'
import type { CourseDetails } from '@/models/course'

interface CourseCardProps {
  course: CourseDetails
  onClick: () => void
  onRemove?: (e: React.MouseEvent) => void
  removing?: boolean
  showRemoveButton?: boolean
  typeLabel?: {
    online: string
    selfPaced: string
  }
  noDescriptionText?: string
  freeText?: string
}

const CourseCard = ({
  course,
  onClick,
  typeLabel = { online: 'Online', selfPaced: 'Self-Paced' },
  noDescriptionText = 'No description available',
  freeText = 'Free',
}: CourseCardProps) => {
  return (
    <div
      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group cursor-pointer"
      onClick={onClick}
    >
      {/* Course Image */}
      <div
        className={`relative h-48 flex items-center justify-center overflow-hidden ${
          course.pictureUrl
            ? 'bg-gradient-to-br from-gray-200 to-gray-400'
            : 'bg-[#614BD4]'
        }`}
      >
        {course.pictureUrl ? (
          <img
            src={course.pictureUrl}
            alt={course.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <BookOpen className="h-16 w-16 text-white" />
        )}

        {/* Type Badge - Top Left */}
        <Badge className="absolute top-4 left-4 bg-orange-500 hover:bg-orange-600 text-white">
          {course.type === 'ONLINE' ? typeLabel.online : typeLabel.selfPaced}
        </Badge>
      </div>

      <div className="p-6 space-y-4">
        {/* Course Title */}
        <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 min-h-[3.5rem]">
          {course.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 min-h-[2.5rem]">
          {course.description || noDescriptionText}
        </p>

        <Separator />

        {/* Tutor Info and Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {/* Tutor Info */}
            {course.tutor && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                {course.tutor.avatar ? (
                  <img
                    src={course.tutor.avatar}
                    alt={`${course.tutor.firstName} ${course.tutor.lastName}`}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-[#6750db] rounded-full flex items-center justify-center text-white font-semibold">
                    {course.tutor.firstName.charAt(0)}
                  </div>
                )}
                <span>
                  {course.tutor.firstName} {course.tutor.lastName}
                </span>
              </div>
            )}
          </div>
          <span className="text-xl font-bold text-[#6750db]">
            {course.price ? formatCurrency(course.price) : freeText}
            {course.price && 'đ'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default CourseCard
