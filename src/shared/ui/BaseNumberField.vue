<template>
  <v-text-field
    :error-messages="errorMessages"
    :model-value="modelValue"
    type="number"
    v-bind="$attrs"
    @blur="handleBlur"
    @focus="handleFocus"
    @update:model-value="handleUpdate"
  />
</template>

<script setup lang="ts">
import { useBaseInput } from '@/shared/lib/useBaseInput'

interface Props {
  modelValue: number
  errorMessages: string[]
}

interface Emits {
  (e: 'update:modelValue', value: number): void
  (e: 'blur' | 'focus'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { handleBlur, handleFocus } = useBaseInput(emit)

// Override handleUpdate for number-specific transformation
function handleUpdate(value: string | number) {
  const numValue = typeof value === 'string' ? Number.parseFloat(value) || 0 : value
  emit('update:modelValue', numValue)
}
</script>
