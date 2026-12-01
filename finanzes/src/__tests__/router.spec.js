import { describe, expect, it } from 'vitest'
import { routes } from '../router/index.js'

describe('routes', () => {
  it('exposes the five sections with unique names', () => {
    const names = routes.map((route) => route.name).filter(Boolean)
    expect(names).toEqual(['home', 'transactions', 'accounts', 'scheduled', 'settings'])
    expect(new Set(names).size).toBe(names.length)
  })

  it('starts at Home and redirects unknown paths there', () => {
    expect(routes[0]).toMatchObject({ path: '/', name: 'home' })
    const catchAll = routes[routes.length - 1]
    expect(catchAll.path).toBe('/:pathMatch(.*)*')
    expect(catchAll.redirect).toBe('/')
  })
})
