<template>
  <v-text-field
    :error-messages="errorMessages"
    :model-value="modelValue"
    v-bind="$attrs"
    @blur="handleBlur"
    @focus="handleFocus"
    @update:model-value="handleUpdate"
  />
</template>

<script setup lang="ts">
interface Props {
  modelValue: string | number
  errorMessages: string[]
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur' | 'focus'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

function handleBlur() {
  emit('blur')
}

function handleFocus() {
  emit('focus')
}

function handleUpdate(value: string | number) {
  emit('update:modelValue', value)
}
</script>
