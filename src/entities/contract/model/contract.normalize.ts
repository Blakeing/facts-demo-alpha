/**
 * domain/contract.normalize.ts
 *
 * Normalize server payloads to ensure consistent shape
 */

import type { Contract, Party, PaymentScheduleItem, ServiceLineItem } from './contract.types'

const defaultParty: Party = {
  name: '',
  email: '',
  phone: '',
  address: {
    street: '',
    city: '',
    state: '',
    zipCode: '',
  },
}

function defaultServiceLineItem(id: string): ServiceLineItem {
  return {
    id,
    description: '',
    quantity: 1,
    unitPrice: 0,
    total: 0,
  }
}

function defaultPaymentScheduleItem(id: string): PaymentScheduleItem {
  return {
    id,
    dueDate: new Date().toISOString().split('T')[0] || new Date().toISOString(),
    amount: 0,
    status: 'pending',
  }
}

/**
 * Normalize a contract from server to ensure all required fields exist
 */
export function normalizeContract(contract: Partial<Contract> & { id: string }): Contract {
  const now = new Date().toISOString()

  return {
    id: contract.id,
    parties: {
      buyer: { ...defaultParty, ...contract.parties?.buyer },
      decedent: { ...defaultParty, ...contract.parties?.decedent },
      nextOfKin: { ...defaultParty, ...contract.parties?.nextOfKin },
    },
    services: {
      lineItems:
        contract.services?.lineItems && contract.services.lineItems.length > 0
          ? contract.services.lineItems
          : [defaultServiceLineItem('1')],
    },
    payments: {
      schedule:
        contract.payments?.schedule && contract.payments.schedule.length > 0
          ? contract.payments.schedule
          : [defaultPaymentScheduleItem('1')],
    },
    meta: {
      status: contract.meta?.status || 'draft',
      createdAt: contract.meta?.createdAt || now,
      updatedAt: contract.meta?.updatedAt || now,
    },
  }
}
