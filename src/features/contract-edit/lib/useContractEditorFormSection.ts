/**
 * features/contract-edit/lib/useContractEditorFormSection.ts
 *
 * Composable that combines contract editor context injection with form section provider setup
 * Reduces boilerplate in tab components
 */

import type { ContractSection } from '@/entities/contract/model/contract.types'
import { computed } from 'vue'
import { useFormSectionProvider } from '@/shared/lib/useFormSectionProvider'
import { useContractEditorContext } from './useContractEditorContext'

/**
 * Sets up contract editor form section with all necessary context
 * @param section - The contract section name (needed for section-specific validation)
 * @returns Object with draft (non-null) and editor context
 */
export function useContractEditorFormSection(section: ContractSection) {
  // Inject contract editor context
  const editor = useContractEditorContext()

  // Draft is guaranteed to exist when this component renders (checked in parent)
  const draft = computed(() => {
    if (!editor.draft.value) {
      throw new Error('Draft is required but was null')
    }
    return editor.draft.value
  })

  // Provide form context for FormField components
  // Section-specific validation is important: when a field in PartiesTab validates,
  // it should validate 'parties', not the activeTab (which might be different)
  useFormSectionProvider(
    computed(() => editor.errorsByPath.value),
    {
      'set-field': (path: string, value: unknown) => editor.setField(path, value),
      'touch-field': (path: string) => editor.touchField(path),
      validate: () => editor.validateSection(section),
    }
  )

  return {
    draft,
    editor,
  }
}
