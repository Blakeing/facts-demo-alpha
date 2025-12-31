<template>
  <v-dialog
    max-width="500"
    :model-value="modelValue"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon class="mr-2" color="warning">mdi-alert</v-icon>
        <span>{{ title }}</span>
      </v-card-title>

      <v-card-text>
        <p class="text-body-1">{{ message }}</p>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn color="grey" variant="text" @click="handleCancel">
          {{ cancelText }}
        </v-btn>
        <v-btn color="primary" variant="text" @click="handleConfirm">
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
interface Props {
  modelValue: boolean
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm' | 'cancel'): void
}

withDefaults(defineProps<Props>(), {
  title: 'Confirm Action',
  confirmText: 'OK',
  cancelText: 'Cancel',
})

const emit = defineEmits<Emits>()

function handleConfirm() {
  emit('update:modelValue', false)
  emit('confirm')
}

function handleCancel() {
  emit('update:modelValue', false)
  emit('cancel')
}
</script>
