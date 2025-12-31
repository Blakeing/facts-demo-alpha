/**
 * shared/lib/useFormSectionProvider.ts
 *
 * Composable to provide form field context for form sections
 */

import type { ComputedRef, Ref } from 'vue'
import { computed, provide } from 'vue'
import { FORM_FIELD_KEY, type FormFieldContext } from '@/shared/ui/formContext'

export interface FormSectionEmits {
  (e: 'set-field', path: string, value: unknown): void
  (e: 'touch-field', path: string): void
  (e: 'validate'): void
}

/**
 * Provides form field context for form section components
 * @param errorsByPath - Reactive errors by path (can be Ref or computed)
 * @param emit - Emit function from defineEmits or compatible object
 */
export function useFormSectionProvider(
  errorsByPath: Ref<Record<string, string>> | ComputedRef<Record<string, string>>,
  emit:
    | FormSectionEmits
    | {
        'set-field': (path: string, value: unknown) => void
        'touch-field': (path: string) => void
        validate: () => void
      }
): void {
  const errorsByPathComputed = computed(() => {
    return 'value' in errorsByPath ? errorsByPath.value : errorsByPath
  })

  // Handle both function-style emit and object-style emit
  const onSetField =
    typeof emit === 'function'
      ? (path: string, value: unknown) => emit('set-field', path, value)
      : emit['set-field']

  const onTouchField =
    typeof emit === 'function' ? (path: string) => emit('touch-field', path) : emit['touch-field']

  const onValidate = typeof emit === 'function' ? () => emit('validate') : emit.validate

  provide<FormFieldContext>(FORM_FIELD_KEY, {
    errorsByPath: errorsByPathComputed,
    onUpdate: onSetField,
    onTouch: onTouchField,
    onValidate,
  })
}
