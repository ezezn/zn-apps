/**
 * Local passwords are never stored in clear text: only a PBKDF2-SHA256 hash
 * with a per-user random salt is persisted. The encrypted material lives in
 * the same IndexedDB record as the user, so checking a password is a local,
 * offline operation.
 */
const ALGORITHM = 'PBKDF2-SHA256'
const ITERATIONS = 210000
const KEY_BITS = 256
const SALT_BYTES = 16

/**
 * A dev server never asks for the profile password: backups imported from the
 * installed app keep their production hashes, and the developer only needs the
 * data. Any `vite build` (installed PWA, GitHub Pages) keeps the gate.
 */
export const PASSWORD_GATE_ENABLED = !import.meta.env?.DEV

function webCrypto() {
  const crypto = globalThis.crypto
  if (!crypto?.subtle || !crypto?.getRandomValues) {
    throw new Error('crypto-unavailable')
  }
  return crypto
}

function toHex(bytes) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex) {
  const text = String(hex ?? '')
  const bytes = new Uint8Array(Math.floor(text.length / 2))
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = parseInt(text.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

/** Compares two hex digests without short-circuiting on the first difference. */
function sameHash(left, right) {
  const a = String(left ?? '')
  const b = String(right ?? '')
  if (a.length !== b.length) return false
  let result = 0
  for (let index = 0; index < a.length; index += 1) {
    result |= a.charCodeAt(index) ^ b.charCodeAt(index)
  }
  return result === 0
}

export async function hashPassword(
  password,
  { salt = null, iterations = ITERATIONS } = {}
) {
  const crypto = webCrypto()
  const saltBytes = salt ? fromHex(salt) : crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(password ?? '')),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: Number(iterations) || ITERATIONS, hash: 'SHA-256' },
    material,
    KEY_BITS
  )
  return { hash: toHex(bits), salt: toHex(saltBytes), iterations: Number(iterations) || ITERATIONS }
}

/** Password fields persisted on a user; never include the clear password. */
export async function createPasswordRecord(password) {
  const { hash, salt, iterations } = await hashPassword(password)
  return {
    passwordHash: hash,
    passwordSalt: salt,
    passwordIterations: iterations,
    passwordAlgorithm: ALGORITHM
  }
}

export function hasPassword(user) {
  return Boolean(user?.passwordHash && user?.passwordSalt)
}

/** True when this build asks for the password of a protected user. */
export function requiresPassword(user) {
  return PASSWORD_GATE_ENABLED && hasPassword(user)
}

/** Verifies a clear password against the stored hash. A user without one passes. */
export async function verifyPassword(password, user) {
  if (!hasPassword(user)) return true
  try {
    const { hash } = await hashPassword(password, {
      salt: user.passwordSalt,
      iterations: user.passwordIterations
    })
    return sameHash(hash, user.passwordHash)
  } catch {
    return false
  }
}

export const PASSWORD_ALGORITHM = ALGORITHM
export const PASSWORD_MIN_LENGTH = 4
