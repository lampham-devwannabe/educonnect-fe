import { useState, useEffect } from 'react'
import { getStudentPreferredTags } from '@/services/api/chatApi'
import type { Tag } from '@/models/tag'

/**
 * Hook to fetch student preferred tags
 * Only fetches when student is authenticated
 */
export function useStudentPreferences(enabled: boolean = true) {
  const [preferredTags, setPreferredTags] = useState<Tag[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!enabled) {
      setPreferredTags([])
      return
    }

    const fetchTags = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const tags = await getStudentPreferredTags()
        setPreferredTags(tags)
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to fetch preferred tags')
        setError(error)
        console.error('Error fetching preferred tags:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTags()
  }, [enabled])

  // Extract preferredTeachingStyles (nameEn values)
  const preferredTeachingStyles = preferredTags.map(tag => tag.nameEn).filter(Boolean)

  return {
    preferredTags,
    preferredTeachingStyles,
    isLoading,
    error,
  }
}

