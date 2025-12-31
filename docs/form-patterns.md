# Form Component Patterns

## Current Implementation ✅

### Architecture Overview

The form system uses a **two-level provide/inject pattern**:

1. **Contract Editor Context** (Level 1)
   - Provided by `ContractEditorProvider` component
   - Contains state (draft, validity, errors) and actions (setField, save, etc.)
   - Available to all contract editor components

2. **Form Field Context** (Level 2)
   - Provided by `useContractEditorFormSection` composable in each tab
   - Section-specific validation handlers
   - Available to `FormField` components within that section

### Key Patterns

1. **Provide/Inject Pattern** ✅
   - Uses Symbol-based injection keys (type-safe, no collisions)
   - Two-level context: editor context + form field context
   - Eliminates prop drilling completely

2. **Base Component Abstraction** ✅
   - Uses `useBaseInput` composable to reduce duplication
   - All base components (TextField, NumberField, Select, etc.) share common logic
   - Consistent behavior across all field types

3. **Form Section Composable** ✅
   - `useContractEditorFormSection(section)` handles all setup
   - Injects editor context, creates non-null draft, provides form context
   - One-line setup in each tab component

4. **Touched Fields Pattern** ✅
   - Industry standard (Formik, React Hook Form, VeeValidate)
   - Better UX than immediate validation
   - Fields only validate after being touched

5. **Type Safety** ✅
   - Full TypeScript support
   - Non-null assertions for guaranteed-safe values
   - Symbol-based injection keys

## Usage Examples

### Tab Component Setup
```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useContractEditorFormSection } from '@/features/contract-edit'
import FormField from '@/shared/ui/FormField.vue'

// One line sets up everything: context injection, draft, form provider
const { draft } = useContractEditorFormSection('parties')

const buyer = computed(() => draft.value.parties.buyer)
</script>

<template>
  <FormField field-path="parties.buyer.name" label="Name" :model-value="buyer.name" />
</template>
```

### Provider Setup
```vue
<!-- ContractEditorPage.vue -->
<ContractEditorProvider :contract-id="contractId.value">
  <ContractEditorTabs @save="handleSave" />
</ContractEditorProvider>
```

### Base Component Pattern
```vue
<!-- BaseTextField.vue -->
<script setup lang="ts">
import { useBaseInput } from '@/shared/lib/useBaseInput'

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur' | 'focus'): void
}>()

const { handleBlur, handleFocus, handleUpdate } = useBaseInput(emit)
</script>
```

## Benefits

1. **Zero Prop Drilling** - Context flows automatically through component tree
2. **Minimal Boilerplate** - One composable call per tab
3. **Type Safety** - Full TypeScript support with non-null assertions
4. **Reusable** - FormField works with any form context
5. **Scalable** - Easy to add new sections or fields
6. **Testable** - Clear boundaries, easy to mock contexts

## Comparison with Industry Libraries

### VeeValidate Approach:
- Uses provide/inject ✅ (we do this)
- Uses composables for field logic ✅ (we do this with `useBaseInput`)
- Uses Symbols for keys ✅ (we do this)
- Section-based validation ✅ (we do this)

### FormKit Approach:
- Schema-driven forms (we use XState + Zod instead)
- Component abstraction ✅ (we do this)
- Context-based state ✅ (we do this)

## Conclusion

The form patterns are **enterprise-ready** and follow industry best practices:
- ✅ Symbol-based injection keys
- ✅ Composable-based abstractions
- ✅ Two-level context pattern
- ✅ Zero prop drilling
- ✅ Full type safety
