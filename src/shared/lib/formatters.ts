/**
 * shared/lib/formatters.ts
 *
 * Shared formatting utilities for currency, dates, and status colors
 */

import type { ContractStatus } from '@/entities/contract/model/contract.types'

/**
 * Format a number as currency
 * @param amount - The amount to format
 * @param locale - Locale string (default: 'en-US')
 * @param currency - Currency code (default: 'USD')
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, locale = 'en-US', currency = 'USD'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

/**
 * Format a date string
 * @param dateString - ISO date string
 * @param options - Intl.DateTimeFormatOptions for custom formatting
 * @returns Formatted date string or 'N/A' if invalid
 */
export function formatDate(dateString: string, options?: Intl.DateTimeFormatOptions): string {
  if (!dateString) return 'N/A'

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'N/A'

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }

  return date.toLocaleDateString('en-US', { ...defaultOptions, ...options })
}

/**
 * Get Vuetify color for contract status
 * @param status - Contract status
 * @returns Vuetify color string
 */
export function getStatusColor(status: ContractStatus): string {
  switch (status) {
    case 'draft': {
      return 'grey'
    }
    case 'pending': {
      return 'warning'
    }
    case 'approved': {
      return 'success'
    }
    case 'cancelled': {
      return 'error'
    }
    default: {
      return 'grey'
    }
  }
}
