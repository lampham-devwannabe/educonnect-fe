import axios from '@/services/axios'

export interface AvailabilityInput {
  day: string
  startTime: string
  endTime: string
}

export interface SearchFilters {
  subject?: string
  levels?: string[]
  tags?: string[]
  price?: {
    min: number
    max: number
  }
  availability?: AvailabilityInput[]
  rating?: number
  [key: string]: any
}

// Search context management
interface SearchContext {
  sessionId: string
  startTime: number
  lastActivity: number
  originalQuery?: string
  originalFilters: string[]
  viewedTutors: Array<{
    tutorId: string
    rank: number
    timestamp: number
  }>
  viewedCourses: Array<{
    courseId: string
    tutorId?: string
    timestamp: number
  }>
}

const SEARCH_SESSION_KEY = 'educonnect_search_session'
const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes

// Unified event interface matching backend InteractionLog
interface InteractionLogEvent {
  sessionId: string
  version: string
  userId: string
  tutorId: number
  eventType: 'view' | 'click' | 'conversion' | 'rating' | 'wishlist' | 'join'
  timestamp: string
  rank?: number
  query?: string
  filters: string[]
  value?: number  // Only for RATING events (rating value 1-5)
  source: boolean  // isFromSearch
}

// Search context functions
export function initSearchSession(
  query?: string,
  filters?: string[]
): string {
  const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const context: SearchContext = {
    sessionId,
    startTime: Date.now(),
    lastActivity: Date.now(),
    originalQuery: query,
    originalFilters: filters || [],
    viewedTutors: [],
    viewedCourses: [],
  }
  
  sessionStorage.setItem(SEARCH_SESSION_KEY, JSON.stringify(context))
  return sessionId
}

export function updateSearchSession(updates: {
  tutorId?: string
  rank?: number
  courseId?: string
  tutorIdForCourse?: string
}): void {
  const context = getSearchContext()
  if (!context) return

  context.lastActivity = Date.now()

  if (updates.tutorId && updates.rank !== undefined) {
    // Remove existing entry for this tutor to avoid duplicates
    context.viewedTutors = context.viewedTutors.filter(
      t => t.tutorId !== updates.tutorId
    )
    context.viewedTutors.push({
      tutorId: updates.tutorId,
      rank: updates.rank,
      timestamp: Date.now(),
    })
  }

  if (updates.courseId) {
    context.viewedCourses = context.viewedCourses.filter(
      c => c.courseId !== updates.courseId
    )
    context.viewedCourses.push({
      courseId: updates.courseId,
      tutorId: updates.tutorIdForCourse,
      timestamp: Date.now(),
    })
  }

  sessionStorage.setItem(SEARCH_SESSION_KEY, JSON.stringify(context))
}

export function getSearchContext(): SearchContext | null {
  const stored = sessionStorage.getItem(SEARCH_SESSION_KEY)
  if (!stored) return null

  try {
    const context: SearchContext = JSON.parse(stored)
    
    // Check if session has expired
    const timeSinceLastActivity = Date.now() - context.lastActivity
    if (timeSinceLastActivity > SESSION_TIMEOUT) {
      clearSearchContext()
      return null
    }

    return context
  } catch (error) {
    console.error('Error parsing search context:', error)
    return null
  }
}

export function clearSearchContext(): void {
  sessionStorage.removeItem(SEARCH_SESSION_KEY)
}

export function isFromSearch(): boolean {
  const context = getSearchContext()
  return context !== null
}

export function getSearchContextData(): {
  isFromSearch: boolean
  sessionId: string
  query?: string
  filters: string[]
  rank?: number
  tutorRank?: number
} {
  const context = getSearchContext()
  
  if (!context) {
    return {
      isFromSearch: false,
      sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      filters: [],
    }
  }

  // Get most recent tutor rank if available
  const lastTutor = context.viewedTutors[context.viewedTutors.length - 1]

  return {
    isFromSearch: true,
    sessionId: context.sessionId,
    query: context.originalQuery,
    filters: context.originalFilters,
    rank: lastTutor?.rank,
    tutorRank: lastTutor?.rank,
  }
}

// Single unified logging function
async function logEvent(event: InteractionLogEvent): Promise<void> {
  // Only log if user is logged in and source is true (isFromSearch)
  if (!event.userId || event.userId === 'guest' || !event.source) {
    return
  }

  try {
    const response = await axios.post('/logs/interaction', event, {
      headers: {
        'x-public-route': 'true',
      },
    })
    if (response.data.code !== 1000) {
      console.error('Failed to log event:', response.data)
    }
  } catch (error) {
    console.error('Error logging event:', error)
  }
}

// Helper function to create and log events
async function logInteractionEvent(
  eventType: 'view' | 'click' | 'conversion' | 'rating' | 'wishlist' | 'join',
  tutorId: string | number,
  userId: string,
  searchData: ReturnType<typeof getSearchContextData>,
  value?: number
): Promise<void> {
  await logEvent({
    sessionId: searchData.sessionId,
    version: '1.0',
    userId,
    tutorId: typeof tutorId === 'string' ? parseInt(tutorId) : tutorId,
    eventType,
    timestamp: new Date().toISOString(),
    rank: searchData.rank,
    query: searchData.query || '',
    filters: searchData.filters,
    value,
    source: searchData.isFromSearch,
  })
}

export async function logViewEvent(
  tutorId: string | number,
  userId: string,
  searchData: ReturnType<typeof getSearchContextData>
): Promise<void> {
  await logInteractionEvent('view', tutorId, userId, searchData)
}

export async function logClickEvent(
  tutorId: string | number,
  userId: string,
  searchData: ReturnType<typeof getSearchContextData>
): Promise<void> {
  await logInteractionEvent('click', tutorId, userId, searchData)
}

export async function logWishlistEvent(
  tutorId: string | number,
  userId: string,
  searchData: ReturnType<typeof getSearchContextData>
): Promise<void> {
  await logInteractionEvent('wishlist', tutorId, userId, searchData)
}

export async function logJoinEvent(
  tutorId: string | number,
  userId: string,
  searchData: ReturnType<typeof getSearchContextData>
): Promise<void> {
  await logInteractionEvent('join', tutorId, userId, searchData)
}

export async function logRatingEvent(
  tutorId: string | number,
  userId: string,
  rating: number,
  searchData: ReturnType<typeof getSearchContextData>
): Promise<void> {
  await logInteractionEvent('rating', tutorId, userId, searchData, rating)
}
