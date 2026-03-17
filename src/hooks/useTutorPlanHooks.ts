import { useState, useEffect } from 'react'

// Define interface for the tutor plan data
interface TutorPlan {
  // Add properties based on your actual tutor plan data structure
  [key: string]: any
}

export const useTutorPlanHooks = (): {
  tutorPlan: TutorPlan | undefined
  fetchTutorPlan: () => Promise<void>
} => {
  const [tutorPlan, settutorPlan] = useState<TutorPlan | undefined>(undefined)

  const fetchTutorPlan = async (): Promise<void> => {
    try {
      const formData = new FormData()
      const res = await fetch('/api/tutorship-plan/all', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      settutorPlan(data)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchTutorPlan()
  }, [])

  return { tutorPlan, fetchTutorPlan }
}
