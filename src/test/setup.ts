/**
 * test/setup.ts
 *
 * Vitest setup file - runs before all tests
 */

import { vi } from 'vitest'

// Note: Vuetify setup is done per-test-file for component tests
// to avoid loading it for domain/utility tests that don't need it

// Mock window.matchMedia (needed for Vuetify)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock IntersectionObserver (needed for Vuetify)
globalThis.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return []
  }

  unobserve() {}
} as any
