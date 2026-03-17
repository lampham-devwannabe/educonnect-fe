//  utils/password.ts
export interface PasswordStrength {
  score: number
  feedback: string[]
  color: string
}

export function checkPasswordStrength(
  password: string,
  t: (key: string) => string
): PasswordStrength {
  let score = 0
  const feedback: string[] = []

  if (password.length >= 8) {
    score += 1
  } else {
    feedback.push(t('resetPasswordPage.atLeast8Characters'))
  }

  if (/[A-Z]/.test(password)) {
    score += 1
  } else {
    feedback.push(t('resetPasswordPage.oneUppercaseLetter'))
  }

  if (/\d/.test(password)) {
    score += 1
  } else {
    feedback.push(t('resetPasswordPage.oneNumber'))
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1
  } else {
    feedback.push(t('resetPasswordPage.oneSpecialCharacter'))
  }

  let color = 'bg-red-500'
  if (score >= 3) color = 'bg-yellow-500'
  if (score >= 4) color = 'bg-green-500'

  return { score, feedback, color }
}
