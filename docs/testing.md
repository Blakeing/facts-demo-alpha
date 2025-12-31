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
          useContractEditor.test.ts   ✅ 3 tests
      ui/
        tabs/
          __tests__/
            PartiesTab.test.ts        ✅ 5 tests
  widgets/
    contract-editor/
      ui/
        __tests__/
          ContractEditorPage.test.ts  ✅ 4 tests
  test/
    setup.ts                          (Vitest setup)
```

> **Note**: This structure follows FSD architecture. See [Architecture Overview](./architecture.md) for details.

## Current Test Coverage

- ✅ **25 tests passing**
- ✅ Domain logic (draft utilities, schemas)
- ✅ Component tests with Vuetify
- ✅ Validation testing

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

## Next Steps

- Add more component tests for ServicesTab and PaymentsTab
- Add integration tests for the full editor flow
- Add E2E tests with Playwright/Cypress
- Increase coverage to 80%+
