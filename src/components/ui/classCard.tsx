import React from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Button } from './button'
import { useTranslation } from 'react-i18next'
import type { Class } from '@/models/class'

interface ClassCardProps {
  classData: Class
}

export const ClassCard: React.FC<ClassCardProps> = ({ classData }) => {
  const { t, i18n } = useTranslation()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(
      i18n.language === 'vi' ? 'vi-VN' : 'en-US',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }
    )
  }

  return (
    <div className="w-full rounded-xl bg-white p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
      {/* Header with Status Badge */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-2 flex-1">
          {t('classCard.class')}: {classData.classTitle}
        </h3>
      </div>

      {/* Course Link */}
      <Link
        to={`/course/${classData.courseId}`}
        className="block mb-4 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors line-clamp-1"
      >
        {t('classCard.course')}: {classData.courseName}
      </Link>

      {/* Instructor Info */}
      <div className="mb-4 flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
        <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
          <AvatarImage
            src={classData.tutorAvatar || '/placeholder.svg'}
            alt={classData.tutorName}
          />
          <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold">
            {classData.tutorName[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            {t('profilePage.instructor')}
          </p>
          <p className="text-sm font-semibold text-gray-900 truncate">
            {classData.tutorName}
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="mb-6 flex items-center justify-between gap-4 py-4 border-t border-b border-gray-100">
        <div className="text-center flex-1">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <p className="text-xs font-medium text-gray-500">
              {t('profilePage.students')}
            </p>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {classData.currentStudents}/{classData.maxStudents}
          </p>
        </div>

        <div className="text-center flex-1">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <p className="text-xs font-medium text-gray-500">
              {t('profilePage.startDate')}
            </p>
          </div>
          <p className="text-sm font-bold text-gray-900">
            {formatDate(classData.startDate)}
          </p>
        </div>

        <div className="text-center flex-1">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <p className="text-xs font-medium text-gray-500">
              {t('profilePage.endDate')}
            </p>
          </div>
          <p className="text-sm font-bold text-gray-900">
            {formatDate(classData.endDate)}
          </p>
        </div>
      </div>

      {/* Action Button */}
      <Link to={`/class/${classData.classId}`} className="block">
        <Button className="w-full bg-[#614BD4] hover:bg-[#4c35c2] text-white font-semibold transition-colors">
          <Users className="mr-2 h-4 w-4" />
          {t('profilePage.viewClass')}
        </Button>
      </Link>
    </div>
  )
}
