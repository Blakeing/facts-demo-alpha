# Contract Editor Application

A Vue 3 + Vuetify application for managing funeral contracts, built with Feature-Sliced Design (FSD) architecture.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Start development servers (frontend + mock API)
pnpm dev

# Run tests
pnpm test

# Build for production
pnpm build
```

The application will be available at `http://localhost:3000` and the mock API at `http://localhost:3001`.

## 📚 Documentation

### Getting Started
- [Architecture Overview](./docs/architecture.md) - High-level architecture and patterns
- [FSD Structure](./docs/fsd-structure.md) - Detailed directory structure

### Development
- [Testing Guide](./docs/testing.md) - Running and writing tests
- [Manual Testing](./docs/manual-testing.md) - Manual testing scenarios
- [API Documentation](./docs/api.md) - Mock API setup and endpoints

### Patterns & Practices
- [Form Patterns](./docs/form-patterns.md) - Form component patterns and decisions
- [Context Patterns](./docs/context-patterns.md) - Context provider patterns and usage
- [FSD Migration](./docs/fsd-migration-plan.md) - Migration from modules to FSD

## 🏗️ Architecture

This project follows **Feature-Sliced Design (FSD)** architecture:

```
src/
├── app/          # Application initialization
├── pages/        # Route components
├── widgets/      # Complex UI blocks
├── features/     # User interactions
├── entities/     # Business entities
└── shared/       # Reusable code
```

See [Architecture Overview](./docs/architecture.md) for details.

## 🛠️ Technology Stack

- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type safety
- **Vuetify 3** - Material Design components
- **TanStack Vue Query** - Server state management
- **XState** - Workflow and orchestration
- **Zod** - Schema validation
- **Vitest** - Testing framework

## 📁 Project Structure

```
src/
├── app/                    # Application layer
│   ├── providers/         # Vue Query, Vuetify, Router
│   └── router/           # Router configuration
│
├── pages/                 # Pages layer
│   ├── index.vue         # Home page
│   └── contracts/       # Contract routes
│
├── widgets/               # Widgets layer
│   └── contract-editor/  # Contract editor widget
│
├── features/              # Features layer
│   └── contract-edit/    # Contract editing feature
│
├── entities/              # Entities layer
│   └── contract/         # Contract entity
│
└── shared/                # Shared layer
    ├── ui/               # UI kit
    └── lib/              # Shared utilities
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run tests with UI
pnpm test:ui

# Run tests with coverage
pnpm test:coverage
```

See [Testing Guide](./docs/testing.md) for more information.

## 📝 Key Features

- ✅ **Multi-section Form** - Parties, Services, Payments, Review tabs
- ✅ **Real-time Validation** - Section-level validation with error aggregation
- ✅ **Route-based Navigation** - Direct links to sections with errors
- ✅ **State Management** - XState for workflow, Vue Query for server state
- ✅ **Type Safety** - Full TypeScript support
- ✅ **Form Components** - Reusable base components with provide/inject pattern
- ✅ **Context-based Architecture** - Zero prop drilling with two-level provide/inject
- ✅ **DRY Patterns** - Shared utilities, composables, and barrel exports
- ✅ **Enterprise-ready** - Scalable patterns for large applications

## 🎯 Development Guidelines

### Import Conventions

Use absolute imports with `@/` prefix. Prefer barrel exports when available:

```typescript
// Entities (use barrel exports)
import type { Contract, ContractDraft } from '@/entities/contract'
import { getContract, contractsKeys } from '@/entities/contract'

// Features (use barrel exports)
import { useContractEditor, useContractEditorFormSection } from '@/features/contract-edit'

// Widgets
import ContractEditorPage from '@/widgets/contract-editor/ui/ContractEditorPage.vue'
import ContractEditorProvider from '@/widgets/contract-editor/ui/ContractEditorProvider.vue'

// Shared (use barrel exports)
import { BaseTextField, FormField } from '@/shared/ui'
import { formatCurrency, formatDate, getStatusColor } from '@/shared/lib'
```

### Naming Conventions

- **Files**: kebab-case (e.g., `contract-editor.vue`)
- **Folders**: kebab-case (e.g., `contract-edit/`)
- **Components**: PascalCase (e.g., `ContractEditorPage.vue`)
- **Composables**: camelCase with `use` prefix (e.g., `useContractEditor.ts`)

## 📖 Learn More

- [Vue 3 Documentation](https://vuejs.org/)
- [Vuetify Documentation](https://vuetifyjs.com/)
- [Feature-Sliced Design](https://feature-sliced.design/)
- [TanStack Query](https://tanstack.com/query/latest)
- [XState](https://xstate.js.org/)

## 📄 License

MIT
