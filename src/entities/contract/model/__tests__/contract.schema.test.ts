import { describe, expect, it } from 'vitest'
import { PartiesSchema, PaymentsSchema, ServicesSchema } from '../contract.schema'

describe('contract.schema', () => {
  describe('PartiesSchema', () => {
    it('should validate valid parties data', () => {
      const validParties = {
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
          email: 'jane@example.com',
          phone: '555-0101',
          address: {
            street: '456 Oak Ave',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62702',
          },
        },
        nextOfKin: {
          name: 'Bob Doe',
          email: 'bob@example.com',
          phone: '555-0102',
          address: {
            street: '789 Pine St',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62703',
          },
        },
      }

      const result = PartiesSchema.safeParse(validParties)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const invalidParties = {
        buyer: {
          name: 'John Doe',
          email: 'invalid-email',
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
          email: 'jane@example.com',
          phone: '555-0101',
          address: {
            street: '456 Oak Ave',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62702',
          },
        },
        nextOfKin: {
          name: 'Bob Doe',
          email: 'bob@example.com',
          phone: '555-0102',
          address: {
            street: '789 Pine St',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62703',
          },
        },
      }

      const result = PartiesSchema.safeParse(invalidParties)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('buyer')
        expect(result.error.issues[0].path).toContain('email')
      }
    })

    it('should reject missing required fields', () => {
      const invalidParties = {
        buyer: {
          name: '',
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
          email: 'jane@example.com',
          phone: '555-0101',
          address: {
            street: '456 Oak Ave',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62702',
          },
        },
        nextOfKin: {
          name: 'Bob Doe',
          email: 'bob@example.com',
          phone: '555-0102',
          address: {
            street: '789 Pine St',
            city: 'Springfield',
            state: 'IL',
            zipCode: '62703',
          },
        },
      }

      const result = PartiesSchema.safeParse(invalidParties)
      expect(result.success).toBe(false)
    })
  })

  describe('ServicesSchema', () => {
    it('should validate valid services data', () => {
      const validServices = {
        lineItems: [
          {
            id: '1',
            description: 'Funeral Service',
            quantity: 1,
            unitPrice: 5000,
            total: 5000,
          },
        ],
      }

      const result = ServicesSchema.safeParse(validServices)
      expect(result.success).toBe(true)
    })

    it('should reject empty line items array', () => {
      const invalidServices = {
        lineItems: [],
      }

      const result = ServicesSchema.safeParse(invalidServices)
      expect(result.success).toBe(false)
    })

    it('should reject invalid quantity', () => {
      const invalidServices = {
        lineItems: [
          {
            id: '1',
            description: 'Service',
            quantity: 0,
            unitPrice: 1000,
            total: 0,
          },
        ],
      }

      const result = ServicesSchema.safeParse(invalidServices)
      expect(result.success).toBe(false)
    })
  })

  describe('PaymentsSchema', () => {
    it('should validate valid payments data', () => {
      const validPayments = {
        schedule: [
          {
            id: '1',
            dueDate: '2024-12-31',
            amount: 5000,
            status: 'pending',
          },
        ],
      }

      const result = PaymentsSchema.safeParse(validPayments)
      expect(result.success).toBe(true)
    })

    it('should reject empty schedule array', () => {
      const invalidPayments = {
        schedule: [],
      }

      const result = PaymentsSchema.safeParse(invalidPayments)
      expect(result.success).toBe(false)
    })

    it('should reject invalid status', () => {
      const invalidPayments = {
        schedule: [
          {
            id: '1',
            dueDate: '2024-12-31',
            amount: 5000,
            status: 'invalid-status',
          },
        ],
      }

      const result = PaymentsSchema.safeParse(invalidPayments)
      expect(result.success).toBe(false)
    })
  })
})
