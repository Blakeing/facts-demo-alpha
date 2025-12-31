/**
 * features/contract-edit/lib/useContractEditorProvider.ts
 *
 * Composable to provide contract editor context
 */

import type { ContractEditorContext } from './contractEditorContext'
import { provide } from 'vue'
import { CONTRACT_EDITOR_KEY } from './contractEditorContext'

/**
 * Provides contract editor context to child components
 * @param context - The contract editor context from useContractEditor
 */
export function useContractEditorProvider(context: ContractEditorContext): void {
  provide(CONTRACT_EDITOR_KEY, context)
}
