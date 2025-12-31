# Context Provider Patterns

This document explains the context provider patterns used throughout the application to eliminate prop drilling and create scalable, maintainable code.

## Overview

The application uses a **two-level provide/inject pattern** to share state and actions through the component tree without prop drilling.

## Level 1: Contract Editor Context

### Purpose
Provides contract editor state and actions to all contract editor components.

### Provider
```vue
<!-- ContractEditorProvider.vue -->
<template>
  <slot />
</template>

<script setup lang="ts">
import { useContractEditor } from '@/features/contract-edit/lib/useContractEditor'
import { useContractEditorProvider } from '@/features/contract-edit/lib/useContractEditorProvider'

const contractEditor = useContractEditor(props.contractId)
useContractEditorProvider(contractEditor)
</script>
```

### Usage
```vue
<!-- ContractEditorPage.vue -->
<ContractEditorProvider :contract-id="contractId.value">
  <ContractEditorTabs />
</ContractEditorProvider>
```

### Context Contents
- **State**: `draft`, `activeTab`, `dirty`, `validity`, `errorsByPath`, `isSaving`, `isLoading`, etc.
- **Actions**: `setTab`, `setField`, `touchField`, `validateSection`, `save`, `reset`, etc.

### Injection
```typescript
import { useContractEditorContext } from '@/features/contract-edit'

const editor = useContractEditorContext()
// Now you have access to editor.draft, editor.setField, etc.
```

## Level 2: Form Field Context

### Purpose
Provides form field-specific context (errors + handlers) to `FormField` components within a section.

### Provider
```typescript
// In each tab component
import { useContractEditorFormSection } from '@/features/contract-edit'

const { draft } = useContractEditorFormSection('parties')
// This automatically:
// 1. Injects contract editor context
// 2. Creates non-null draft computed
// 3. Provides form field context for FormField components
```

### Usage
```vue
<!-- PartiesTab.vue -->
<script setup lang="ts">
const { draft } = useContractEditorFormSection('parties')
</script>

<template>
  <FormField field-path="parties.buyer.name" :model-value="draft.parties.buyer.name" />
</template>
```

### Context Contents
- `errorsByPath`: Reactive errors by field path
- `onUpdate`: Handler for field updates
- `onTouch`: Handler for field touch events
- `onValidate`: Handler for validation (section-specific)

### Injection
```vue
<!-- FormField.vue automatically injects this -->
<!-- No manual injection needed in FormField -->
```

## Complete Flow Diagram

```
ContractEditorPage
  ↓
ContractEditorProvider (provides ContractEditorContext)
  ↓ provide(CONTRACT_EDITOR_KEY)
  ↓
ContractEditorTabs
  ↓ injects ContractEditorContext (via useContractEditorContext)
  ↓
PartiesTab
  ↓ useContractEditorFormSection('parties')
  ├─→ Injects ContractEditorContext
  ├─→ Creates non-null draft computed
  └─→ Provides FormFieldContext
      ↓ provide(FORM_FIELD_KEY)
      ↓
  FormField components
      ↓ injects FormFieldContext (automatic)
      ↓
  Can call onUpdate, onTouch, onValidate
```

## Benefits

1. **Zero Prop Drilling** - No props/events passed through multiple layers
2. **Type Safety** - Full TypeScript support with Symbol-based injection keys
3. **Section-Specific Validation** - Each tab validates its own section
4. **Reusable** - FormField works with any form context, not just contracts
5. **Testable** - Easy to mock contexts in tests
6. **Scalable** - Add new sections/fields without changing parent components

## Best Practices

1. **Always use barrel exports** when importing from entities/features/shared
2. **Use composables** for setup logic (`useContractEditorFormSection`)
3. **Provider components** for declarative context setup
4. **Non-null assertions** in computed properties for type safety
5. **Section-specific validation** - each tab knows its section

## Migration Guide

If you need to add a new form section:

1. Create tab component
2. Call `useContractEditorFormSection('section-name')`
3. Use `draft` computed for data access
4. Use `FormField` components - they automatically get context

No props, no emits, no prop drilling needed!
