# Architecture Overview

This project follows **Feature-Sliced Design (FSD)** architecture patterns for scalable and maintainable code organization.

## Architecture Layers

The codebase is organized into six main layers:

### 1. **App Layer** (`src/app/`)
Application initialization, global providers, and router configuration.

- **Providers**: Vue Query, Vuetify, Router setup
- **Router**: Route configuration
- **App.vue**: Root component

### 2. **Pages Layer** (`src/pages/`)
Route components that compose widgets and features. No business logic.

- `index.vue`: Home page with contracts table
- `contracts/[id]/[section].vue`: Contract section routes

### 3. **Widgets Layer** (`src/widgets/`)
Complex UI blocks that compose features.

- `contract-editor/`: Contract editor widget
  - `ContractEditorPage.vue`: Main editor page
  - `ContractEditorTabs.vue`: Tab navigation

### 4. **Features Layer** (`src/features/`)
User interactions and business features.

- `contract-edit/`: Contract editing feature
  - `ui/tabs/`: Editor tabs (Parties, Services, Payments, Review)
  - `model/`: XState machine for editor workflow
  - `lib/`: Feature utilities (composables)

### 5. **Entities Layer** (`src/entities/`)
Business entities with domain logic and APIs.

- `contract/`: Contract entity
  - `model/`: Domain types, schemas, draft utilities
  - `api/`: API functions and query keys

### 6. **Shared Layer** (`src/shared/`)
Reusable code across the application.

- `ui/`: UI kit (base components)
- `lib/`: Shared utilities

## Technology Stack

### Core
- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server

### UI & Styling
- **Vuetify 3** - Material Design component library
- **SCSS** - Styling

### State Management
- **TanStack Vue Query** - Server state management
- **XState** - Workflow and orchestration (state machines)

### Validation
- **Zod** - Schema validation

### Routing
- **Vue Router** - Client-side routing
- **unplugin-vue-router** - Typed routes

### Testing
- **Vitest** - Unit and component testing
- **Vue Test Utils** - Component testing utilities
- **Happy DOM** - DOM simulation

## Key Patterns

### 1. **State Management Pattern**
- **Server State**: Managed by TanStack Vue Query
- **Client State**: Managed by XState machines
- **Editable Draft**: Owned by XState, never mutate Vue Query data directly

### 2. **Validation Pattern**
- **Touched Fields**: Track which fields have been interacted with
- **Section-level Validation**: Validate each section independently
- **Aggregated Errors**: Display validation errors across sections

### 3. **Form Component Pattern**
- **Base Components**: Reusable wrapper components for Vuetify inputs (use `useBaseInput` composable)
- **FormField**: Higher-level component with provide/inject pattern
- **Symbol-based Injection**: Type-safe dependency injection
- **Form Section Provider**: `useFormSectionProvider` composable for section-level form context
- **Contract Editor Form Section**: `useContractEditorFormSection` combines editor context + form provider

### 4. **Context Provider Pattern**
- **ContractEditorProvider**: Component wrapper that provides contract editor context
- **Two-level Provide/Inject**: 
  - Level 1: Contract editor context (state + actions)
  - Level 2: Form field context (errors + handlers, section-specific)
- **Eliminates Prop Drilling**: No props/events needed through component layers

### 5. **Route-based Sections**
- Each contract section is a distinct route
- Direct navigation to sections with errors
- URL reflects current section state

### 6. **Shared Utilities Pattern**
- **Formatters**: `formatCurrency`, `formatDate`, `getStatusColor` in `shared/lib/formatters`
- **HTTP Client**: Centralized API client in `shared/api/httpClient` with error handling
- **Barrel Exports**: Public APIs via `index.ts` files in each FSD layer

## Import Conventions

Use absolute imports with `@/` prefix:

```typescript
// Entities
import type { Contract } from '@/entities/contract/model/contract.types'
import { getContract } from '@/entities/contract/api/contracts.api'

// Entities (use barrel exports)
import type { Contract } from '@/entities/contract'
import { getContract, contractsKeys } from '@/entities/contract'

// Features (use barrel exports)
import { useContractEditor, useContractEditorFormSection } from '@/features/contract-edit'
import { contractEditorMachine } from '@/features/contract-edit/model/contractEditor.machine'

// Widgets
import ContractEditorPage from '@/widgets/contract-editor/ui/ContractEditorPage.vue'
import ContractEditorProvider from '@/widgets/contract-editor/ui/ContractEditorProvider.vue'

// Shared (use barrel exports)
import { BaseTextField, FormField } from '@/shared/ui'
import { formatCurrency, formatDate, getStatusColor } from '@/shared/lib'
import { useTypedRouteParams } from '@/shared/lib/useTypedRouteParams'
```

## Naming Conventions

- **Files**: kebab-case (e.g., `contract-editor.vue`, `use-contract-editor.ts`)
- **Folders**: kebab-case (e.g., `contract-edit/`, `contract-list/`)
- **Components**: PascalCase (e.g., `ContractEditorPage.vue`)
- **Composables**: camelCase with `use` prefix (e.g., `useContractEditor.ts`)
- **Types**: PascalCase (e.g., `Contract`, `ContractStatus`)
- **API files**: kebab-case (e.g., `contracts.api.ts`)

## Data Flow

1. **Load Contract**: Vue Query fetches from API → XState machine receives → Creates editable draft
2. **Edit Contract**: User interacts → XState updates draft → Validation runs
3. **Save Contract**: XState validates → Vue Query mutation → API call → Cache update → XState updates initial draft

## Benefits of FSD

1. **Clear Separation of Concerns** - Each layer has a specific purpose
2. **Scalability** - Easy to add new features without affecting existing code
3. **Reusability** - Shared components and utilities are clearly identified
4. **Maintainability** - Easy to locate and update code
5. **Team Collaboration** - Clear structure for multiple developers

For detailed structure information, see [FSD Structure](./fsd-structure.md).
