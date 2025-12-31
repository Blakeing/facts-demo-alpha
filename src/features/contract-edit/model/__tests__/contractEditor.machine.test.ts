/**
 * machines/__tests__/contractEditor.machine.test.ts
 *
 * Tests for the contract editor XState machine
 */

import type { Contract } from '@/entities/contract/model/contract.types'
import { describe, expect, it } from 'vitest'
import { createActor } from 'xstate'
import { createNewContractDraft } from '@/entities/contract/model/contract.draft'
import { contractEditorMachine } from '../contractEditor.machine'

describe('contractEditor.machine', () => {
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

  describe('CREATE_NEW event', () => {
    it('should transition from loading to ready when CREATE_NEW is sent', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: 'new' },
      })
      actor.start()

      expect(actor.getSnapshot().matches('loading')).toBe(true)

      actor.send({ type: 'CREATE_NEW' })

      expect(actor.getSnapshot().matches({ ready: 'idle' })).toBe(true)
    })

    it('should create a new empty draft when CREATE_NEW is sent', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: 'new' },
      })
      actor.start()

      actor.send({ type: 'CREATE_NEW' })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.draft).toBeTruthy()
      expect(snapshot.context.draft?.id).toBe('new')
      expect(snapshot.context.draft?.parties.buyer.name).toBe('')
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should reset errors when CREATE_NEW is sent', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: 'new' },
      })
      actor.start()

      actor.send({ type: 'CREATE_NEW' })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.errorsByPath).toEqual({})
      expect(snapshot.context.lastError).toBeUndefined()
    })
  })

  describe('LOAD_SUCCESS event', () => {
    it('should transition from loading to ready when contract loads', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      expect(actor.getSnapshot().matches('loading')).toBe(true)

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })

      expect(actor.getSnapshot().matches({ ready: 'idle' })).toBe(true)
    })

    it('should assign draft from server contract', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.draft).toBeTruthy()
      expect(snapshot.context.draft?.id).toBe('1')
      expect(snapshot.context.draft?.parties.buyer.name).toBe('John Doe')
      expect(snapshot.context.server).toEqual(sampleContract)
    })
  })

  describe('UPDATE_FIELD event', () => {
    it('should transition to editing state when field is updated', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      expect(actor.getSnapshot().matches({ ready: 'idle' })).toBe(true)

      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Jane Doe',
      })

      expect(actor.getSnapshot().matches({ ready: 'editing' })).toBe(true)
      expect(actor.getSnapshot().context.dirty).toBe(true)
    })

    it('should update draft field value', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Jane Doe',
      })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.draft?.parties.buyer.name).toBe('Jane Doe')
    })
  })

  describe('RESET_DRAFT event', () => {
    it('should reset draft to server state', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Modified',
      })

      expect(actor.getSnapshot().context.draft?.parties.buyer.name).toBe('Modified')
      expect(actor.getSnapshot().context.dirty).toBe(true)

      actor.send({ type: 'RESET_DRAFT' })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.draft?.parties.buyer.name).toBe('John Doe')
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should transition from editing to idle when reset', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Modified',
      })

      expect(actor.getSnapshot().matches({ ready: 'editing' })).toBe(true)

      actor.send({ type: 'RESET_DRAFT' })

      expect(actor.getSnapshot().matches({ ready: 'idle' })).toBe(true)
    })
  })

  describe('Initial state tracking', () => {
    it('should store initial draft when loading contract', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.initialDraft).toBeTruthy()
      expect(snapshot.context.initialDraft?.parties.buyer.name).toBe('John Doe')
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should store initial draft when creating new contract', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: 'new' },
      })
      actor.start()

      actor.send({ type: 'CREATE_NEW' })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.initialDraft).toBeTruthy()
      expect(snapshot.context.initialDraft?.id).toBe('new')
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should set dirty to false when reverting to initial state', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      const initialName = actor.getSnapshot().context.initialDraft?.parties.buyer.name

      // Make a change
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Modified',
      })
      expect(actor.getSnapshot().context.dirty).toBe(true)

      // Revert to initial value
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: initialName,
      })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.draft?.parties.buyer.name).toBe(initialName)
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should update initial draft after successful save', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })
      expect(actor.getSnapshot().context.initialDraft?.parties.buyer.name).toBe('John Doe')

      // Make a change
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Jane Doe',
      })
      expect(actor.getSnapshot().context.draft?.parties.buyer.name).toBe('Jane Doe')
      expect(actor.getSnapshot().context.dirty).toBe(true)

      // Need to transition to saving state first (SAVE triggers validateAll and goes to saving)
      actor.send({ type: 'SAVE' })
      expect(actor.getSnapshot().matches({ ready: 'saving' })).toBe(true)

      // Save with updated contract
      const savedContract: Contract = {
        ...sampleContract,
        parties: {
          ...sampleContract.parties,
          buyer: {
            ...sampleContract.parties.buyer,
            name: 'Jane Doe',
          },
        },
        meta: {
          ...sampleContract.meta,
          updatedAt: new Date().toISOString(),
        },
      }

      actor.send({ type: 'SAVE_SUCCESS', contract: savedContract })

      const snapshot = actor.getSnapshot()
      // After save, should be in idle state
      expect(snapshot.matches({ ready: 'idle' })).toBe(true)
      // After save, draft should reflect the saved contract
      expect(snapshot.context.draft?.parties.buyer.name).toBe('Jane Doe')
      // After save, the initial draft should be updated to the saved state
      expect(snapshot.context.initialDraft?.parties.buyer.name).toBe('Jane Doe')
      // The key behavior: after save, dirty should be false
      expect(snapshot.context.dirty).toBe(false)
    })

    it('should keep dirty true when changes differ from initial state', () => {
      const actor = createActor(contractEditorMachine, {
        input: { contractId: '1' },
      })
      actor.start()

      actor.send({ type: 'LOAD_SUCCESS', contract: sampleContract })

      // Make multiple changes
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.name',
        value: 'Jane Doe',
      })
      actor.send({
        type: 'UPDATE_FIELD',
        path: 'parties.buyer.email',
        value: 'jane@example.com',
      })

      const snapshot = actor.getSnapshot()
      expect(snapshot.context.dirty).toBe(true)
      expect(snapshot.context.draft?.parties.buyer.name).toBe('Jane Doe')
      expect(snapshot.context.draft?.parties.buyer.email).toBe('jane@example.com')
    })
  })
})
