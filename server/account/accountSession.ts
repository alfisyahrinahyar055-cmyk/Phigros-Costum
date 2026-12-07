export interface AccountSession {
  sessionId: string
  userId: string
  username: string
  role: 'user' | 'moderator' | 'owner'
  createdAt: number
  expiresAt: number
}

export function createAccountSession(
  userId: string,
  username: string,
  role: AccountSession['role'],
  sessionId: string,
  expiresAt: number,
): AccountSession {
  if (
    !userId.trim() ||
    !username.trim() ||
    !sessionId.trim() ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now()
  ) {
    throw new Error('Invalid session data')
  }

  return {
    sessionId,
    userId,
    username,
    role,
    createdAt: Date.now(),
    expiresAt,
  }
}

export function isSessionValid(
  session: AccountSession,
  now = Date.now(),
): boolean {
  return (
    Boolean(session.sessionId) &&
    Boolean(session.userId) &&
    Number.isFinite(session.expiresAt) &&
    session.expiresAt > now
  )
}

export function expireAccountSession(
  session: AccountSession,
): AccountSession {
  return {
    ...session,
    expiresAt: 0,
  }
}
