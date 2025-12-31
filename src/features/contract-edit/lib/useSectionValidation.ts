/**
 * composables/useSectionValidation.ts
 *
 * Helper composable for section-level validation
 */

import type { ContractSection } from '@/entities/contract/model/contract.types'
import { computed } from 'vue'

export function useSectionValidation(
  section: ContractSection,
  errorsByPath: { value: Record<string, string> },
  validity: { value: Record<ContractSection, boolean> }
) {
  const sectionErrors = computed(() => {
    const errors: Record<string, string> = {}
    for (const [path, message] of Object.entries(errorsByPath.value)) {
      if (path.startsWith(`${section}.`) || (section === 'review' && !path.includes('.'))) {
        errors[path] = message
      }
    }
    return errors
  })

  const isValid = computed(() => validity.value[section])
  const errorCount = computed(() => Object.keys(sectionErrors.value).length)

  const errorsFor = (path: string): string[] => {
    const error = sectionErrors.value[path]
    return error ? [error] : []
  }

  return {
    sectionErrors,
    isValid,
    errorCount,
    errorsFor,
  }
}
