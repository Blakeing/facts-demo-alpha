/**
 * features/contract-edit/lib/contractEditorContext.ts
 *
 * Context for contract editor to eliminate prop drilling
 */

import type { ComputedRef, InjectionKey } from 'vue'
import type { ContractDraft, ContractSection } from '@/entities/contract/model/contract.types'

export interface ContractEditorContext {
  // State
  draft: ComputedRef<ContractDraft | null>
  activeTab: ComputedRef<ContractSection>
  dirty: ComputedRef<boolean>
  validity: ComputedRef<Record<ContractSection, boolean>>
  errorsByPath: ComputedRef<Record<string, string>>
  isSaving: ComputedRef<boolean>
  isLoading: ComputedRef<boolean>
  isNewContract: ComputedRef<boolean>
  lastError: ComputedRef<string | undefined>

  // Actions
  setTab: (tab: ContractSection) => void
  setField: (path: string, value: unknown) => void
  touchField: (path: string) => void
  validateSection: (section: ContractSection) => void
  save: () => Promise<ContractDraft | undefined>
  reset: () => void
  errorsFor: (path: string) => string[]
}

export const CONTRACT_EDITOR_KEY: InjectionKey<ContractEditorContext> = Symbol('contractEditorContext')
