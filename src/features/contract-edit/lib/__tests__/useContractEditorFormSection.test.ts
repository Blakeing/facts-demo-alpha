/**
 * lib/__tests__/useContractEditorFormSection.test.ts
 *
 * Tests for useContractEditorFormSection composable
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, provide } from 'vue'
import { mount } from '@vue/test-utils'
import { CONTRACT_EDITOR_KEY } from '../contractEditorContext'
import { useContractEditorFormSection } from '../useContractEditorFormSection'
import type { ContractEditorContext } from '../contractEditorContext'

// Mock useFormSectionProvider
const mockUseFormSectionProvider = vi.fn()
vi.mock('@/shared/lib/useFormSectionProvider', () => ({
  useFormSectionProvider: (
    errorsByPath: unknown,
    emits: unknown
  ) => mockUseFormSectionProvider(errorsByPath, emits),
}))

describe('useContractEditorFormSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createMockEditor = (draftValue: unknown = null): ContractEditorContext => {
    const mockSetField = vi.fn()
    const mockTouchField = vi.fn()
    const mockValidateSection = vi.fn()

    return {
      draft: computed(() => draftValue),
      activeTab: computed(() => 'parties'),
      dirty: computed(() => false),
      validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({ 'parties.buyer.name': 'Name is required' })),
      isSaving: computed(() => false),
      isLoading: computed(() => false),
      isNewContract: computed(() => false),
      lastError: computed(() => undefined),
      setTab: vi.fn(),
      setField: mockSetField,
      touchField: mockTouchField,
      validateSection: mockValidateSection,
      save: vi.fn(),
      reset: vi.fn(),
      errorsFor: vi.fn(() => []),
    }
  }

  it('should return draft and editor when draft exists', () => {
    const mockDraft = {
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
    }

    const mockEditor = createMockEditor(mockDraft)

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: {
          setup() {
            const { draft, editor } = useContractEditorFormSection('parties')
            return { draft, editor }
          },
          template: '<div>{{ draft.id }}</div>',
        },
      },
    }

    const wrapper = mount(ParentComponent)
    const child = wrapper.findComponent({ name: 'ChildComponent' })
    expect(child.vm.draft).toBe(mockDraft)
    expect(child.vm.editor).toBe(mockEditor)
    expect(child.text()).toBe('1')
  })

  it('should throw error when draft is null', () => {
    const mockEditor = createMockEditor(null)

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: {
          setup() {
            const { draft } = useContractEditorFormSection('parties')
            return { draft }
          },
          template: '<div>{{ draft.id }}</div>',
        },
      },
    }

    expect(() => {
      mount(ParentComponent)
    }).toThrow('Draft is required but was null')
  })

  it('should provide form section context with correct handlers', () => {
    const mockDraft = {
      id: '1',
      parties: {
        buyer: { name: 'John', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
        decedent: { name: '', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
        nextOfKin: { name: '', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
      },
      services: { lineItems: [] },
      payments: { schedule: [] },
      meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    }

    const mockEditor = createMockEditor(mockDraft)

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: {
          setup() {
            useContractEditorFormSection('parties')
            return {}
          },
          template: '<div>Test</div>',
        },
      },
    }

    mount(ParentComponent)

    // Verify useFormSectionProvider was called with correct arguments
    expect(mockUseFormSectionProvider).toHaveBeenCalledTimes(1)
    const [errorsByPath, emits] = mockUseFormSectionProvider.mock.calls[0]

    // Check that errorsByPath is a computed ref
    expect(errorsByPath).toBeDefined()

    // Check that emits object has correct structure
    expect(emits).toHaveProperty('set-field')
    expect(emits).toHaveProperty('touch-field')
    expect(emits).toHaveProperty('validate')

    // Verify handlers call editor methods
    emits['set-field']('parties.buyer.name', 'Jane')
    expect(mockEditor.setField).toHaveBeenCalledWith('parties.buyer.name', 'Jane')

    emits['touch-field']('parties.buyer.email')
    expect(mockEditor.touchField).toHaveBeenCalledWith('parties.buyer.email')

    emits.validate()
    expect(mockEditor.validateSection).toHaveBeenCalledWith('parties')
  })

  it('should use section parameter for validation', () => {
    const mockDraft = {
      id: '1',
      parties: {
        buyer: { name: 'John', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
        decedent: { name: '', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
        nextOfKin: { name: '', email: '', phone: '', address: { street: '', city: '', state: '', zipCode: '' } },
      },
      services: { lineItems: [] },
      payments: { schedule: [] },
      meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    }

    const mockEditor = createMockEditor(mockDraft)

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: {
          setup() {
            useContractEditorFormSection('services')
            return {}
          },
          template: '<div>Test</div>',
        },
      },
    }

    mount(ParentComponent)

    const [, emits] = mockUseFormSectionProvider.mock.calls[0]
    emits.validate()
    expect(mockEditor.validateSection).toHaveBeenCalledWith('services')
  })
})
