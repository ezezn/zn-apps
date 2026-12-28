import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../stores/editor.js'

/**
 * Devuelve el mensaje traducido del error de validación de una ruta de la spec
 * (`displayName`, `type:<id>:name`, `field:<typeId>:<key>:label`…) o `''` si
 * esa ruta no tiene error.
 */
export function useValidationErrors() {
  const { t } = useI18n()
  const store = useEditorStore()

  return function errorFor(path) {
    const code = store.validationErrors[path]
    return code ? t(`errors.${code}`) : ''
  }
}
