/**
 * api/contracts.api.ts
 *
 * API functions for contracts
 */

import type { Contract } from '../model/contract.types'
import { normalizeContract } from '../model/contract.normalize'

// JSON Server base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

/**
 * Fetch all contracts
 */
export async function getContracts(): Promise<Contract[]> {
  const response = await fetch(`${API_BASE_URL}/contracts`)

  if (!response.ok) {
    throw new Error(`Failed to fetch contracts: ${response.statusText}`)
  }

  const contracts = await response.json()

  // Return normalized contracts
  return contracts.map((contract: Partial<Contract> & { id: string }) =>
    normalizeContract(contract)
  )
}

/**
 * Fetch a contract by ID
 */
export async function getContract(id: string): Promise<Contract> {
  const response = await fetch(`${API_BASE_URL}/contracts/${id}`)

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Contract ${id} not found`)
    }
    throw new Error(`Failed to fetch contract: ${response.statusText}`)
  }

  const contract = await response.json()

  // Return normalized contract
  return normalizeContract(contract)
}

/**
 * Create a new contract
 */
export async function createContract(contract: Partial<Contract>): Promise<Contract> {
  const now = new Date().toISOString()
  // Don't include id in the payload - let json-server generate it
  // Remove id if it exists (e.g., "new" or temp IDs)
  const { id, ...contractWithoutId } = contract

  const newContract = {
    ...contractWithoutId,
    meta: {
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      ...contract.meta,
    },
  }

  const response = await fetch(`${API_BASE_URL}/contracts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(newContract),
  })

  if (!response.ok) {
    throw new Error(`Failed to create contract: ${response.statusText}`)
  }

  const createdContract = await response.json()
  const normalized = normalizeContract(createdContract)

  return normalized
}

/**
 * Save a contract (create if new, update if exists)
 */
export async function saveContract(id: string, contract: Partial<Contract>): Promise<Contract> {
  // Check if this is a new contract
  if (id === 'new' || !id) {
    // Remove id from contract if it exists (e.g., "new")
    const { id: contractId, ...contractWithoutId } = contract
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

  const response = await fetch(`${API_BASE_URL}/contracts/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updated),
  })

  if (!response.ok) {
    throw new Error(`Failed to save contract: ${response.statusText}`)
  }

  const savedContract = await response.json()
  const normalized = normalizeContract(savedContract)

  return normalized
}
