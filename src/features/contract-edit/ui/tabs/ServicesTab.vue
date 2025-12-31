<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <div class="d-flex justify-space-between align-center mb-4">
          <h3>Services</h3>
          <v-btn color="primary" prepend-icon="mdi-plus" @click="addLineItem"> Add Service </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-row v-if="lineItems.length === 0">
      <v-col cols="12">
        <v-alert type="info" variant="tonal">
          No services added yet. Click "Add Service" to get started.
        </v-alert>
      </v-col>
    </v-row>

    <v-row v-for="(item, index) in lineItems" :key="item.id">
      <v-col cols="12">
        <v-card variant="outlined">
          <v-card-title class="d-flex justify-space-between align-center">
            <span>Service {{ index + 1 }}</span>
            <v-btn
              v-if="lineItems.length > 1"
              color="error"
              icon="mdi-delete"
              size="small"
              variant="text"
              @click="removeLineItem(index)"
            />
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <FormField
                  :field-path="`services.lineItems.${index}.description`"
                  label="Description"
                  :model-value="item.description"
                  rows="2"
                  type="textarea"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`services.lineItems.${index}.quantity`"
                  label="Quantity"
                  min="1"
                  :model-value="item.quantity"
                  type="number"
                  @update:model-value="updateQuantity(index, $event)"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`services.lineItems.${index}.unitPrice`"
                  label="Unit Price"
                  min="0"
                  :model-value="item.unitPrice"
                  prefix="$"
                  step="0.01"
                  type="number"
                  @update:model-value="updateUnitPrice(index, $event)"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`services.lineItems.${index}.total`"
                  label="Total"
                  min="0"
                  :model-value="item.total"
                  prefix="$"
                  readonly
                  step="0.01"
                  type="number"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="lineItems.length > 0">
      <v-col class="text-right" cols="12">
        <v-divider class="mb-4" />
        <div class="text-h6">Grand Total: ${{ grandTotal.toFixed(2) }}</div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import type { ContractDraft } from '@/entities/contract/model/contract.types'
import { computed, provide } from 'vue'
import { FORM_FIELD_KEY } from '@/shared/ui/formContext'
import FormField from '@/shared/ui/FormField.vue'

interface Props {
  draft: ContractDraft
  errorsByPath: Record<string, string>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'set-field': [path: string, value: unknown]
  'touch-field': [path: string]
  validate: []
}>()

// Provide form context for FormField components
provide(FORM_FIELD_KEY, {
  errorsByPath: computed(() => props.errorsByPath),
  onUpdate: (path: string, value: unknown) => {
    emit('set-field', path, value)
  },
  onTouch: (path: string) => {
    emit('touch-field', path)
  },
  onValidate: () => {
    emit('validate')
  },
})

const lineItems = computed(() => props.draft.services.lineItems)

const grandTotal = computed(() => {
  return lineItems.value.reduce((sum, item) => sum + (item.total || 0), 0)
})

function updateField(path: string, value: unknown) {
  emit('set-field', path, value)
}

function updateQuantity(index: number, value: string | number) {
  const numValue = typeof value === 'string' ? Number.parseFloat(value) || 0 : value
  updateField(`services.lineItems.${index}.quantity`, numValue)
  calculateTotal(index)
}

function updateUnitPrice(index: number, value: string | number) {
  const numValue = typeof value === 'string' ? Number.parseFloat(value) || 0 : value
  updateField(`services.lineItems.${index}.unitPrice`, numValue)
  calculateTotal(index)
}

function calculateTotal(index: number) {
  const item = lineItems.value[index]
  if (item) {
    const total = (item.quantity || 0) * (item.unitPrice || 0)
    updateField(`services.lineItems.${index}.total`, total)
  }
}

function addLineItem() {
  const newId = String(Date.now())
  const newItem = {
    id: newId,
    description: '',
    quantity: 1,
    unitPrice: 0,
    total: 0,
  }
  const currentItems = [...lineItems.value, newItem]
  updateField('services.lineItems', currentItems)
}

function removeLineItem(index: number) {
  const currentItems = lineItems.value.filter((_, i) => i !== index)
  updateField('services.lineItems', currentItems)
}
</script>
