/**
 * features/contract-edit/index.ts
 *
 * Public API for contract-edit feature
 * This is the only file that should be imported from outside the feature
 */

// Composables
export { useContractEditor } from './lib/useContractEditor'
export { useSectionValidation } from './lib/useSectionValidation'

// State machine (exported for testing or advanced use cases)
export { contractEditorMachine } from './model/contractEditor.machine'
export type { ContractEditorContext, ContractEditorEvent } from './model/contractEditor.machine'
