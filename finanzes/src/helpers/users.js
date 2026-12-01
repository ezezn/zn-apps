const PASSWORD_FIELDS = ['passwordHash', 'passwordSalt', 'passwordIterations', 'passwordAlgorithm']

/** Persisted user shape: never includes the clear password. */
export function normalizeUser(input = {}) {
  const user = {
    name: String(input.name ?? '').trim(),
    email: String(input.email ?? '').trim(),
    avatar: String(input.avatar ?? '').trim() || 'person',
    createdAt: input.createdAt || new Date().toISOString()
  }

  for (const field of PASSWORD_FIELDS) {
    if (input[field]) user[field] = input[field]
  }

  return user
}

export function createUserDraft() {
  return { name: '', email: '', avatar: 'person' }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Returns an object of invalid fields; an empty object means valid. */
export function validateUser(user = {}) {
  const errors = {}
  if (!String(user.name ?? '').trim()) errors.name = true
  if (!EMAIL_RE.test(String(user.email ?? '').trim())) errors.email = true
  return errors
}

export function userLabel(user) {
  return user?.name || user?.email || ''
}
