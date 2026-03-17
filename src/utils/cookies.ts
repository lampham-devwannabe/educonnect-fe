export const setCookie = (
  name: string,
  value: string,
  daysOrSession: number | 'session' = 7
): void => {
  let cookieString = `${name}=${value};path=/;SameSite=Lax`

  if (daysOrSession === 'session') {
    // Session cookie - no expires, lasts until browser closes
    cookieString += ';'
  } else {
    // Persistent cookie
    const expires = new Date()
    expires.setTime(
      expires.getTime() + (daysOrSession as number) * 24 * 60 * 60 * 1000
    )
    cookieString += `;expires=${expires.toUTCString()}`
  }

  document.cookie = cookieString
}

export const getCookie = (name: string): string | null => {
  const nameEQ = name + '='
  const ca = document.cookie.split(';')
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) === ' ') c = c.substring(1, c.length)
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
  }
  return null
}

export const deleteCookie = (name: string): void => {
  // Set expiration to past date to delete
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`
}

export const TOKEN_COOKIE_NAME = 'access-token'
export const CURRENT_TOKEN_COOKIE_NAME = 'current-token'
export const REMEMBER_ME_COOKIE_NAME = 'remember-me'
