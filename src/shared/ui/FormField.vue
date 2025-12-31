<template>
  <component
    :is="componentType"
    :error-messages="errorMessages"
    :model-value="modelValue"
    v-bind="$attrs"
    @blur="handleBlur"
    @focus="handleFocus"
    @update:model-value="handleUpdate"
  />
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import BaseDateField from './BaseDateField.vue'
import BaseNumberField from './BaseNumberField.vue'
import BaseSelect from './BaseSelect.vue'
import BaseTextarea from './BaseTextarea.vue'
import BaseTextField from './BaseTextField.vue'
import { FORM_FIELD_KEY, type FormFieldContext } from './formContext'

interface Props {
  modelValue: string | number
  fieldPath: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'date'
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
})

// Inject form context from parent
const formContext = inject<FormFieldContext>(FORM_FIELD_KEY)

if (!formContext) {
  throw new Error('FormField must be used within a component that provides formFieldContext')
}

// TypeScript doesn't understand the throw above, so we use non-null assertion
const context = formContext!

const componentMap = {
  text: BaseTextField,
  textarea: BaseTextarea,
  number: BaseNumberField,
  select: BaseSelect,
  date: BaseDateField,
}

const componentType = computed(() => componentMap[props.type])

const errorMessages = computed(() => {
  const error = context.errorsByPath.value[props.fieldPath]
  return error ? [error] : []
})

function handleBlur() {
  context.onTouch(props.fieldPath)
  context.onValidate()
}

function handleFocus() {
  context.onTouch(props.fieldPath)
}

function handleUpdate(value: string | number) {
  context.onUpdate(props.fieldPath, value)
}
</script>
