import { useState, useEffect } from 'react'

export const useEnrollListHooks = (): {
  enrollListData: any[]
  fetchEnrollList: () => Promise<void>
} => {
  const [enrollListData, setEnrollListData] = useState<any[]>([])

  const fetchEnrollList = async (): Promise<void> => {
    try {
      const formData = new FormData()
      const res = await fetch('/api/course/enroll-list', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      console.log('Sales data:', data)

      // Add fallback to empty array if enrollList is undefined
      setEnrollListData(data.enrollList || [])
    } catch (error) {
      console.error('Error fetching notification data:', error)
      setEnrollListData([]) // Set empty array on error
    }
  }

  useEffect(() => {
    fetchEnrollList()
  }, [])

  return { enrollListData, fetchEnrollList }
}
