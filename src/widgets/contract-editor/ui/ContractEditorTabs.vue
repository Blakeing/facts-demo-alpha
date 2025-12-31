<template>
  <div>
    <v-tabs v-model="localActiveTab" bg-color="primary" @update:model-value="handleTabChange">
      <v-tab
        :badge="editor.validity.value.parties ? undefined : '!'"
        :badge-color="editor.validity.value.parties ? undefined : 'error'"
        value="parties"
      >
        Parties
      </v-tab>
      <v-tab
        :badge="editor.validity.value.services ? undefined : '!'"
        :badge-color="editor.validity.value.services ? undefined : 'error'"
        value="services"
      >
        Services
      </v-tab>
      <v-tab
        :badge="editor.validity.value.payments ? undefined : '!'"
        :badge-color="editor.validity.value.payments ? undefined : 'error'"
        value="payments"
      >
        Payments
      </v-tab>
      <v-tab
        :badge="editor.validity.value.review ? undefined : '!'"
        :badge-color="editor.validity.value.review ? undefined : 'error'"
        value="review"
      >
        Review
      </v-tab>
    </v-tabs>

    <!-- Save/Discard Actions at Top -->
    <v-card class="mt-2 bg-surface" :class="{ 'sticky-top': editor.dirty.value }" elevation="2">
      <v-card-actions>
        <v-spacer />
        <v-btn
          :disabled="!editor.dirty.value || editor.isSaving.value"
          variant="text"
          @click="handleReset"
        >
          Discard Changes
        </v-btn>
        <v-btn
          color="primary"
          :disabled="!editor.dirty.value || editor.isSaving.value || !isAllValid"
          :loading="editor.isSaving.value"
          @click="handleSave"
        >
          Save Contract
        </v-btn>
      </v-card-actions>
    </v-card>

    <v-window v-model="localActiveTab">
      <v-window-item value="parties">
        <PartiesTab />
      </v-window-item>

      <v-window-item value="services">
        <ServicesTab />
      </v-window-item>

      <v-window-item value="payments">
        <PaymentsTab />
      </v-window-item>

      <v-window-item value="review">
        <ReviewTab />
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup lang="ts">
import type { ContractSection } from '@/entities/contract/model/contract.types'
import { computed, ref, watch } from 'vue'
import { useContractEditorContext } from '@/features/contract-edit/lib/useContractEditorContext'
import PartiesTab from '@/features/contract-edit/ui/tabs/PartiesTab.vue'
import PaymentsTab from '@/features/contract-edit/ui/tabs/PaymentsTab.vue'
import ReviewTab from '@/features/contract-edit/ui/tabs/ReviewTab.vue'
import ServicesTab from '@/features/contract-edit/ui/tabs/ServicesTab.vue'

const emit = defineEmits<{
  save: []
}>()

// Inject contract editor context
const editor = useContractEditorContext()

const isAllValid = computed(() => Object.values(editor.validity.value).every(Boolean))

const localActiveTab = ref(editor.activeTab.value)

watch(
  () => editor.activeTab.value,
  newTab => {
    localActiveTab.value = newTab
  }
)

function handleTabChange(tab: ContractSection) {
  editor.setTab(tab)
  // Navigation will be handled by ContractEditorPage via watch on activeTab
}

function handleSave() {
  emit('save')
}

function handleReset() {
  editor.reset()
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
