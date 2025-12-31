/**
 * lib/__tests__/useContractEditorContext.test.ts
 *
 * Tests for useContractEditorContext composable
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { computed, provide } from 'vue'
import { mount } from '@vue/test-utils'
import { CONTRACT_EDITOR_KEY } from '../contractEditorContext'
import { useContractEditorContext } from '../useContractEditorContext'
import type { ContractEditorContext } from '../contractEditorContext'

describe('useContractEditorContext', () => {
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
    setTab: () => {},
    setField: () => {},
    touchField: () => {},
    validateSection: () => {},
    save: async () => {},
    reset: () => {},
    errorsFor: () => [],
  })

  it('should return context when provided', () => {
    const mockEditor = createMockEditor()

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: {
          setup() {
            const context = useContractEditorContext()
            return { context }
          },
          template: '<div>Test</div>',
        },
      },
    }

    const wrapper = mount(ParentComponent)
    const child = wrapper.findComponent({ name: 'ChildComponent' })
    expect(child.vm.context).toBe(mockEditor)
  })

  it('should throw error when context is not provided', () => {
    const TestComponent = {
      setup() {
        // Don't provide context
        const context = useContractEditorContext()
        return { context }
      },
      template: '<div>Test</div>',
    }

    expect(() => {
      mount(TestComponent)
    }).toThrow('useContractEditorContext must be used within a component that provides contractEditorContext')
  })
})
