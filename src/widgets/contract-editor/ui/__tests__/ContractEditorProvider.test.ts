/**
 * ui/__tests__/ContractEditorProvider.test.ts
 *
 * Component tests for ContractEditorProvider
 */

import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'
import ContractEditorProvider from '@/widgets/contract-editor/ui/ContractEditorProvider.vue'
import type { ContractEditorContext } from '@/features/contract-edit/lib/contractEditorContext'

// Mock the provider composable
const mockUseContractEditorProvider = vi.fn()
vi.mock('@/features/contract-edit/lib/useContractEditorProvider', () => ({
  useContractEditorProvider: (context: ContractEditorContext) =>
    mockUseContractEditorProvider(context),
}))

describe('ContractEditorProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createMockEditor = (): ContractEditorContext => ({
    draft: computed(() => ({
      id: '1',
      parties: {
        buyer: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-0100',
          address: { street: '123 Main', city: 'Springfield', state: 'IL', zipCode: '62701' },
        },
        decedent: {
          name: '',
          email: '',
          phone: '',
          address: { street: '', city: '', state: '', zipCode: '' },
        },
        nextOfKin: {
          name: '',
          email: '',
          phone: '',
          address: { street: '', city: '', state: '', zipCode: '' },
        },
      },
      services: {
        lineItems: [{ id: '1', description: 'Service', quantity: 1, unitPrice: 1000, total: 1000 }],
      },
      payments: {
        schedule: [{ id: '1', dueDate: '2024-12-31', amount: 1000, status: 'pending' }],
      },
      meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    })),
    activeTab: computed(() => 'parties'),
    dirty: computed(() => false),
    validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
    errorsByPath: computed(() => ({})),
    isSaving: computed(() => false),
    isLoading: computed(() => false),
    isNewContract: computed(() => false),
    lastError: computed(() => undefined),
    setTab: vi.fn(),
    setField: vi.fn(),
    touchField: vi.fn(),
    validateSection: vi.fn(),
    save: vi.fn(),
    reset: vi.fn(),
    errorsFor: vi.fn(() => []),
  })

  it('should provide editor context to children', () => {
    const mockEditor = createMockEditor()

    mount(ContractEditorProvider, {
      props: {
        editor: mockEditor,
      },
      slots: {
        default: '<div>Test Content</div>',
      },
    })

    // Verify that useContractEditorProvider was called with the editor
    expect(mockUseContractEditorProvider).toHaveBeenCalledTimes(1)
    expect(mockUseContractEditorProvider).toHaveBeenCalledWith(mockEditor)
  })

  it('should render slot content', () => {
    const mockEditor = createMockEditor()

    const wrapper = mount(ContractEditorProvider, {
      props: {
        editor: mockEditor,
      },
      slots: {
        default: '<div class="test-content">Child Content</div>',
      },
    })

    expect(wrapper.find('.test-content').exists()).toBe(true)
    expect(wrapper.text()).toContain('Child Content')
  })

  it('should provide context when editor has null draft', () => {
    const mockEditor = createMockEditor()
    mockEditor.draft = computed(() => null)

    mount(ContractEditorProvider, {
      props: {
        editor: mockEditor,
      },
    })

    // Should still call the provider (the null check happens in useContractEditorFormSection)
    expect(mockUseContractEditorProvider).toHaveBeenCalledWith(mockEditor)
  })
})
