/**
 * composables/useFormField.ts
 *
 * Composable to simplify form field handling with validation
 */

import type { Ref } from 'vue'
import { computed } from 'vue'

export function useFormField(
  fieldPath: string,
  errorsByPath: Ref<Record<string, string>>,
  onUpdate: (path: string, value: unknown) => void,
  onTouch: (path: string) => void,
  onValidate: () => void
) {
  const errorMessages = computed(() => {
    const error = errorsByPath.value[fieldPath]
    return error ? [error] : []
  })

  const handleBlur = () => {
    onTouch(fieldPath)
    onValidate()
  }

  const handleFocus = () => {
    onTouch(fieldPath)
  }

  const handleUpdate = (value: unknown) => {
    onUpdate(fieldPath, value)
  }

  return {
    errorMessages,
    handleBlur,
    handleFocus,
    handleUpdate,
  }
}
