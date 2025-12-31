# FSD Architecture Structure

This project follows **Feature-Sliced Design (FSD)** architecture patterns.

## Directory Structure

```
src/
├── app/                          # Application layer
│   ├── providers/                # App providers (Vue Query, Vuetify, Router)
│   │   ├── index.ts             # Plugin registration
│   │   ├── vueQuery.ts          # Vue Query setup
│   │   └── vuetify.ts           # Vuetify setup
│   ├── router/                   # Router configuration
│   │   └── index.ts              # Router setup
│   └── App.vue                   # Root component
│
├── pages/                        # Pages layer (route components)
│   ├── index.vue                # Home page
│   └── contracts/
│       └── [id]/
│           └── [section].vue    # Contract section routes
│
├── widgets/                      # Widgets layer (complex UI blocks)
│   └── contract-editor/         # Contract editor widget
│       ├── ui/
│       │   ├── ContractEditorPage.vue
│       │   ├── ContractEditorTabs.vue
│       │   ├── ContractEditorProvider.vue    # Context provider component
│       │   └── __tests__/
│       └── model/                # Widget-specific logic (if needed)
│
├── features/                     # Features layer (user interactions)
│   └── contract-edit/           # Contract editing feature
│       ├── ui/
│       │   └── tabs/            # Editor tabs
│       │       ├── PartiesTab.vue
│       │       ├── ServicesTab.vue
│       │       ├── PaymentsTab.vue
│       │       ├── ReviewTab.vue
│       │       └── __tests__/
│       ├── model/               # XState machine
│       │   ├── contractEditor.machine.ts
│       │   └── __tests__/
│       ├── lib/                 # Feature utilities
│       │   ├── useContractEditor.ts
│       │   ├── useSectionValidation.ts
│       │   ├── contractEditorContext.ts      # Context definition
│       │   ├── useContractEditorContext.ts    # Context injection
│       │   ├── useContractEditorProvider.ts   # Context provider
│       │   ├── useContractEditorFormSection.ts # Form section setup
│       │   └── __tests__/
│       └── index.ts             # Public API (barrel export)
│
├── entities/                     # Entities layer (business entities)
│   └── contract/                 # Contract entity
│       ├── model/               # Domain logic
│       │   ├── contract.types.ts
│       │   ├── contract.schema.ts
│       │   ├── contract.draft.ts
│       │   ├── contract.normalize.ts
│       │   └── __tests__/
│       ├── api/                 # API layer
│       │   ├── contracts.api.ts
│       │   ├── contracts.keys.ts
│       │   └── __tests__/
│       └── index.ts             # Public API (barrel export)
│
└── shared/                       # Shared layer (reusable code)
    ├── ui/                      # UI kit
    │   ├── BaseTextField.vue
    │   ├── BaseTextarea.vue
    │   ├── BaseNumberField.vue
    │   ├── BaseSelect.vue
    │   ├── BaseDateField.vue
    │   ├── FormField.vue
    │   ├── ConfirmDialog.vue
    │   ├── formContext.ts
    │   └── index.ts             # Public API (barrel export)
    ├── lib/                     # Shared utilities
    │   ├── useTypedRouteParams.ts
    │   ├── useFormField.ts
    │   ├── useBaseInput.ts              # Base input composable
    │   ├── useFormSectionProvider.ts    # Form section provider
    │   ├── formatters.ts                # Formatting utilities
    │   └── index.ts                     # Public API (barrel export)
    └── api/                     # API utilities
        ├── httpClient.ts        # HTTP client abstraction
        └── index.ts             # Public API (barrel export, if needed)
```

## Layer Rules

### App Layer
- Application initialization
- Global providers
- Router configuration
- Root component

### Pages Layer
- Route components only
- No business logic
- Composes widgets and features

### Widgets Layer
- Complex UI blocks
- Composes features
- May have widget-specific state

### Features Layer
- User interactions
- Business features
- Feature-specific state machines
- Feature-specific composables

### Entities Layer
- Business entities
- Domain models
- Entity APIs
- Entity types and schemas

### Shared Layer
- Reusable UI components
- Shared utilities
- Shared types (if any)
- No business logic

## Import Conventions

Use absolute imports with `@/` prefix:

```typescript
// Entities
import type { Contract } from '@/entities/contract/model/contract.types'
import { getContract } from '@/entities/contract/api/contracts.api'

// Features
import { useContractEditor } from '@/features/contract-edit/lib/useContractEditor'
import { contractEditorMachine } from '@/features/contract-edit/model/contractEditor.machine'

// Widgets
import ContractEditorPage from '@/widgets/contract-editor/ui/ContractEditorPage.vue'

// Shared
import BaseTextField from '@/shared/ui/BaseTextField.vue'
import { useTypedRouteParams } from '@/shared/lib/useTypedRouteParams'

// App
import { registerPlugins } from '@/app/providers'
import router from '@/app/router'
```

## Naming Conventions

- **Files**: kebab-case (e.g., `contract-editor.vue`, `use-contract-editor.ts`)
- **Folders**: kebab-case (e.g., `contract-edit/`, `contract-list/`)
- **Components**: PascalCase (e.g., `ContractEditorPage.vue`)
- **Composables**: camelCase with `use` prefix (e.g., `useContractEditor.ts`)
- **Types**: PascalCase (e.g., `Contract`, `ContractStatus`)
- **API files**: kebab-case (e.g., `contracts.api.ts`)

## Benefits

1. **Clear separation of concerns** - Each layer has a specific purpose
2. **Scalability** - Easy to add new features without affecting existing code
3. **Reusability** - Shared components and utilities are clearly identified
4. **Maintainability** - Easy to locate and update code
5. **Team collaboration** - Clear structure for multiple developers
