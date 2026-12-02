import { describe, expect, it } from 'vitest'
import {
  PASSWORD_GATE_ENABLED,
  PASSWORD_MIN_LENGTH,
  createPasswordRecord,
  hasPassword,
  hashPassword,
  requiresPassword,
  verifyPassword
} from '../helpers/passwords.js'
import { normalizeUser, validateUser } from '../helpers/users.js'

describe('passwords', () => {
  it('stores a PBKDF2 hash with a random salt instead of the clear password', async () => {
    const record = await createPasswordRecord('correct horse')

    expect(record.passwordAlgorithm).toBe('PBKDF2-SHA256')
    expect(record.passwordHash).toMatch(/^[0-9a-f]{64}$/)
    expect(record.passwordSalt).toMatch(/^[0-9a-f]{32}$/)
    expect(record.passwordIterations).toBeGreaterThan(100000)
    expect(JSON.stringify(record)).not.toContain('correct horse')
  })

  it('uses a different salt for the same password', async () => {
    const [first, second] = await Promise.all([
      createPasswordRecord('same password'),
      createPasswordRecord('same password')
    ])

    expect(first.passwordSalt).not.toBe(second.passwordSalt)
    expect(first.passwordHash).not.toBe(second.passwordHash)
  })

  it('verifies the right password and rejects a wrong one', async () => {
    const user = await createPasswordRecord('s3cret!')

    await expect(verifyPassword('s3cret!', user)).resolves.toBe(true)
    await expect(verifyPassword('s3cret', user)).resolves.toBe(false)
    await expect(verifyPassword('', user)).resolves.toBe(false)
  })

  it('lets users without a password through', async () => {
    expect(hasPassword({})).toBe(false)
    await expect(verifyPassword('anything', {})).resolves.toBe(true)
  })

  it('does not gate the profile in a dev build', () => {
    // Vitest runs in dev mode, so the gate is off and imported profiles open.
    expect(PASSWORD_GATE_ENABLED).toBe(false)
    expect(requiresPassword({ passwordHash: 'a'.repeat(64), passwordSalt: 'b'.repeat(32) })).toBe(false)
  })

  it('hashes with an explicit salt and iteration count', async () => {
    const { hash, salt } = await hashPassword('abc', {
      salt: '0123456789abcdef0123456789abcdef',
      iterations: 1000
    })

    expect(salt).toBe('0123456789abcdef0123456789abcdef')
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
    expect(PASSWORD_MIN_LENGTH).toBeGreaterThanOrEqual(4)
  })
})

describe('normalizeUser', () => {
  it('drops the clear password but keeps the hash fields', () => {
    const user = normalizeUser({
      name: '  Ada ',
      email: ' ada@example.com ',
      password: 'clear-text',
      passwordHash: 'a'.repeat(64),
      passwordSalt: 'b'.repeat(32),
      passwordIterations: 210000,
      passwordAlgorithm: 'PBKDF2-SHA256'
    })

    expect(user.name).toBe('Ada')
    expect(user.email).toBe('ada@example.com')
    expect(user).not.toHaveProperty('password')
    expect(user.passwordHash).toBe('a'.repeat(64))
    expect(user.passwordSalt).toBe('b'.repeat(32))
  })

  it('still validates name and email only', () => {
    expect(validateUser({ name: 'Ada', email: 'ada@example.com' })).toEqual({})
    expect(Object.keys(validateUser({ name: '', email: 'nope' }))).toEqual(['name', 'email'])
  })
})
