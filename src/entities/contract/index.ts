/**
 * entities/contract/index.ts
 *
 * Public API for contract entity
 * This is the only file that should be imported from outside the entity
 */

// API
export { createContract, getContract, getContracts, saveContract } from './api/contracts.api'

export { contractsKeys } from './api/contracts.keys'
// Draft utilities (if needed externally)
export {
  applyPatch,
  createDraftFromServer,
  createNewContractDraft,
  getValueByPath,
  resetDraft,
} from './model/contract.draft'

// Normalization
export { normalizeContract } from './model/contract.normalize'

// Schemas
export {
  ContractSchema,
  PartiesSchema,
  PartySchema,
  PaymentScheduleItemSchema,
  PaymentsSchema,
  ServiceLineItemSchema,
  ServicesSchema,
  zodErrorsToPathMap,
} from './model/contract.schema'

// Types
export type {
  Contract,
  ContractDraft,
  ContractSection,
  ContractStatus,
  Party,
  PaymentScheduleItem,
  ServiceLineItem,
} from './model/contract.types'
