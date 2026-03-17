import { useState, useEffect } from 'react'
import {
  getAdminStatistics,
  getAdminStatisticsSummary,
  getTutorTeachingStatistics,
} from '@/services/api/adminStatisticsApi'
import type {
  AdminStatistics,
  AdminStatisticsSummary,
  TutorTeachingStatistics,
} from '@/models/adminStatistics'

export const useAdminStatistics = (): {
  adminStatistics: AdminStatistics | null
  loading: boolean
  error: string | null
} => {
  const [adminStatistics, setAdminStatistics] =
    useState<AdminStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const data = await getAdminStatistics()
        setAdminStatistics(data)
        setError(null)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch statistics'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { adminStatistics, loading, error }
}

export const useAdminStatisticsSummary = (): {
  summary: AdminStatisticsSummary | null
  loading: boolean
  error: string | null
} => {
  const [summary, setSummary] = useState<AdminStatisticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const data = await getAdminStatisticsSummary()
        setSummary(data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch summary')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { summary, loading, error }
}

export const useTutorTeachingStatistics = (
  userId: string,
  shouldFetch: boolean = true
): {
  tutorStats: TutorTeachingStatistics | null
  loading: boolean
  error: string | null
} => {
  const [tutorStats, setTutorStats] = useState<TutorTeachingStatistics | null>(
    null
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId || !shouldFetch) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const data = await getTutorTeachingStatistics(userId)
        setTutorStats(data)
        setError(null)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to fetch tutor statistics'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [userId, shouldFetch])

  return { tutorStats, loading, error }
}
