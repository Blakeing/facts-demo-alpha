/**
 * domain/contract.schema.ts
 *
 * Zod schemas for validation
 */

import { z } from 'zod'

// Party schema
export const PartySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
  address: z.object({
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zipCode: z.string().min(1, 'Zip code is required'),
  }),
})

// Service line item schema
export const ServiceLineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Unit price must be non-negative'),
  total: z.number().min(0, 'Total must be non-negative'),
})

// Payment schedule item schema
export const PaymentScheduleItemSchema = z.object({
  id: z.string(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Invalid date format'),
  amount: z.number().min(0, 'Amount must be non-negative'),
  status: z.enum(['pending', 'paid', 'overdue']),
})

// Section schemas
export const PartiesSchema = z.object({
  buyer: PartySchema,
  decedent: PartySchema,
  nextOfKin: PartySchema,
})

export const ServicesSchema = z.object({
  lineItems: z.array(ServiceLineItemSchema).min(1, 'At least one service item is required'),
})

export const PaymentsSchema = z.object({
  schedule: z.array(PaymentScheduleItemSchema).min(1, 'At least one payment is required'),
})

// Full contract schema
export const ContractSchema = z.object({
  id: z.string(),
  parties: PartiesSchema,
  services: ServicesSchema,
  payments: PaymentsSchema,
  meta: z.object({
    status: z.enum(['draft', 'pending', 'approved', 'cancelled']),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
})

// Helper to convert Zod errors to errorsByPath
export function zodErrorsToPathMap(error: z.ZodError): Record<string, string> {
  const errorsByPath: Record<string, string> = {}

  for (const issue of error.issues) {
    const path = issue.path.join('.')
    errorsByPath[path] = issue.message
  }

  return errorsByPath
}
