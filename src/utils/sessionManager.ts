import { v4 as uuidv4 } from 'uuid'

const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes in milliseconds
const SESSION_KEY = 'tutor_session_id'
const SESSION_TIMESTAMP_KEY = 'tutor_session_timestamp'

export function getOrCreateSessionId(): string {
  const currentTime = Date.now()
  const sessionTimestamp = localStorage.getItem(SESSION_TIMESTAMP_KEY)
  const existingSessionId = localStorage.getItem(SESSION_KEY)

  // Check if session has expired (30 minutes)
  if (
    !sessionTimestamp ||
    !existingSessionId ||
    currentTime - parseInt(sessionTimestamp, 10) > SESSION_TIMEOUT
  ) {
    // Create new session ID
    const newSessionId = `sess_${uuidv4().substring(0, 8)}`
    localStorage.setItem(SESSION_KEY, newSessionId)
    localStorage.setItem(SESSION_TIMESTAMP_KEY, currentTime.toString())
    return newSessionId
  }

  // Update timestamp to extend session
  localStorage.setItem(SESSION_TIMESTAMP_KEY, currentTime.toString())
  return existingSessionId
}
