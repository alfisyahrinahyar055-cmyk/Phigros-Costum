export interface AccountCredentials {
  username: string
  password: string
}

export interface AccountLoginResult {
  success: boolean
  userId: string | null
  error: string | null
}

export function validateAccountCredentials(
  credentials: AccountCredentials,
): AccountLoginResult {
  const username = credentials.username.trim()
  const password = credentials.password

  if (!username || !password) {
    return {
      success: false,
      userId: null,
      error: 'Username and password are required.',
    }
  }

  if (username.length < 3 || username.length > 24) {
    return {
      success: false,
      userId: null,
      error: 'Username must be 3–24 characters.',
    }
  }

  if (password.length < 8) {
    return {
      success: false,
      userId: null,
      error: 'Password must contain at least 8 characters.',
    }
  }

  return {
    success: true,
    userId: null,
    error: null,
  }
      }
