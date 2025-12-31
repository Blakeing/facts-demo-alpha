<template>
  <div>
    <v-tabs v-model="localActiveTab" bg-color="primary" @update:model-value="handleTabChange">
      <v-tab
        :badge="validity.parties ? undefined : '!'"
        :badge-color="validity.parties ? undefined : 'error'"
        value="parties"
      >
        Parties
      </v-tab>
      <v-tab
        :badge="validity.services ? undefined : '!'"
        :badge-color="validity.services ? undefined : 'error'"
        value="services"
      >
        Services
      </v-tab>
      <v-tab
        :badge="validity.payments ? undefined : '!'"
        :badge-color="validity.payments ? undefined : 'error'"
        value="payments"
      >
        Payments
      </v-tab>
      <v-tab
        :badge="validity.review ? undefined : '!'"
        :badge-color="validity.review ? undefined : 'error'"
        value="review"
      >
        Review
      </v-tab>
    </v-tabs>

    <!-- Save/Discard Actions at Top -->
    <v-card class="mt-2 bg-surface" :class="{ 'sticky-top': dirty }" elevation="2">
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="!dirty || isSaving" variant="text" @click="handleReset">
          Discard Changes
        </v-btn>
        <v-btn
          color="primary"
          :disabled="!dirty || isSaving || !isAllValid"
          :loading="isSaving"
          @click="handleSave"
        >
          Save Contract
        </v-btn>
      </v-card-actions>
    </v-card>

    <v-window v-model="localActiveTab">
      <v-window-item value="parties">
        <PartiesTab
          :draft="draft"
          :errors-by-path="errorsByPath"
          @set-field="handleSetField"
          @touch-field="handleTouchField"
          @validate="handleValidateSection('parties')"
        />
      </v-window-item>

      <v-window-item value="services">
        <ServicesTab
          :draft="draft"
          :errors-by-path="errorsByPath"
          @set-field="handleSetField"
          @touch-field="handleTouchField"
          @validate="handleValidateSection('services')"
        />
      </v-window-item>

      <v-window-item value="payments">
        <PaymentsTab
          :draft="draft"
          :errors-by-path="errorsByPath"
          @set-field="handleSetField"
          @touch-field="handleTouchField"
          @validate="handleValidateSection('payments')"
        />
      </v-window-item>

      <v-window-item value="review">
        <ReviewTab
          :draft="draft"
          :errors-by-path="errorsByPath"
          :validity="validity"
          @set-field="handleSetField"
          @touch-field="handleTouchField"
          @validate-section="handleValidateSection('review')"
        />
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup lang="ts">
  import type { ContractDraft, ContractSection } from '@/entities/contract/model/contract.types'
  import { computed, ref, watch } from 'vue'
  import PartiesTab from '@/features/contract-edit/ui/tabs/PartiesTab.vue'
  import PaymentsTab from '@/features/contract-edit/ui/tabs/PaymentsTab.vue'
  import ReviewTab from '@/features/contract-edit/ui/tabs/ReviewTab.vue'
  import ServicesTab from '@/features/contract-edit/ui/tabs/ServicesTab.vue'

interface Props {
  draft: ContractDraft
  activeTab: ContractSection
  dirty: boolean
  validity: Record<ContractSection, boolean>
  errorsByPath: Record<string, string>
  isSaving: boolean
}

const props = defineProps<Props>()

const isAllValid = computed(() => Object.values(props.validity).every(Boolean))

const emit = defineEmits<{
  'set-tab': [tab: ContractSection]
  'set-field': [path: string, value: unknown]
  'touch-field': [path: string]
  'validate-section': [section: ContractSection]
  save: []
  reset: []
}>()

const localActiveTab = ref(props.activeTab)

watch(
  () => props.activeTab,
  newTab => {
    localActiveTab.value = newTab
  }
)

function handleTabChange(tab: ContractSection) {
  emit('set-tab', tab)
  // Navigation will be handled by ContractEditorPage via watch on activeTab
}

function handleSetField(path: string, value: unknown) {
  emit('set-field', path, value)
}

function handleTouchField(path: string) {
  emit('touch-field', path)
}

function handleValidateSection(section: ContractSection) {
  emit('validate-section', section)
}

function handleSave() {
  emit('save')
}

function handleReset() {
  emit('reset')
}
</script>

<style scoped>
.sticky-top {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: white;
}
</style>
