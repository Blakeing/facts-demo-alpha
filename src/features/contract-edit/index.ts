/**
 * features/contract-edit/index.ts
 *
 * Public API for contract-edit feature
 * This is the only file that should be imported from outside the feature
 */

// Context types
export type { ContractEditorContext } from './lib/contractEditorContext'
export { CONTRACT_EDITOR_KEY } from './lib/contractEditorContext'
// Composables
export { useContractEditor } from './lib/useContractEditor'
export { useContractEditorContext } from './lib/useContractEditorContext'
export { useContractEditorFormSection } from './lib/useContractEditorFormSection'

export { useContractEditorProvider } from './lib/useContractEditorProvider'
export { useSectionValidation } from './lib/useSectionValidation'

// State machine (exported for testing or advanced use cases)
export { contractEditorMachine } from './model/contractEditor.machine'
export type { ContractEditorEvent } from './model/contractEditor.machine'
