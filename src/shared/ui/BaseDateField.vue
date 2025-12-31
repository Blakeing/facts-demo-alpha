<template>
  <v-text-field
    :error-messages="errorMessages"
    :model-value="modelValue"
    type="date"
    v-bind="$attrs"
    @blur="handleBlur"
    @focus="handleFocus"
    @update:model-value="handleUpdate"
  />
</template>

<script setup lang="ts">
import { useBaseInput } from '@/shared/lib/useBaseInput'

interface Props {
  modelValue: string
  errorMessages: string[]
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'blur' | 'focus'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { handleBlur, handleFocus, handleUpdate } = useBaseInput(emit)
</script>
