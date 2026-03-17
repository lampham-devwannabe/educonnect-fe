import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart3, Calendar, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Syllabus } from '@/models/syllabus'

interface SyllabusCardProps {
  syllabus: Syllabus
}

// Status badge colors
const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800'
    case 'draft':
      return 'bg-yellow-100 text-yellow-800'
    case 'archived':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-blue-100 text-blue-800'
  }
}

// Format date helper
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Trim text helper
const trimText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export function SyllabusCard({ syllabus }: SyllabusCardProps) {
  const navigate = useNavigate()

  return (
    <Card
      className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow flex flex-col h-[280px]"
      onClick={() => navigate(`/syllabus/${syllabus.syllabusId}`)}
    >
      <CardContent className="p-0 flex-grow">
        <div className="p-6">
          <div className="flex justify-between items-start mb-2">
            <Badge className={getStatusColor(syllabus.status)}>
              {syllabus.status}
            </Badge>
            <div className="flex items-center text-sm text-gray-500">
              <BarChart3 className="h-3 w-3 mr-1" />
              {syllabus.level}
            </div>
          </div>

          <h3 className="font-semibold text-lg mb-1 line-clamp-2">
            {syllabus.name}
          </h3>

          <p className="text-gray-600 text-sm line-clamp-3">
            {trimText(syllabus.description, 100)}
          </p>
        </div>
      </CardContent>

      <CardFooter className="bg-gray-50 px-6 py-3 flex justify-between mt-auto">
        <div className="flex items-center text-sm text-gray-500">
          <Calendar className="h-3 w-3 mr-1" />
          {formatDate(
            syllabus.createdAt ? syllabus.createdAt : new Date().toISOString()
          )}
        </div>

        <div className="flex items-center text-sm font-medium text-blue-600">
          View Details
          <ChevronRight className="h-3 w-3 ml-1" />
        </div>
      </CardFooter>
    </Card>
  )
}
