import React, { useState, useEffect, useCallback } from 'react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { BookOpen } from 'lucide-react'

// Import our new components
import { SyllabusCard } from '@/components/syllabusCard'
import { SyllabusSearch } from '@/components/syllabusSearch'
import { fetchSyllabusList } from '@/services/api/syllabusApi'
import type { Syllabus } from '@/models/syllabus'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

export default function SyllabusPublicList(): React.ReactElement {
  const [syllabi, setSyllabi] = useState<Syllabus[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(0) // API uses 0-based pagination
  const [totalItems, setTotalItems] = useState<number>(0)
  const [totalPages, setTotalPages] = useState<number>(0)
  const [itemsPerPage] = useState<number>(12)

  // Filter and search state
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [levelFilter, setLevelFilter] = useState<string>('all')

  // Fetch syllabi with filters
  const fetchSyllabiData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetchSyllabusList(
        currentPage,
        itemsPerPage,
        'syllabusId',
        'desc'
      )

      if (response) {
        // Apply client-side filtering for search and filters
        let filtered = [...response.content]

        if (searchTerm) {
          const term = searchTerm.toLowerCase()
          filtered = filtered.filter(
            item =>
              item.name.toLowerCase().includes(term) ||
              item.description?.toLowerCase().includes(term) ||
              item.level.toLowerCase().includes(term)
          )
        }

        if (statusFilter && statusFilter !== 'all') {
          filtered = filtered.filter(
            item => item.status?.toLowerCase() === statusFilter.toLowerCase()
          )
        }

        if (levelFilter && levelFilter !== 'all') {
          filtered = filtered.filter(
            item => item.level?.toLowerCase() === levelFilter.toLowerCase()
          )
        }

        setSyllabi(filtered)
        setTotalItems(response.totalElements)
        setTotalPages(response.totalPages)
      } else {
        setSyllabi([])
        setTotalItems(0)
        setTotalPages(0)
      }
    } catch (err) {
      setError('Failed to load syllabi')
      console.error(err)
      setSyllabi([])
    } finally {
      setLoading(false)
    }
  }, [currentPage, itemsPerPage, searchTerm, statusFilter, levelFilter])

  useEffect(() => {
    fetchSyllabiData()
  }, [fetchSyllabiData])

  // Handle search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(0) // Reset to first page on new search
  }

  // Handle filter changes
  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    setCurrentPage(0)
  }

  const handleLevelChange = (value: string) => {
    setLevelFilter(value)
    setCurrentPage(0)
  }

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Header */}
      <div className="w-full bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-navy-900">
                SYLLABUS
              </h1>
              <p className="mt-2 text-gray-600">
                Browse and manage your educational syllabi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Search and Filters Component */}
        <SyllabusSearch
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          levelFilter={levelFilter}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onLevelChange={handleLevelChange}
        />

        {/* Results Summary */}
        {!loading && syllabi.length > 0 && (
          <div className="mb-4 text-sm text-gray-600">
            Showing {syllabi.length} of {totalItems} syllabi
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: itemsPerPage }).map((_, i) => (
              <Skeleton key={i} className="h-[280px] rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500">{error}</p>
            <Button
              variant="outline"
              onClick={() => fetchSyllabiData()}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : syllabi.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <BookOpen className="h-12 w-12 mx-auto text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">
              No syllabi found
            </h3>
            <p className="mt-1 text-gray-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {syllabi.map(syllabus => (
              <SyllabusCard key={syllabus.syllabusId} syllabus={syllabus} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && syllabi.length > 0 && totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <Pagination>
              <PaginationContent>
                {/* First Page Button */}
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    onClick={e => {
                      e.preventDefault()
                      handlePageChange(0)
                    }}
                    className={
                      currentPage === 0 ? 'pointer-events-none opacity-50' : ''
                    }
                  >
                    First
                  </PaginationLink>
                </PaginationItem>

                {/* Previous Button */}
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={e => {
                      e.preventDefault()
                      if (currentPage > 0) {
                        handlePageChange(currentPage - 1)
                      }
                    }}
                    className={
                      currentPage === 0 ? 'pointer-events-none opacity-50' : ''
                    }
                  />
                </PaginationItem>

                {/* Page Numbers with Ellipsis */}
                {(() => {
                  const maxVisiblePages = 5
                  let startPage = Math.max(
                    0,
                    currentPage - Math.floor(maxVisiblePages / 2)
                  )
                  let endPage = Math.min(
                    totalPages - 1,
                    startPage + maxVisiblePages - 1
                  )

                  // Adjust if we're near the end
                  if (endPage - startPage + 1 < maxVisiblePages) {
                    startPage = Math.max(0, endPage - maxVisiblePages + 1)
                  }

                  const pages = []

                  // First page if not in visible range
                  if (startPage > 0) {
                    pages.push(
                      <PaginationItem key="page-0">
                        <PaginationLink
                          href="#"
                          onClick={e => {
                            e.preventDefault()
                            handlePageChange(0)
                          }}
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                    )

                    // Ellipsis after first page if needed
                    if (startPage > 1) {
                      pages.push(
                        <PaginationItem key="ellipsis-1">
                          <span className="flex h-9 w-9 items-center justify-center">
                            ...
                          </span>
                        </PaginationItem>
                      )
                    }
                  }

                  // Visible page range
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(
                      <PaginationItem key={`page-${i}`}>
                        <PaginationLink
                          href="#"
                          isActive={i === currentPage}
                          onClick={e => {
                            e.preventDefault()
                            handlePageChange(i)
                          }}
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  }

                  // Last page if not in visible range
                  if (endPage < totalPages - 1) {
                    // Ellipsis before last page if needed
                    if (endPage < totalPages - 2) {
                      pages.push(
                        <PaginationItem key="ellipsis-2">
                          <span className="flex h-9 w-9 items-center justify-center">
                            ...
                          </span>
                        </PaginationItem>
                      )
                    }

                    pages.push(
                      <PaginationItem key={`page-${totalPages - 1}`}>
                        <PaginationLink
                          href="#"
                          onClick={e => {
                            e.preventDefault()
                            handlePageChange(totalPages - 1)
                          }}
                        >
                          {totalPages}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  }

                  return pages
                })()}

                {/* Next Button */}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={e => {
                      e.preventDefault()
                      if (currentPage < totalPages - 1) {
                        handlePageChange(currentPage + 1)
                      }
                    }}
                    className={
                      currentPage === totalPages - 1
                        ? 'pointer-events-none opacity-50'
                        : ''
                    }
                  />
                </PaginationItem>

                {/* Last Page Button */}
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    onClick={e => {
                      e.preventDefault()
                      handlePageChange(totalPages - 1)
                    }}
                    className={
                      currentPage === totalPages - 1
                        ? 'pointer-events-none opacity-50'
                        : ''
                    }
                  >
                    Last
                  </PaginationLink>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </div>
  )
}
