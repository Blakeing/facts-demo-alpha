/**
 * api/contracts.api.ts
 *
 * API functions for contracts
 */

import type { Contract } from '../model/contract.types'
import { httpClient } from '@/shared/api/httpClient'
import { normalizeContract } from '../model/contract.normalize'

/**
 * Fetch all contracts
 */
export async function getContracts(): Promise<Contract[]> {
  const contracts = await httpClient.get<Array<Partial<Contract> & { id: string }>>('contracts')

  // Return normalized contracts
  return contracts.map(contract => normalizeContract(contract))
}

/**
 * Fetch a contract by ID
 */
export async function getContract(id: string): Promise<Contract> {
  try {
    const contract = await httpClient.get<Partial<Contract> & { id: string }>(`contracts/${id}`)
    return normalizeContract(contract)
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) {
      throw new Error(`Contract ${id} not found`)
    }
    throw error
  }
}

/**
 * Create a new contract
 */
export async function createContract(contract: Partial<Contract>): Promise<Contract> {
  const now = new Date().toISOString()
  // Don't include id in the payload - let json-server generate it
  // Remove id if it exists (e.g., "new" or temp IDs)
  const { id: _id, ...contractWithoutId } = contract

  const newContract = {
    ...contractWithoutId,
    meta: {
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      ...contract.meta,
    },
  }

  const createdContract = await httpClient.post<Partial<Contract> & { id: string }>(
    'contracts',
    newContract
  )
  return normalizeContract(createdContract)
}

/**
 * Save a contract (create if new, update if exists)
 */
export async function saveContract(id: string, contract: Partial<Contract>): Promise<Contract> {
  // Check if this is a new contract
  if (id === 'new' || !id) {
    // Remove id from contract if it exists (e.g., "new")
    const { id: _contractId, ...contractWithoutId } = contract
    return createContract(contractWithoutId)
  }

  // Get existing contract first to merge properly
  const existing = await getContract(id).catch(() => null)

  const updated: Contract = {
    ...existing,
    ...contract,
    id,
    meta: {
      ...existing?.meta,
      ...contract.meta,
      updatedAt: new Date().toISOString(),
    },
  } as Contract

  const savedContract = await httpClient.put<Partial<Contract> & { id: string }>(
    `contracts/${id}`,
    updated
  )
  return normalizeContract(savedContract)
}
