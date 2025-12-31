import type { Contract } from '../contract.types'
import { describe, expect, it } from 'vitest'
import {
  applyPatch,
  createDraftFromServer,
  createNewContractDraft,
  getValueByPath,
} from '../contract.draft'

describe('contract.draft', () => {
  const sampleContract: Contract = {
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
        name: 'Jane Doe',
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
        name: 'Bob Doe',
        email: 'bob@example.com',
        phone: '555-0101',
        address: {
          street: '456 Oak Ave',
          city: 'Springfield',
          state: 'IL',
          zipCode: '62702',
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

  describe('createDraftFromServer', () => {
    it('should create a deep clone of the contract', () => {
      const draft = createDraftFromServer(sampleContract)

      expect(draft).not.toBe(sampleContract)
      expect(draft.id).toBe(sampleContract.id)
      expect(draft.parties.buyer.name).toBe(sampleContract.parties.buyer.name)

      // Verify it's a deep clone - modifying draft shouldn't affect original
      draft.parties.buyer.name = 'Modified'
      expect(sampleContract.parties.buyer.name).toBe('John Doe')
    })
  })

  describe('createNewContractDraft', () => {
    it('should create a new empty contract draft', () => {
      const draft = createNewContractDraft()

      expect(draft.id).toBe('new')
      expect(draft.parties.buyer.name).toBe('')
      expect(draft.parties.buyer.email).toBe('')
      expect(draft.parties.decedent.name).toBe('')
      expect(draft.parties.nextOfKin.name).toBe('')
    })

    it('should have default service line item', () => {
      const draft = createNewContractDraft()

      expect(draft.services.lineItems).toHaveLength(1)
      expect(draft.services.lineItems[0].id).toBe('1')
      expect(draft.services.lineItems[0].description).toBe('')
      expect(draft.services.lineItems[0].quantity).toBe(1)
      expect(draft.services.lineItems[0].unitPrice).toBe(0)
      expect(draft.services.lineItems[0].total).toBe(0)
    })

    it('should have default payment schedule item', () => {
      const draft = createNewContractDraft()

      expect(draft.payments.schedule).toHaveLength(1)
      expect(draft.payments.schedule[0].id).toBe('1')
      expect(draft.payments.schedule[0].amount).toBe(0)
      expect(draft.payments.schedule[0].status).toBe('pending')
      expect(draft.payments.schedule[0].dueDate).toBeTruthy()
    })

    it('should have draft status in meta', () => {
      const draft = createNewContractDraft()

      expect(draft.meta.status).toBe('draft')
      expect(draft.meta.createdAt).toBeTruthy()
      expect(draft.meta.updatedAt).toBeTruthy()
    })

    it('should have empty address fields for all parties', () => {
      const draft = createNewContractDraft()

      expect(draft.parties.buyer.address.street).toBe('')
      expect(draft.parties.buyer.address.city).toBe('')
      expect(draft.parties.buyer.address.state).toBe('')
      expect(draft.parties.buyer.address.zipCode).toBe('')

      expect(draft.parties.decedent.address.street).toBe('')
      expect(draft.parties.nextOfKin.address.street).toBe('')
    })
  })

  describe('applyPatch', () => {
    it('should update a simple field', () => {
      const draft = createDraftFromServer(sampleContract)
      const updated = applyPatch(draft, 'parties.buyer.name', 'Jane Smith')

      expect(updated.parties.buyer.name).toBe('Jane Smith')
      expect(updated.parties.buyer.email).toBe(sampleContract.parties.buyer.email)
    })

    it('should update nested fields', () => {
      const draft = createDraftFromServer(sampleContract)
      const updated = applyPatch(draft, 'parties.buyer.address.city', 'Chicago')

      expect(updated.parties.buyer.address.city).toBe('Chicago')
      expect(updated.parties.buyer.address.street).toBe(sampleContract.parties.buyer.address.street)
    })

    it('should update array items', () => {
      const draft = createDraftFromServer(sampleContract)
      const updated = applyPatch(draft, 'services.lineItems.0.description', 'Updated Service')

      expect(updated.services.lineItems[0].description).toBe('Updated Service')
      expect(updated.services.lineItems[0].quantity).toBe(
        sampleContract.services.lineItems[0].quantity
      )
    })

    it('should replace entire arrays', () => {
      const draft = createDraftFromServer(sampleContract)
      const newItems = [
        { id: '2', description: 'New Service', quantity: 2, unitPrice: 1000, total: 2000 },
      ]
      const updated = applyPatch(draft, 'services.lineItems', newItems)

      expect(updated.services.lineItems).toHaveLength(1)
      expect(updated.services.lineItems[0].description).toBe('New Service')
    })

    it('should not mutate the original draft', () => {
      const draft = createDraftFromServer(sampleContract)
      const updated = applyPatch(draft, 'parties.buyer.name', 'Modified')

      expect(draft.parties.buyer.name).toBe('John Doe')
      expect(updated.parties.buyer.name).toBe('Modified')
    })
  })

  describe('getValueByPath', () => {
    it('should get a simple field value', () => {
      const draft = createDraftFromServer(sampleContract)
      const value = getValueByPath(draft, 'parties.buyer.name')

      expect(value).toBe('John Doe')
    })

    it('should get a nested field value', () => {
      const draft = createDraftFromServer(sampleContract)
      const value = getValueByPath(draft, 'parties.buyer.address.city')

      expect(value).toBe('Springfield')
    })

    it('should get an array item value', () => {
      const draft = createDraftFromServer(sampleContract)
      const value = getValueByPath(draft, 'services.lineItems.0.description')

      expect(value).toBe('Funeral Service')
    })

    it('should return undefined for non-existent path', () => {
      const draft = createDraftFromServer(sampleContract)
      const value = getValueByPath(draft, 'nonexistent.path')

      expect(value).toBeUndefined()
    })
  })
})
