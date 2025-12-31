<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h3 class="mb-4">Parties Information</h3>
      </v-col>
    </v-row>

    <!-- Buyer Section -->
    <v-row>
      <v-col cols="12">
        <v-card variant="outlined">
          <v-card-title>Buyer</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <FormField field-path="parties.buyer.name" label="Name" :model-value="buyer.name" />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.buyer.email"
                  label="Email"
                  :model-value="buyer.email"
                  type="text"
                />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.buyer.phone"
                  label="Phone"
                  :model-value="buyer.phone"
                />
              </v-col>
              <v-col cols="12">
                <FormField
                  field-path="parties.buyer.address.street"
                  label="Street Address"
                  :model-value="buyer.address.street"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.buyer.address.city"
                  label="City"
                  :model-value="buyer.address.city"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.buyer.address.state"
                  label="State"
                  :model-value="buyer.address.state"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.buyer.address.zipCode"
                  label="Zip Code"
                  :model-value="buyer.address.zipCode"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Decedent Section -->
    <v-row class="mt-2">
      <v-col cols="12">
        <v-card variant="outlined">
          <v-card-title>Decedent</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.decedent.name"
                  label="Name"
                  :model-value="decedent.name"
                />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.decedent.email"
                  label="Email"
                  :model-value="decedent.email"
                  type="text"
                />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.decedent.phone"
                  label="Phone"
                  :model-value="decedent.phone"
                />
              </v-col>
              <v-col cols="12">
                <FormField
                  field-path="parties.decedent.address.street"
                  label="Street Address"
                  :model-value="decedent.address.street"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.decedent.address.city"
                  label="City"
                  :model-value="decedent.address.city"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.decedent.address.state"
                  label="State"
                  :model-value="decedent.address.state"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.decedent.address.zipCode"
                  label="Zip Code"
                  :model-value="decedent.address.zipCode"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Next of Kin Section -->
    <v-row class="mt-2">
      <v-col cols="12">
        <v-card variant="outlined">
          <v-card-title>Next of Kin</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.nextOfKin.name"
                  label="Name"
                  :model-value="nextOfKin.name"
                />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.nextOfKin.email"
                  label="Email"
                  :model-value="nextOfKin.email"
                  type="text"
                />
              </v-col>
              <v-col cols="12" md="6">
                <FormField
                  field-path="parties.nextOfKin.phone"
                  label="Phone"
                  :model-value="nextOfKin.phone"
                />
              </v-col>
              <v-col cols="12">
                <FormField
                  field-path="parties.nextOfKin.address.street"
                  label="Street Address"
                  :model-value="nextOfKin.address.street"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.nextOfKin.address.city"
                  label="City"
                  :model-value="nextOfKin.address.city"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.nextOfKin.address.state"
                  label="State"
                  :model-value="nextOfKin.address.state"
                />
              </v-col>
              <v-col cols="12" md="4">
                <FormField
                  field-path="parties.nextOfKin.address.zipCode"
                  label="Zip Code"
                  :model-value="nextOfKin.address.zipCode"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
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

const buyer = computed(() => props.draft.parties.buyer)
const decedent = computed(() => props.draft.parties.decedent)
const nextOfKin = computed(() => props.draft.parties.nextOfKin)
</script>
