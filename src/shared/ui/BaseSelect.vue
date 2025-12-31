<template>
  <v-select
    :error-messages="errorMessages"
    :model-value="modelValue"
    v-bind="$attrs"
    @blur="handleBlur"
    @focus="handleFocus"
    @update:model-value="handleUpdate"
  />
</template>

<script setup lang="ts">
import { useBaseInput } from '@/shared/lib/useBaseInput'

interface Props {
  modelValue: string | number | null
  errorMessages: string[]
}

interface Emits {
  (e: 'update:modelValue', value: string | number | null): void
  (e: 'blur' | 'focus'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { handleBlur, handleFocus, handleUpdate } = useBaseInput(emit)
</script>
