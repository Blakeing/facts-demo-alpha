# Testing Guide

## Quick Start

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run tests with UI
pnpm test:ui

# Run tests with coverage
pnpm test:coverage

# Run specific test file
pnpm test src/entities/contract/model/__tests__/contract.draft.test.ts
```

## Test Structure

```
src/
  entities/
    contract/
      model/
        __tests__/
          contract.draft.test.ts      ✅ 10 tests
          contract.schema.test.ts     ✅ 9 tests
      api/
        __tests__/
          contracts.api.test.ts       ✅ 9 tests
  features/
    contract-edit/
      model/
        __tests__/
          contractEditor.machine.test.ts  ✅ 14 tests
      lib/
        __tests__/
          useContractEditor.test.ts              ✅ 3 tests
          useContractEditorContext.test.ts       ✅ 2 tests
          useContractEditorFormSection.test.ts   ✅ 4 tests
      ui/
        tabs/
          __tests__/
            PartiesTab.test.ts        ✅ 5 tests
  widgets/
    contract-editor/
      ui/
        __tests__/
          ContractEditorPage.test.ts      ✅ 10 tests
          ContractEditorProvider.test.ts  ✅ 3 tests
  test/
    setup.ts                          (Vitest setup)
```

> **Note**: This structure follows FSD architecture. See [Architecture Overview](./architecture.md) for details.

## Current Test Coverage

- ✅ **74 tests passing**
- ✅ Domain logic (draft utilities, schemas)
- ✅ Component tests with Vuetify
- ✅ Validation testing
- ✅ Context provider pattern testing
- ✅ Composable testing (injection/provision)

## Writing Tests

### Domain Tests (Pure Functions)

```typescript
import { describe, it, expect } from 'vitest'
import { applyPatch } from '../contract.draft'

describe('applyPatch', () => {
  it('should update a field', () => {
    const draft = createDraftFromServer(sampleContract)
    const updated = applyPatch(draft, 'parties.buyer.name', 'Jane')
    expect(updated.parties.buyer.name).toBe('Jane')
  })
})
```

### Component Tests (Vuetify)

```typescript
import { describe, it, expect, beforeAll } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import MyComponent from '../MyComponent.vue'

// Setup Vuetify for component tests
beforeAll(() => {
  const vuetify = createVuetify({ components, directives })
  config.global.plugins = [vuetify]
})

describe('MyComponent', () => {
  it('should render', () => {
    const wrapper = mount(MyComponent, {
      props: { /* ... */ }
    })
    expect(wrapper.text()).toContain('Expected Text')
  })
})
```

### Testing Context-Based Components

When testing components that use Vue's provide/inject pattern, you need to provide the context in a parent component:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { provide, computed } from 'vue'
import { CONTRACT_EDITOR_KEY } from '@/features/contract-edit/lib/contractEditorContext'
import MyTabComponent from '../MyTabComponent.vue'

describe('MyTabComponent', () => {
  it('should work with provided context', () => {
    const mockEditor = {
      draft: computed(() => ({ /* ... */ })),
      // ... other editor properties
    }

    const ParentComponent = {
      setup() {
        provide(CONTRACT_EDITOR_KEY, mockEditor)
        return {}
      },
      template: '<child-component />',
      components: {
        ChildComponent: MyTabComponent,
      },
    }

    const wrapper = mount(ParentComponent)
    const child = wrapper.findComponent({ name: 'ChildComponent' })
    expect(child.exists()).toBe(true)
  })
})
```

### Testing Composables with Provide/Inject

For composables that use `inject`, test them within a component that provides the context:

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { provide, computed } from 'vue'
import { CONTRACT_EDITOR_KEY } from '@/features/contract-edit/lib/contractEditorContext'
import { useContractEditorContext } from '../useContractEditorContext'

describe('useContractEditorContext', () => {
  it('should return context when provided', () => {
    const mockEditor = { /* ... */ }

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

  it('should throw error when context is missing', () => {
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
```

## Configuration

The Vitest config (`vitest.config.ts`) includes:
- ✅ Vuetify plugin setup
- ✅ CSS handling for Vuetify components
- ✅ Vue Test Utils configuration
- ✅ Path aliases (@/)
- ✅ Coverage configuration

## Tips

1. **Domain tests** don't need Vuetify - they're pure functions
2. **Component tests** need Vuetify setup (see example above)
3. Use `mount()` from `@vue/test-utils` for component tests
4. Mock external dependencies when needed
5. Test user interactions with `trigger()` and `setValue()`
6. **Context-based components** require parent components to provide context in tests
7. **Composables with inject** should be tested within components that provide the context

## Test Coverage by Category

### ✅ Domain Logic (28 tests)
- Draft utilities and transformations
- Schema validation
- State machine logic

### ✅ API Layer (9 tests)
- HTTP client abstraction
- Contract API functions
- Error handling

### ✅ Components (18 tests)
- ContractEditorPage
- ContractEditorProvider
- Tab components (PartiesTab)

### ✅ Composables (19 tests)
- useContractEditor
- useContractEditorContext
- useContractEditorFormSection
- Form field composables

## Next Steps

- Add component tests for ServicesTab and PaymentsTab
- Add integration tests for the full editor flow
- Add E2E tests with Playwright/Cypress
- Increase coverage to 80%+
