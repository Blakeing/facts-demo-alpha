<template>
  <v-container fluid>
    <!-- Confirmation Dialog -->
    <ConfirmDialog
      v-model="showConfirmDialog"
      cancel-text="Stay"
      confirm-text="Leave"
      message="You have unsaved changes. Are you sure you want to leave?"
      title="Unsaved Changes"
      @cancel="handleCancelLeave"
      @confirm="handleConfirmLeave"
    />

    <!-- Validation Error Snackbar -->
    <v-snackbar v-model="showValidationSnackbar" color="error" location="top" :timeout="6000">
      <div class="d-flex align-center">
        <v-icon class="mr-2">mdi-alert-circle</v-icon>
        <div>
          <div class="font-weight-bold mb-1">Cannot save contract</div>
          <div class="text-body-2">
            {{ validationErrorMessage }}
            <div v-if="invalidSections.length > 0" class="mt-2">
              <span class="text-caption">Go to: </span>
              <template v-for="(section, index) in invalidSections" :key="section">
                <router-link
                  class="text-decoration-none text-white font-weight-medium"
                  :to="`/contracts/${contractId}/${section.toLowerCase()}`"
                  @click="showValidationSnackbar = false"
                >
                  {{ section }}
                </router-link>
                <span v-if="index < invalidSections.length - 1">, </span>
              </template>
            </div>
          </div>
        </div>
      </div>
      <template #actions>
        <v-btn variant="text" @click="showValidationSnackbar = false"> Close </v-btn>
        <v-btn variant="text" @click="goToFirstErrorTab"> View Errors </v-btn>
      </template>
    </v-snackbar>

    <!-- Navigation Header -->
    <v-row>
      <v-col cols="12">
        <v-toolbar color="primary" density="compact">
          <v-btn variant="text" @click="goHome">
            <v-icon>mdi-arrow-left</v-icon>
            <v-tooltip activator="parent" location="bottom"> Back to Home </v-tooltip>
          </v-btn>
          <v-toolbar-title class="ml-2">
            {{ isNewContract ? 'Create New Contract' : 'Contract Editor' }}
          </v-toolbar-title>
          <v-spacer />
          <v-chip
            v-if="!isNewContract && draft"
            class="mr-2"
            :color="getStatusColor(draft.meta.status)"
            size="small"
          >
            {{ draft.meta.status }}
          </v-chip>
          <v-chip v-if="isNewContract" class="mr-2" color="info" size="small">
            New Contract
          </v-chip>
          <v-chip v-if="dirty" color="warning" size="small"> Unsaved Changes </v-chip>
        </v-toolbar>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-text v-if="isLoading">
            <v-skeleton-loader type="article" />
          </v-card-text>

          <v-card-text v-else-if="!draft">
            <v-alert type="error">
              Failed to load contract
              <span v-if="lastError">: {{ lastError }}</span>
            </v-alert>
          </v-card-text>

          <v-alert v-if="lastError && draft" class="ma-4" type="error" variant="tonal">
            {{ lastError }}
          </v-alert>

          <ContractEditorTabs
            v-else-if="draft"
            :active-tab="activeTab"
            :dirty="dirty"
            :draft="draft"
            :errors-by-path="errorsByPath"
            :is-saving="isSaving"
            :validity="validity"
            @reset="reset"
            @save="handleSave"
            @set-field="setField"
            @set-tab="setTab"
            @touch-field="touchField"
            @validate-section="validateSection"
          />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import type { ContractStatus } from '@/entities/contract/model/contract.types'
