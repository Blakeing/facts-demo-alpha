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
            <p><strong>Created:</strong> {{ formatDateWithTime(draft.meta.createdAt) }}</p>
            <p><strong>Updated:</strong> {{ formatDateWithTime(draft.meta.updatedAt) }}</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import type { ContractDraft, ContractSection } from '@/entities/contract/model/contract.types'
import { computed } from 'vue'
import { formatCurrency, formatDate, getStatusColor } from '@/shared/lib/formatters'
import { useFormSectionProvider } from '@/shared/lib/useFormSectionProvider'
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

// Format date with time for review tab
function formatDateWithTime(dateString: string): string {
  return formatDate(dateString, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Provide form field context for FormField component
// Review tab uses 'validate-section' instead of 'validate', so we need a custom emit wrapper
const formSectionEmits = {
  'set-field': (path: string, value: unknown) => emit('set-field', path, value),
  'touch-field': (path: string) => emit('touch-field', path),
  validate: () => emit('validate-section', 'review'),
}

useFormSectionProvider(
  computed(() => props.errorsByPath),
  formSectionEmits
)
</script>
