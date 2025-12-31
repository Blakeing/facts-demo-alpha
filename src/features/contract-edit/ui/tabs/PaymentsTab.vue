<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <div class="d-flex justify-space-between align-center mb-4">
          <h3>Payment Schedule</h3>
          <v-btn color="primary" prepend-icon="mdi-plus" @click="addPaymentItem">
            Add Payment
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-row v-if="schedule.length === 0">
      <v-col cols="12">
        <v-alert type="info" variant="tonal">
          No payments scheduled yet. Click "Add Payment" to get started.
        </v-alert>
      </v-col>
    </v-row>

    <v-row v-for="(item, index) in schedule" :key="item.id">
      <v-col cols="12">
        <v-card variant="outlined">
          <v-card-title class="d-flex justify-space-between align-center">
            <span>Payment {{ index + 1 }}</span>
            <v-btn
              v-if="schedule.length > 1"
              color="error"
              icon="mdi-delete"
              size="small"
              variant="text"
              @click="removePaymentItem(index)"
            />
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`payments.schedule.${index}.dueDate`"
                  label="Due Date"
                  :model-value="item.dueDate"
                  type="date"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`payments.schedule.${index}.amount`"
                  label="Amount"
                  min="0"
                  :model-value="item.amount"
                  prefix="$"
                  step="0.01"
                  type="number"
                  @update:model-value="updateAmount(index, $event)"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  :field-path="`payments.schedule.${index}.status`"
                  :items="statusOptions"
                  label="Status"
                  :model-value="item.status"
                  type="select"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="schedule.length > 0">
      <v-col class="text-right" cols="12">
        <v-divider class="mb-4" />
        <div class="text-h6">Total Amount: ${{ totalAmount.toFixed(2) }}</div>
        <div class="text-body-2 mt-2">
          <span class="mr-4">Pending: ${{ pendingAmount.toFixed(2) }}</span>
          <span class="mr-4">Paid: ${{ paidAmount.toFixed(2) }}</span>
          <span>Overdue: ${{ overdueAmount.toFixed(2) }}</span>
        </div>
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

const schedule = computed(() => props.draft.payments.schedule)

const statusOptions = [
  { title: 'Pending', value: 'pending' },
  { title: 'Paid', value: 'paid' },
  { title: 'Overdue', value: 'overdue' },
]

const totalAmount = computed(() => {
  return schedule.value.reduce((sum, item) => sum + (item.amount || 0), 0)
})

const pendingAmount = computed(() => {
  return schedule.value
    .filter(item => item.status === 'pending')
    .reduce((sum, item) => sum + (item.amount || 0), 0)
})

const paidAmount = computed(() => {
  return schedule.value
    .filter(item => item.status === 'paid')
    .reduce((sum, item) => sum + (item.amount || 0), 0)
})

const overdueAmount = computed(() => {
  return schedule.value
    .filter(item => item.status === 'overdue')
    .reduce((sum, item) => sum + (item.amount || 0), 0)
})

function updateField(path: string, value: unknown) {
  emit('set-field', path, value)
}

function updateAmount(index: number, value: string | number) {
  const numValue = typeof value === 'string' ? Number.parseFloat(value) || 0 : value
  updateField(`payments.schedule.${index}.amount`, numValue)
}

function addPaymentItem() {
  const newId = String(Date.now())
  const newItem = {
    id: newId,
    dueDate: new Date().toISOString().split('T')[0],
    amount: 0,
    status: 'pending' as const,
  }
  const currentItems = [...schedule.value, newItem]
  updateField('payments.schedule', currentItems)
}

function removePaymentItem(index: number) {
  const currentItems = schedule.value.filter((_, i) => i !== index)
  updateField('payments.schedule', currentItems)
}
</script>
