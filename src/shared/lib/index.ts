/**
 * shared/lib/index.ts
 *
 * Public API for shared utilities
 */

// Formatters
export { formatCurrency, formatDate, getStatusColor } from './formatters'

// Composables
export { type BaseInputEmits, useBaseInput } from './useBaseInput'
export { useFormField } from './useFormField'
export { type FormSectionEmits, useFormSectionProvider } from './useFormSectionProvider'
export { useTypedRouteParams } from './useTypedRouteParams'
