/**
 * domain/contract.draft.ts
 *
 * Draft utilities for creating and managing editable copies
 */

import type { Contract, ContractDraft } from './contract.types'
import rfdc from 'rfdc'
import { toRaw } from 'vue'
import { normalizeContract } from './contract.normalize'

const clone = rfdc()

/**
 * Create a new empty contract draft
 */
export function createNewContractDraft(): ContractDraft {
  const now = new Date().toISOString()
  const newContract: Contract = {
    id: 'new',
    parties: {
      buyer: {
        name: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
        },
      },
      decedent: {
        name: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
        },
      },
      nextOfKin: {
        name: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
        },
      },
    },
    services: {
      lineItems: [
        {
          id: '1',
          description: '',
          quantity: 1,
          unitPrice: 0,
          total: 0,
        },
      ],
    },
    payments: {
      schedule: [
        {
          id: '1',
          dueDate: new Date().toISOString().split('T')[0] || new Date().toISOString(),
          amount: 0,
          status: 'pending',
        },
      ],
    },
    meta: {
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    },
  }

  return normalizeContract(newContract) as ContractDraft
}

/**
 * Create a draft from server contract
 * Deep clones and normalizes the contract
 */
export function createDraftFromServer(serverContract: Contract): ContractDraft {
  // Server contract should be plain JSON, but normalize first
  const normalized = normalizeContract(serverContract)
  // Deep clone to create editable copy
  return clone(normalized) as ContractDraft
}

/**
 * Reset draft to match server contract
 */
export function resetDraft(serverContract: Contract): ContractDraft {
  return createDraftFromServer(serverContract)
}

/**
 * Apply a patch to a draft using a dot-notation path
 * Example: applyPatch(draft, 'parties.buyer.name', 'John Doe')
 */
export function applyPatch<T = unknown>(
  draft: ContractDraft,
  path: string,
  value: T
): ContractDraft {
  const parts = path.split('.')
  const result = clone(toRaw(draft)) as ContractDraft

  if (parts.length === 0) {
    return result
  }

  let current: any = result
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]
    if (!key) {
      continue
    }
    if (!(key in current) || typeof current[key] !== 'object' || current[key] === null) {
      current[key] = {}
    }
    current = current[key]
  }

  // eslint-disable-next-line unicorn/prefer-at
  const lastKey = parts[parts.length - 1]
  if (lastKey) {
    current[lastKey] = value
  }

  return result
}

/**
 * Get a value from draft using dot-notation path
 */
export function getValueByPath(draft: ContractDraft, path: string): unknown {
  const parts = path.split('.')
  let current: any = draft

  for (const part of parts) {
    if (current == null || typeof current !== 'object') {
      return undefined
    }
    current = current[part]
  }

  return current
}