import { computed, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { useContractEditor } from '@/features/contract-edit/lib/useContractEditor'
import { useTypedRouteParams } from '@/shared/lib/useTypedRouteParams'
import ConfirmDialog from '@/shared/ui/ConfirmDialog.vue'
import ContractEditorTabs from './ContractEditorTabs.vue'

const router = useRouter()

// Use typed route params composable for better type safety
const { contractId, routeSection } = useTypedRouteParams()

const {
  draft,
  activeTab,
  dirty,
  validity,
  errorsByPath,
  isSaving,
  isLoading,
  lastError,
  isNewContract,
  setTab,
  setField,
  touchField,
  validateSection,
  save,
  reset,
} = useContractEditor(contractId.value)

// Sync route section with activeTab
watch(
  routeSection,
  newSection => {
    if (newSection !== activeTab.value) {
      setTab(newSection)
    }
  },
  { immediate: true }
)

// Sync activeTab with route (only when tab changes programmatically, not from route)
let isRouteUpdate = false
watch(routeSection, () => {
  isRouteUpdate = true
})

watch(activeTab, newTab => {
  if (isRouteUpdate) {
    isRouteUpdate = false
    return
  }
  const currentSection = routeSection.value
  if (newTab !== currentSection) {
    router.replace(`/contracts/${contractId.value}/${newTab}`)
  }
})

// Confirmation dialog state
const showConfirmDialog = ref(false)
const pendingNavigation = ref<(() => void) | null>(null)
const pendingRouteGuard = ref<((allow: boolean) => void) | null>(null)

// Validation error snackbar state
const showValidationSnackbar = ref(false)

// Get invalid sections for display and navigation
const invalidSections = computed(() => {
  const sections: string[] = []
  if (!validity.value.parties) sections.push('Parties')
  if (!validity.value.services) sections.push('Services')
  if (!validity.value.payments) sections.push('Payments')
  if (!validity.value.review) sections.push('Review')
  return sections
})

// Group errors by section for display
const validationErrorMessage = computed(() => {
  if (invalidSections.value.length === 0) {
    return 'Please fix all validation errors before saving.'
  }

  const errorCount = Object.keys(errorsByPath.value).length
  if (invalidSections.value.length === 1) {
    return `${invalidSections.value[0]} section has ${errorCount} validation error${errorCount > 1 ? 's' : ''}.`
  }

  return `${invalidSections.value.join(', ')} sections have validation errors (${errorCount} total).`
})

// Navigate to first tab with errors
function goToFirstErrorTab() {
  if (!validity.value.parties) {
    router.push(`/contracts/${contractId.value}/parties`)
  } else if (!validity.value.services) {
    router.push(`/contracts/${contractId.value}/services`)
  } else if (!validity.value.payments) {
    router.push(`/contracts/${contractId.value}/payments`)
  } else if (!validity.value.review) {
    router.push(`/contracts/${contractId.value}/review`)
  }
  showValidationSnackbar.value = false
}

// Handle save with redirect for new contracts
async function handleSave() {
  const savedContract = await save()
  if (savedContract) {
    if (isNewContract.value) {
      // Redirect to the newly created contract (default to parties section)
      router.replace(`/contracts/${savedContract.id}/parties`)
    }
  } else {
    // Save failed - check if it's due to validation errors
    // The save function validates all sections before saving
    // If it returns undefined, validation failed
    const allValid = Object.values(validity.value).every(Boolean)
    if (!allValid) {
      // Show validation error snackbar
      showValidationSnackbar.value = true
    }
  }
}

// Show confirmation dialog and store navigation callback
function requestNavigation(navigationCallback: () => void) {
  if (dirty.value) {
    pendingNavigation.value = navigationCallback
    showConfirmDialog.value = true
  } else {
    navigationCallback()
  }
}

// Handle confirmation dialog confirm
function handleConfirmLeave() {
  if (pendingNavigation.value) {
    pendingNavigation.value()
    pendingNavigation.value = null
  }
  if (pendingRouteGuard.value) {
    pendingRouteGuard.value(true)
    pendingRouteGuard.value = null
  }
}

// Handle confirmation dialog cancel
function handleCancelLeave() {
  if (pendingRouteGuard.value) {
    pendingRouteGuard.value(false)
    pendingRouteGuard.value = null
  }
  pendingNavigation.value = null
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

// Navigate to home page
function goHome() {
  requestNavigation(() => {
    router.push('/')
  })
}

// Route guard: prevent leaving with unsaved changes
onBeforeRouteLeave((to, from, next) => {
  if (dirty.value) {
    // Store the navigation callback
    pendingRouteGuard.value = (allow: boolean) => {
      if (allow) {
        next()
      } else {
        next(false)
      }
    }
    showConfirmDialog.value = true
    // Don't call next() yet - wait for user confirmation
  } else {
    next()
  }
})
</script>
