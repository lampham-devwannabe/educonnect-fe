import { useState, useEffect } from 'react'
import {
  getTutorMonthlySummaries,
  getTutorMonthlyDashboard,
  getTutorMonthlyDetail,
} from '@/services/api/adminTutorStatsApi'
import type {
  TutorMonthlySummaryResponse,
  TutorMonthlyDashboard,
  TutorMonthlyDetail,
} from '@/models/adminStatistics'

/**
 * Hook for fetching tutor monthly summaries with pagination
 */
export const useTutorMonthlySummaries = (
  year: number,
  month: number,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'teachingHours',
  sortDirection: 'ASC' | 'DESC' = 'DESC'
) => {
  const [data, setData] = useState<TutorMonthlySummaryResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await getTutorMonthlySummaries(
        year,
        month,
        page,
        size,
        sortBy,
        sortDirection
      )
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [year, month, page, size, sortBy, sortDirection])

  return { data, loading, error, refetch: fetchData }
}

/**
 * Hook for fetching tutor monthly dashboard overview
 */
export const useTutorMonthlyDashboard = (year: number, month: number) => {
  const [data, setData] = useState<TutorMonthlyDashboard | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await getTutorMonthlyDashboard(year, month)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [year, month])

  return { data, loading, error, refetch: fetchData }
}

/**
 * Hook for fetching tutor monthly detail (only when enabled)
 */
export const useTutorMonthlyDetail = (
  id: number | null,
  year: number,
  month: number,
  enabled: boolean = true
) => {
  const [data, setData] = useState<TutorMonthlyDetail | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    if (!id || !enabled) {
      setData(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const result = await getTutorMonthlyDetail(id, year, month)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id, year, month, enabled])

  return { data, loading, error, refetch: fetchData }
}
