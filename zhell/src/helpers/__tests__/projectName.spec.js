import { describe, it, expect } from 'vitest'
import {
  PROJECT_NAME_MAX_LENGTH,
  generateProjectName,
  isReservedProjectName,
  isValidProjectName,
  sanitizeProjectName,
  uniqueProjectName,
  validateProjectName
} from '../projectName.js'

describe('projectName', () => {
  it('normaliza acentos, mayúsculas y caracteres inválidos a kebab-case', () => {
    expect(sanitizeProjectName('  Mi Colección de Tareas!! ')).toBe('mi-coleccion-de-tareas')
    expect(sanitizeProjectName('a---b')).toBe('a-b')
  })

  it('prefija con c- si no empieza por letra y respeta el largo máximo', () => {
    expect(sanitizeProjectName('2026 ventas')).toBe('c-2026-ventas')
    expect(sanitizeProjectName('x'.repeat(80)).length).toBe(PROJECT_NAME_MAX_LENGTH)
    expect(sanitizeProjectName('')).toBe('')
  })

  it('valida formato, requerido, reservado y colisiones', () => {
    expect(isValidProjectName('inventario-2026')).toBe(true)
    expect(isValidProjectName('-inicio')).toBe(false)
    expect(isValidProjectName('con_guion_bajo')).toBe(false)
    expect(isReservedProjectName('catalog')).toBe(true)

    expect(validateProjectName('')).toEqual({ valid: false, code: 'required' })
    expect(validateProjectName('Mayuscula')).toEqual({ valid: false, code: 'format' })
    expect(validateProjectName('system')).toEqual({ valid: false, code: 'reserved' })
    expect(validateProjectName('catalogo', { existing: ['catalogo'] })).toEqual({ valid: false, code: 'taken' })
    expect(validateProjectName('catalogo', { existing: ['catalogo'], current: 'catalogo' })).toEqual({
      valid: true,
      code: null
    })
  })

  it('genera identificadores únicos evitando colisiones y nombres reservados', () => {
    expect(generateProjectName('Tareas')).toBe('tareas')
    expect(generateProjectName('Tareas', ['tareas', 'tareas-2'])).toBe('tareas-3')
    expect(generateProjectName('Catalog', ['catalog'])).toBe('catalog-2')
    expect(uniqueProjectName('Zhell')).toBe('zhell-2')
  })
})
