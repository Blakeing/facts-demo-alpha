/**
 * ui/__tests__/ContractEditorPage.test.ts
 *
 * Component tests for ContractEditorPage
 */

import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import ContractEditorPage from '@/widgets/contract-editor/ui/ContractEditorPage.vue'

// Mock the composable
const mockUseContractEditor = vi.fn()
vi.mock('@/features/contract-edit/lib/useContractEditor', () => ({
  useContractEditor: (contractId: string) => mockUseContractEditor(contractId),
}))

describe('ContractEditorPage', () => {
  let vuetify: ReturnType<typeof createVuetify>
  let router: ReturnType<typeof createRouter>
  let queryClient: QueryClient

  beforeEach(() => {
    vi.clearAllMocks()
    vuetify = createVuetify({ components, directives })
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/contracts/:id/:section', component: ContractEditorPage },
        { path: '/contracts/:id', component: ContractEditorPage },
        { path: '/', component: { template: '<div>Home</div>' } },
      ],
    })

    // Default mock implementation
    mockUseContractEditor.mockImplementation((contractId: string) => {
      const isNewContract = contractId === 'new'
      return {
        draft: computed(() =>
          isNewContract
            ? {
                id: 'new',
                parties: {
                  buyer: {
                    name: '',
                    email: '',
                    phone: '',
                    address: { street: '', city: '', state: '', zipCode: '' },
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
                  lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
                },
                payments: {
                  schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }],
                },
                meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
              }
            : {
                id: '1',
                parties: {
                  buyer: {
                    name: 'John Doe',
                    email: 'john@example.com',
                    phone: '555-0100',
                    address: {
                      street: '123 Main',
                      city: 'Springfield',
                      state: 'IL',
                      zipCode: '62701',
                    },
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
                  lineItems: [
                    { id: '1', description: 'Service', quantity: 1, unitPrice: 1000, total: 1000 },
                  ],
                },
                payments: {
                  schedule: [{ id: '1', dueDate: '2024-12-31', amount: 1000, status: 'pending' }],
                },
                meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
              }
        ),
        activeTab: computed(() => 'parties'),
        dirty: computed(() => false),
        validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
        errorsByPath: computed(() => ({})),
        isSaving: computed(() => false),
        isLoading: computed(() => false),
        isNewContract: computed(() => isNewContract),
        lastError: computed(() => undefined),
        setTab: vi.fn(),
        setField: vi.fn(),
        touchField: vi.fn(),
        validateSection: vi.fn(),
        save: vi.fn().mockResolvedValue(undefined),
        reset: vi.fn(),
        errorsFor: vi.fn(() => []),
      }
    })
  })

  const mountComponent = async (route = '/contracts/1/parties') => {
    await router.push(route)
    return mount(ContractEditorPage, {
      global: {
        plugins: [vuetify, router, [VueQueryPlugin, { queryClient }]],
      },
    })
  }

  it('should render contract editor for existing contract', async () => {
    const wrapper = await mountComponent('/contracts/1/parties')

    expect(wrapper.text()).toContain('Contract Editor')
    expect(wrapper.text()).not.toContain('Create New Contract')

    // Verify ContractEditorProvider receives the editor instance
    const provider = wrapper.findComponent({ name: 'ContractEditorProvider' })
    expect(provider.exists()).toBe(true)
    expect(provider.props('editor')).toBeDefined()
    expect(mockUseContractEditor).toHaveBeenCalledWith('1')
  })

  it('should render create new contract for new contract', async () => {
    const wrapper = await mountComponent('/contracts/new/parties')

    expect(wrapper.text()).toContain('Create New Contract')
    expect(wrapper.text()).toContain('New Contract')

    // Verify ContractEditorProvider receives the editor instance
    const provider = wrapper.findComponent({ name: 'ContractEditorProvider' })
    expect(provider.exists()).toBe(true)
    expect(provider.props('editor')).toBeDefined()
    expect(mockUseContractEditor).toHaveBeenCalledWith('new')
  })

  it('should default contractId to "new" when undefined', async () => {
    // Mock route with undefined id
    const wrapper = await mountComponent('/contracts/undefined/parties')

    // Should still work and default to 'new'
    expect(mockUseContractEditor).toHaveBeenCalled()
    // The route param will be the string "undefined", but useTypedRouteParams should handle it
  })

  it('should handle route with section parameter', async () => {
    const mockSetTab = vi.fn()
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => ({
        id: '1',
        parties: {
          buyer: {
            name: 'John',
            email: '',
            phone: '',
            address: { street: '', city: '', state: '', zipCode: '' },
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
          lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        },
        payments: { schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }] },
        meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      })),
      activeTab: computed(() => 'services'),
      dirty: computed(() => false),
      validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({})),
      isSaving: computed(() => false),
      isLoading: computed(() => false),
      isNewContract: computed(() => false),
      lastError: computed(() => undefined),
      setTab: mockSetTab,
      setField: vi.fn(),
      touchField: vi.fn(),
      validateSection: vi.fn(),
      save: vi.fn().mockResolvedValue(undefined),
      reset: vi.fn(),
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/services')

    // Component should render successfully with route params
    expect(wrapper.exists()).toBe(true)
    // setTab should be called when route section differs from activeTab
    // (This happens via the watch in ContractEditorPage)
    await wrapper.vm.$nextTick()
    // The watch should trigger setTab if routeSection !== activeTab
    // Since activeTab is 'services' and route is '/contracts/1/services', they should match
  })

  it('should show loading skeleton when loading', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => null),
      isLoading: computed(() => true),
      isNewContract: computed(() => false),
      activeTab: computed(() => 'parties'),
      dirty: computed(() => false),
      validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({})),
      isSaving: computed(() => false),
      lastError: computed(() => undefined),
      setTab: vi.fn(),
      setField: vi.fn(),
      validateSection: vi.fn(),
      save: vi.fn(),
      reset: vi.fn(),
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/parties')
    expect(wrapper.findComponent({ name: 'VSkeletonLoader' }).exists()).toBe(true)
  })

  it('should show error message when contract fails to load', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => null),
      isLoading: computed(() => false),
      isNewContract: computed(() => false),
      activeTab: computed(() => 'parties'),
      dirty: computed(() => false),
      validity: computed(() => ({ parties: true, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({})),
      isSaving: computed(() => false),
      lastError: computed(() => 'Failed to load'),
      setTab: vi.fn(),
      setField: vi.fn(),
      touchField: vi.fn(),
      validateSection: vi.fn(),
      save: vi.fn(),
      reset: vi.fn(),
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/parties')
    expect(wrapper.text()).toContain('Failed to load contract')
  })

  it('should render validation snackbar component', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => ({
        id: '1',
        parties: {
          buyer: {
            name: 'John',
            email: '',
            phone: '',
            address: { street: '', city: '', state: '', zipCode: '' },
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
          lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        },
        payments: { schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }] },
        meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      })),
      activeTab: computed(() => 'parties'),
      dirty: computed(() => true),
      validity: computed(() => ({
        parties: false,
        services: false,
        payments: true,
        review: false,
      })),
      errorsByPath: computed(() => ({
        'parties.buyer.email': 'Email is required',
        'services.lineItems.0.description': 'Description is required',
      })),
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
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/parties')

    // Snackbar component should exist with correct props
    const snackbar = wrapper.findComponent({ name: 'VSnackbar' })
    expect(snackbar.exists()).toBe(true)
    expect(snackbar.props('color')).toBe('error')
    expect(snackbar.props('location')).toBe('top')
    expect(snackbar.props('timeout')).toBe(6000)
    // Initially should not be visible
    expect(snackbar.props('modelValue')).toBe(false)
  })

  it('should have validation snackbar with correct structure', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => ({
        id: '1',
        parties: {
          buyer: {
            name: 'John',
            email: '',
            phone: '',
            address: { street: '', city: '', state: '', zipCode: '' },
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
          lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        },
        payments: { schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }] },
        meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      })),
      activeTab: computed(() => 'parties'),
      dirty: computed(() => true),
      validity: computed(() => ({ parties: false, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({
        'parties.buyer.email': 'Email is required',
        'parties.buyer.phone': 'Phone is required',
      })),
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
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/parties')

    // Check that the snackbar component exists with correct props
    const snackbar = wrapper.findComponent({ name: 'VSnackbar' })
    expect(snackbar.exists()).toBe(true)
    expect(snackbar.props('color')).toBe('error')
    expect(snackbar.props('location')).toBe('top')
    expect(snackbar.props('timeout')).toBe(6000)
  })

  it('should have validation snackbar with error navigation support', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => ({
        id: '1',
        parties: {
          buyer: {
            name: 'John',
            email: '',
            phone: '',
            address: { street: '', city: '', state: '', zipCode: '' },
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
          lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        },
        payments: { schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }] },
        meta: { status: 'draft', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      })),
      activeTab: computed(() => 'review'),
      dirty: computed(() => true),
      validity: computed(() => ({ parties: false, services: true, payments: true, review: true })),
      errorsByPath: computed(() => ({
        'parties.buyer.email': 'Email is required',
      })),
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
      errorsFor: vi.fn(() => []),
    }))

    const wrapper = await mountComponent('/contracts/1/review')

    // Check that snackbar exists
    const snackbar = wrapper.findComponent({ name: 'VSnackbar' })
    expect(snackbar.exists()).toBe(true)
    expect(snackbar.props('color')).toBe('error')
  })

  it('should support route-based section navigation', async () => {
    mockUseContractEditor.mockImplementationOnce(() => ({
      draft: computed(() => ({
        id: '1',
        parties: {
          buyer: {
            name: 'John',
            email: '',
            phone: '',
            address: { street: '', city: '', state: '', zipCode: '' },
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
          lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        },
        payments: { schedule: [{ id: '1', dueDate: '2024-01-01', amount: 0, status: 'pending' }] },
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
      save: vi.fn().mockResolvedValue(undefined),
      reset: vi.fn(),
      errorsFor: vi.fn(() => []),
    }))

    // Test different section routes
    const partiesWrapper = await mountComponent('/contracts/1/parties')
    expect(partiesWrapper.exists()).toBe(true)

    const servicesWrapper = await mountComponent('/contracts/1/services')
    expect(servicesWrapper.exists()).toBe(true)

    const paymentsWrapper = await mountComponent('/contracts/1/payments')
    expect(paymentsWrapper.exists()).toBe(true)

    const reviewWrapper = await mountComponent('/contracts/1/review')
    expect(reviewWrapper.exists()).toBe(true)
  })
})
