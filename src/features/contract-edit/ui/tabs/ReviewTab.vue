<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h3 class="mb-4">Review</h3>
        <v-alert v-if="!validity.review" class="mb-4" type="warning" variant="tonal">
          Please fix all validation errors before saving.
        </v-alert>
        <v-alert v-else class="mb-4" type="success" variant="tonal">
          All sections are valid. Ready to save.
        </v-alert>

        <v-card class="mb-4" variant="outlined">
          <v-card-title>Contract Status</v-card-title>
          <v-card-text>
            <FormField
              field-path="meta.status"
              :items="statusOptions"
              label="Status"
              :model-value="draft.meta.status"
              type="select"
            />
            <v-chip class="mt-2" :color="getStatusColor(draft.meta.status)" size="small">
              {{ draft.meta.status }}
            </v-chip>
          </v-card-text>
        </v-card>

        <v-card variant="outlined">
          <v-card-title>Contract Summary</v-card-title>
          <v-card-text>
            <p><strong>Contract ID:</strong> {{ draft.id }}</p>
            <p><strong>Status:</strong> {{ draft.meta.status }}</p>
            <p><strong>Buyer:</strong> {{ draft.parties.buyer.name }}</p>
            <p><strong>Decedent:</strong> {{ draft.parties.decedent.name }}</p>
            <p><strong>Next of Kin:</strong> {{ draft.parties.nextOfKin.name }}</p>
            <p><strong>Total:</strong> {{ formatCurrency(total) }}</p>
            <p><strong>Created:</strong> {{ formatDate(draft.meta.createdAt) }}</p>
            <p><strong>Updated:</strong> {{ formatDate(draft.meta.updatedAt) }}</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import type { ContractDraft, ContractSection, ContractStatus } from '@/entities/contract/model/contract.types'
import { computed, provide } from 'vue'
import { FORM_FIELD_KEY, type FormFieldContext } from '@/shared/ui/formContext'
import FormField from '@/shared/ui/FormField.vue'

interface Props {
  draft: ContractDraft
  errorsByPath: Record<string, string>
  validity: Record<ContractSection, boolean>
}

interface Emits {
  (e: 'set-field', path: string, value: unknown): void
  (e: 'touch-field', path: string): void
  (e: 'validate-section', section: ContractSection): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Status options
const statusOptions = [
  { title: 'Draft', value: 'draft' },
  { title: 'Pending', value: 'pending' },
  { title: 'Approved', value: 'approved' },
  { title: 'Cancelled', value: 'cancelled' },
] as const

// Calculate total
const total = computed(() => {
  return props.draft.services.lineItems.reduce((sum, item) => sum + item.total, 0)
})

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

// Format date
function formatDate(dateString: string): string {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Get status color
function getStatusColor(status: ContractStatus): string {
  switch (status) {
    case 'draft': {
      return 'grey'
    }
    case 'pending': {
      return 'warning'
    }
    case 'approved': {
      return 'success'
    }
    case 'cancelled': {
      return 'error'
    }
    default: {
      return 'grey'
    }
  }
}

// Provide form field context for FormField component
const formFieldContext: FormFieldContext = {
  errorsByPath: computed(() => props.errorsByPath),
  onUpdate: (path: string, value: unknown) => {
    emit('set-field', path, value)
  },
  onTouch: (path: string) => {
    emit('touch-field', path)
  },
  onValidate: () => {
    emit('validate-section', 'review')
  },
}

provide(FORM_FIELD_KEY, formFieldContext)
</script>
