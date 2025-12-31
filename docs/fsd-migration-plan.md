# FSD Architecture Migration Plan

## Target Structure

```
src/
├── app/                    # Application initialization
│   ├── providers/          # App providers (Vue Query, Vuetify, Router)
│   ├── router/             # Router configuration
│   └── App.vue            # Root component
│
├── pages/                  # Route pages (keep existing)
│   ├── index.vue          # Home page
│   └── contracts/
│       └── [id]/
│           └── [section].vue
│
├── widgets/                # Complex UI blocks
│   └── contract-editor/   # Contract editor widget
│       ├── ui/
│       │   ├── ContractEditorPage.vue
│       │   └── ContractEditorTabs.vue
│       └── model/          # Widget-specific state/logic
│
├── features/               # User interactions
│   ├── contract-edit/     # Contract editing feature
│   │   ├── ui/
│   │   │   └── tabs/      # Editor tabs
│   │   ├── model/         # XState machine
│   │   └── lib/           # Feature-specific utilities
│   │
│   └── contract-list/     # Contract listing feature
│       └── ui/
│
├── entities/               # Business entities
│   └── contract/          # Contract entity
│       ├── model/         # Domain types, schemas, draft utilities
│       ├── api/           # API functions and query keys
│       └── lib/           # Entity utilities (normalize, etc.)
│
└── shared/                # Reusable code
    ├── ui/                # UI kit (base components)
    │   ├── BaseTextField.vue
    │   ├── BaseSelect.vue
    │   ├── FormField.vue
    │   └── ConfirmDialog.vue
    ├── api/               # API utilities (if any)
    ├── lib/               # Shared utilities
    └── config/            # Shared configs
```

## Migration Steps

### Phase 1: Create Structure
1. Create FSD folders (app, shared, entities, features, widgets)
2. Create subfolders within each layer

### Phase 2: Move Shared Code
- `modules/contracts/ui/components/*` → `shared/ui/`
- `plugins/*` → `app/providers/`
- `router/*` → `app/router/`

### Phase 3: Move Entity Code
- `modules/contracts/domain/*` → `entities/contract/model/`
- `modules/contracts/api/*` → `entities/contract/api/`

### Phase 4: Move Feature Code
- `modules/contracts/machines/*` → `features/contract-edit/model/`
- `modules/contracts/composables/useContractEditor.ts` → `features/contract-edit/lib/`
- `modules/contracts/composables/useSectionValidation.ts` → `features/contract-edit/lib/`
- `modules/contracts/composables/useTypedRouteParams.ts` → `shared/lib/`
- `modules/contracts/ui/tabs/*` → `features/contract-edit/ui/tabs/`

### Phase 5: Move Widget Code
- `modules/contracts/ui/ContractEditorPage.vue` → `widgets/contract-editor/ui/`
- `modules/contracts/ui/ContractEditorTabs.vue` → `widgets/contract-editor/ui/`

### Phase 6: Update Imports
- Update all import paths across the codebase
- Update test imports
- Update route imports

## Naming Conventions

- **Files**: kebab-case (e.g., `contract-editor.vue`, `use-contract-editor.ts`)
- **Folders**: kebab-case (e.g., `contract-edit/`, `contract-list/`)
- **Components**: PascalCase (e.g., `ContractEditorPage.vue`)
- **Composables**: camelCase with `use` prefix (e.g., `useContractEditor.ts`)
- **Types**: PascalCase (e.g., `Contract`, `ContractStatus`)

## Import Paths

After migration, imports will follow FSD conventions:
- `@/shared/ui/BaseTextField`
- `@/entities/contract/api/contractsApi`
- `@/features/contract-edit/model/contractEditorMachine`
- `@/widgets/contract-editor/ui/ContractEditorPage`
