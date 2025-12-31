/**
 * shared/lib/useBaseInput.ts
 *
 * Composable for base input components to reduce duplication
 */

export interface BaseInputEmits<T = string | number> {
  (e: 'update:modelValue', value: T): void
  (e: 'blur' | 'focus'): void
}

/**
 * Composable that provides common event handlers for base input components
 * @param emit - The emit function from defineEmits
 * @returns Object with handleBlur, handleFocus, and handleUpdate functions
 */
export function useBaseInput<T = string | number>(
  emit: BaseInputEmits<T>
): {
  handleBlur: () => void
  handleFocus: () => void
  handleUpdate: (value: T) => void
} {
  const handleBlur = () => {
    emit('blur')
  }

  const handleFocus = () => {
    emit('focus')
  }

  const handleUpdate = (value: T) => {
    emit('update:modelValue', value)
  }

  return {
    handleBlur,
    handleFocus,
    handleUpdate,
  }
}
