import type { ContractDraft } from '@/entities/contract/model/contract.types'
import { config, mount } from '@vue/test-utils'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { CONTRACT_EDITOR_KEY, type ContractEditorContext } from '@/features/contract-edit/lib/contractEditorContext'
import PartiesTab from '../PartiesTab.vue'

// Setup Vuetify for component tests
beforeAll(() => {
  const vuetify = createVuetify({
    components,
    directives,
  })
  config.global.plugins = [vuetify]
})

// Helper to create mock contract editor context
function createMockContext(draft: ContractDraft, errorsByPath: Record<string, string> = {}): ContractEditorContext {
  return {
    draft: computed(() => draft),
    activeTab: computed(() => 'parties'),
    dirty: computed(() => false),
    validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
    errorsByPath: computed(() => errorsByPath),
    isSaving: computed(() => false),
    isLoading: computed(() => false),
    isNewContract: computed(() => false),
    lastError: computed(() => undefined),
    setTab: vi.fn(),
    setField: vi.fn(),
    touchField: vi.fn(),
    validateSection: vi.fn(),
    save: vi.fn().mockResolvedValue(undefined),
    reset: vi.fn(),
    errorsFor: vi.fn((path: string) => (errorsByPath[path] ? [errorsByPath[path]] : [])),
  }
}

describe('PartiesTab', () => {
  const mockDraft: ContractDraft = {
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
    },
    services: {
      lineItems: [],
    },
    payments: {
      schedule: [],
    },
    meta: {
      status: 'draft',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    },
  }

  it('should render all three party sections', () => {
    const mockContext = createMockContext(mockDraft)
    const wrapper = mount(PartiesTab, {
      global: {
        provide: {
          [CONTRACT_EDITOR_KEY]: mockContext,
        },
      },
    })

    expect(wrapper.text()).toContain('Buyer')
    expect(wrapper.text()).toContain('Decedent')
    expect(wrapper.text()).toContain('Next of Kin')
  })

  it('should display buyer information', () => {
    const mockContext = createMockContext(mockDraft)
    const wrapper = mount(PartiesTab, {
      global: {
        provide: {
          [CONTRACT_EDITOR_KEY]: mockContext,
        },
      },
    })

    const buyerNameInput = wrapper.find('input[type="text"]')
    expect(buyerNameInput.exists()).toBe(true)
  })

  it('should emit set-field when a field is updated', async () => {
    const mockContext = createMockContext(mockDraft)
    const wrapper = mount(PartiesTab, {
      global: {
        provide: {
          [CONTRACT_EDITOR_KEY]: mockContext,
        },
      },
    })

    // FormField wraps the input, so we need to find it through the component
    const buyerNameInput = wrapper.find('input[type="text"]')
    expect(buyerNameInput.exists()).toBe(true)

    await buyerNameInput.setValue('Jane Smith')

    expect(mockContext.setField).toHaveBeenCalledWith('parties.buyer.name', 'Jane Smith')
  })

  it('should display error messages', () => {
    const mockContext = createMockContext(mockDraft, {
      'parties.buyer.name': 'Name is required',
    })
    const wrapper = mount(PartiesTab, {
      global: {
        provide: {
          [CONTRACT_EDITOR_KEY]: mockContext,
        },
      },
    })

    expect(wrapper.text()).toContain('Name is required')
  })

  it('should emit validate on blur', async () => {
    const mockContext = createMockContext(mockDraft)
    const wrapper = mount(PartiesTab, {
      global: {
        provide: {
          [CONTRACT_EDITOR_KEY]: mockContext,
        },
      },
    })

    const buyerNameInput = wrapper.findAll('input[type="text"]')[0]
    await buyerNameInput.trigger('blur')

    expect(mockContext.validateSection).toHaveBeenCalledWith('parties')
  })
})
