import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'

// Icons
import {
  BookOpen,
  Calendar,
  User,
  FileText,
  Target,
  BarChart3,
  Clock,
  Edit,
  Download,
  ArrowLeft,
} from 'lucide-react'
import { fetchSyllabusById } from '@/services/api/syllabusApi'
import type { Syllabus } from '@/models/syllabus'

// Interface matching the API response

// Mock fetch function - replace with your actual API call
const fetchData = async (id: string): Promise<Syllabus> => {
  try {
    const data = await fetchSyllabusById(id)
    if (data) {
      return data
    } else {
      throw new Error('Syllabus not found')
    }
  } catch (error) {
    throw error
  }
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
  try {
    return format(new Date(dateString), 'MMM dd, yyyy - h:mm a')
  } catch (e) {
    return dateString
  }
}

export default function SyllabusView(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadSyllabus = async () => {
      try {
        setLoading(true)
        if (!id) {
          throw new Error('No syllabus ID provided')
        }
        const data = await fetchData(id)
        setSyllabus(data)
      } catch (err) {
        setError('Failed to load syllabus details')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadSyllabus()
  }, [id])

  const handleBackClick = () => {
    navigate(-1)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Header */}
      <div className="w-full bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="container mx-auto px-4 py-12">
          <button
            onClick={handleBackClick}
            className="flex items-center text-sm text-gray-600 mb-4 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Syllabi
          </button>

          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
            </div>
          ) : (
            <>
              <h1 className="text-3xl md:text-4xl font-bold text-navy-900">
                {syllabus?.name || 'Syllabus Details'}
              </h1>
              <div className="flex items-center mt-4 text-sm text-gray-500">
                <span>Syllabus</span>
                <span className="mx-2">→</span>
                <span>{syllabus?.name}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-[400px] w-full rounded-xl" />
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500">{error}</p>
            <Button
              variant="outline"
              onClick={handleBackClick}
              className="mt-4"
            >
              Go Back
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Syllabus Details */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-bold">
                      {syllabus?.name}
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Subject ID: {syllabus?.subjectId}
                    </p>
                  </div>
                  <Badge
                    className={getStatusColor(syllabus?.status || '')}
                    variant="outline"
                  >
                    {syllabus?.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Description
                  </h3>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {syllabus?.description}
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      Level
                    </h3>
                    <p className="text-gray-700">{syllabus?.level}</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      Target Audience
                    </h3>
                    <p className="text-gray-700">{syllabus?.target}</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <User className="h-5 w-5 text-blue-600" />
                      Created By
                    </h3>
                    <p className="text-gray-700">{syllabus?.createdBy}</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      Created At
                    </h3>
                    <p className="text-gray-700">
                      {formatDate(syllabus?.createdAt || '')}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <User className="h-5 w-5 text-blue-600" />
                      Last Modified By
                    </h3>
                    <p className="text-gray-700">{syllabus?.modifiedBy}</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Clock className="h-5 w-5 text-blue-600" />
                      Last Modified At
                    </h3>
                    <p className="text-gray-700">
                      {formatDate(syllabus?.modifiedAt || '')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sidebar with Actions */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full flex items-center gap-2">
                    <Edit className="h-4 w-4" />
                    Edit Syllabus
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Related Info</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">
                        Syllabus ID
                      </h4>
                      <p className="text-gray-700">{syllabus?.syllabusId}</p>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">
                        Subject ID
                      </h4>
                      <p className="text-gray-700">{syllabus?.subjectId}</p>
                    </div>
                    <Separator />
                    <Button
                      variant="ghost"
                      className="w-full text-blue-600"
                      onClick={() =>
                        navigate(`/subject/${syllabus?.subjectId}`)
                      }
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      View Related Subject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
