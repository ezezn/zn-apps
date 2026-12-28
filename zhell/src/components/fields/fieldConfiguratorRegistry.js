import SingleLineTextConfigurator from './configurators/SingleLineTextConfigurator.vue'
import MultiLineTextConfigurator from './configurators/MultiLineTextConfigurator.vue'
import OptionConfigurator from './configurators/OptionConfigurator.vue'
import DateConfigurator from './configurators/DateConfigurator.vue'
import CurrencyConfigurator from './configurators/CurrencyConfigurator.vue'
import NumberConfigurator from './configurators/NumberConfigurator.vue'
import TextValidationConfigurator from './configurators/TextValidationConfigurator.vue'
import ColorConfigurator from './configurators/ColorConfigurator.vue'
import DocumentPickerConfigurator from './configurators/DocumentPickerConfigurator.vue'

/**
 * Registro de configuradores por tipo de atributo. Para añadir o sustituir la
 * configuración de un tipo basta con registrar aquí otro componente Vue que
 * reciba `type`, `modelValue` (config), `lists`, `documentTypes` y emita
 * `update:modelValue`.
 */
export const FIELD_CONFIGURATORS = Object.freeze({
  'single-line-text': SingleLineTextConfigurator,
  'multi-line-text': MultiLineTextConfigurator,
  'single-option': OptionConfigurator,
  'multi-option': OptionConfigurator,
  date: DateConfigurator,
  currency: CurrencyConfigurator,
  number: NumberConfigurator,
  email: TextValidationConfigurator,
  url: TextValidationConfigurator,
  phone: TextValidationConfigurator,
  color: ColorConfigurator,
  'document-picker': DocumentPickerConfigurator
})

export function getFieldConfigurator(type) {
  return FIELD_CONFIGURATORS[type] ?? null
}
