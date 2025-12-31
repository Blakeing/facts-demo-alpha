<template>
  <router-view />
</template>

<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// Use typed route - can be either /contracts/[id] or /contracts/[id]/[section]
const route = useRoute<'/contracts/[id]' | '/contracts/[id]/[section]'>()
const router = useRouter()

// Redirect to default section (parties) only if no section is specified
onBeforeMount(() => {
  // Check if we're on the base route (no section)
  const id = route.params.id
  // Handle ParamValue type (string | string[] | undefined)
  const contractId = Array.isArray(id) ? id[0] : id
  if (route.path === `/contracts/${contractId}`) {
    router.replace(`/contracts/${contractId || 'new'}/parties`)
  }
})
</script>
