/**
 * domain/contract.types.ts
 *
 * Domain types for Contract
 */

export type ContractStatus = 'draft' | 'pending' | 'approved' | 'cancelled'

export interface Party {
  name: string
  email: string
  phone: string
  address: {
    street: string
    city: string
    state: string
    zipCode: string
  }
}

export interface ServiceLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface PaymentScheduleItem {
  id: string
  dueDate: string // ISO date string
  amount: number
  status: 'pending' | 'paid' | 'overdue'
}

export interface Contract {
  id: string
  parties: {
    buyer: Party
    decedent: Party
    nextOfKin: Party
  }
  services: {
    lineItems: ServiceLineItem[]
  }
  payments: {
    schedule: PaymentScheduleItem[]
  }
  meta: {
    status: ContractStatus
    createdAt: string // ISO date string
    updatedAt: string // ISO date string
  }
}

// Draft is the same shape as Contract but may be mutable
export type ContractDraft = Contract

export type ContractSection = 'parties' | 'services' | 'payments' | 'review'
