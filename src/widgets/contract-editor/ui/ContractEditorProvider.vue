<template>
  <slot />
</template>

<script setup lang="ts">
import type { ContractEditorContext } from '@/features/contract-edit/lib/contractEditorContext'
import { useContractEditorProvider } from '@/features/contract-edit/lib/useContractEditorProvider'

interface Props {
  editor: ContractEditorContext
}

const props = defineProps<Props>()

// Provide the editor context to all child components
useContractEditorProvider(props.editor)
</script>
