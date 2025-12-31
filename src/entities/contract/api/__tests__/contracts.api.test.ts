/**
 * api/__tests__/contracts.api.test.ts
 *
 * Tests for contract API functions
 */

import type { Contract } from '../../model/contract.types'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createContract, getContract, saveContract } from '../contracts.api'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch as any

describe('contracts.api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFetch.mockClear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const mockContract: Contract = {
    id: '1',
    parties: {
      buyer: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '555-0100',
        address: {
          street: '123 Main St',
          city: 'Springfield',
          state: 'IL',
          zipCode: '62701',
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
          description: 'Funeral Service',
          quantity: 1,
          unitPrice: 5000,
          total: 5000,
        },
      ],
    },
    payments: {
      schedule: [
        {
          id: '1',
          dueDate: '2024-12-31',
          amount: 5000,
          status: 'pending',
        },
      ],
    },
    meta: {
      status: 'draft',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    },
  }

  describe('getContract', () => {
    it('should fetch and normalize a contract', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockContract,
      })

      const result = await getContract('1')

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:3001/contracts/1'),
        expect.objectContaining({
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      )
      expect(result.id).toBe('1')
      expect(result.parties.buyer.name).toBe('John Doe')
    })

    it('should throw error on 404', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      await expect(getContract('999')).rejects.toThrow('Contract 999 not found')
    })

    it('should throw error on other failures', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })

      await expect(getContract('1')).rejects.toThrow('Server error')
    })
  })

  describe('createContract', () => {
    it('should create a new contract via POST', async () => {
      const newContractData: Partial<Contract> = {
        parties: {
          buyer: {
            name: 'Jane Doe',
            email: 'jane@example.com',
            phone: '555-0200',
            address: {
              street: '456 Oak St',
              city: 'Chicago',
              state: 'IL',
              zipCode: '60601',
            },
          },
          decedent: mockContract.parties.decedent,
          nextOfKin: mockContract.parties.nextOfKin,
        },
        services: mockContract.services,
        payments: mockContract.payments,
      }

      const createdContract = { ...mockContract, id: '2', ...newContractData }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => createdContract,
      })

      const result = await createContract(newContractData)

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:3001/contracts'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: expect.stringContaining('Jane Doe'),
        })
      )
      expect(result.id).toBe('2')
      expect(result.parties.buyer.name).toBe('Jane Doe')
    })

    it('should set draft status and timestamps', async () => {
      const createdContract = { ...mockContract, id: '2' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => createdContract,
      })

      await createContract({})

      const callArgs = mockFetch.mock.calls[0]
      const body = JSON.parse(callArgs[1].body)

      expect(body.meta.status).toBe('draft')
      expect(body.meta.createdAt).toBeTruthy()
      expect(body.meta.updatedAt).toBeTruthy()
    })

    it('should throw error on failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })

      await expect(createContract({})).rejects.toThrow('Server error')
    })
  })

  describe('saveContract', () => {
    it('should create new contract when id is "new"', async () => {
      const newContractData: Partial<Contract> = {
        parties: mockContract.parties,
      }

      const createdContract = { ...mockContract, id: '2' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => createdContract,
      })

      const result = await saveContract('new', newContractData)

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:3001/contracts'),
        expect.objectContaining({
          method: 'POST',
        })
      )
      expect(result.id).toBe('2')
    })

    it('should update existing contract when id exists', async () => {
      const updatedContract = { ...mockContract, parties: { ...mockContract.parties } }
      updatedContract.parties.buyer.name = 'Updated Name'

      // Mock getContract call
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockContract,
      })

      // Mock PUT call
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => updatedContract,
      })

      const result = await saveContract('1', {
        parties: { buyer: { name: 'Updated Name' } },
      })

      expect(mockFetch).toHaveBeenCalledTimes(2)
      expect(mockFetch).toHaveBeenLastCalledWith(
        expect.stringContaining('http://localhost:3001/contracts/1'),
        expect.objectContaining({
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: expect.any(String),
        })
      )
      expect(result.parties.buyer.name).toBe('Updated Name')
    })

    it('should update meta.updatedAt on save', async () => {
      const updatedContract = { ...mockContract }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockContract,
      })
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => updatedContract,
      })

      await saveContract('1', { parties: mockContract.parties })

      const callArgs = mockFetch.mock.calls[1]
      const body = JSON.parse(callArgs[1].body)

      expect(body.meta.updatedAt).toBeTruthy()
      expect(body.meta.updatedAt).not.toBe(mockContract.meta.updatedAt)
    })
  })
})
