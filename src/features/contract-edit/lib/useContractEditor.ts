/**
 * composables/useContractEditor.ts
 *
 * Main composable that integrates Vue Query + XState
 */

import type { Contract, ContractSection } from '@/entities/contract/model/contract.types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useMachine } from '@xstate/vue'
import { computed, nextTick, watch } from 'vue'
import { getContract, saveContract } from '@/entities/contract/api/contracts.api'
import { contractsKeys } from '@/entities/contract/api/contracts.keys'
import { contractEditorMachine } from '@/features/contract-edit/model/contractEditor.machine'

export function useContractEditor(contractId: string) {
  const queryClient = useQueryClient()
  const isNewContract = contractId === 'new' || !contractId

  // Vue Query: fetch contract (skip for new contracts)
  const {
    data: serverContract,
    isPending,
    error: queryError,
  } = useQuery({
    queryKey: contractsKeys.detail(contractId),
    queryFn: () => getContract(contractId),
    enabled: !!contractId && !isNewContract,
  })

  // XState: start machine
  const { snapshot, send } = useMachine(contractEditorMachine, {
    input: {
      contractId: contractId || 'new',
    },
  })

  // For new contracts, create empty draft immediately
  if (isNewContract) {
    nextTick(() => {
      if (snapshot.value.matches('loading')) {
        send({ type: 'CREATE_NEW' })
      }
    })
  }

  // Watch query result and send to machine (immediate: true to handle cached data)
  watch(
    serverContract,
    contract => {
      if (contract) {
        // Only send LOAD_SUCCESS if machine is in loading state
        // OR if the contract ID doesn't match (contract changed)
        const currentContractId = snapshot.value?.context.contractId
        if (snapshot.value.matches('loading') || currentContractId !== contractId) {
          send({ type: 'LOAD_SUCCESS', contract })
        }
      }
    },
    { immediate: true }
  )

  // Watch query error and send to machine (immediate: true to handle existing errors)
  watch(
    queryError,
    error => {
      if (
        error && // Only send LOAD_ERROR if machine is in loading state
        // OR if we're loading a different contract
        (snapshot.value.matches('loading') || snapshot.value?.context.contractId !== contractId)
      ) {
        send({ type: 'LOAD_ERROR', message: error.message || 'Failed to load contract' })
      }
    },
    { immediate: true }
  )

  // Watch contractId changes - ensure machine state is correct
  watch(
    () => contractId,
    (newId, oldId) => {
      if (
        newId !== oldId && // Contract ID changed - if we're in ready/editing state, we need to reset
        // The query will refetch and trigger LOAD_SUCCESS/LOAD_ERROR
        // But if query is already done and we're still in ready state, force transition
        !isNewContract &&
        !isPending.value &&
        snapshot.value.matches('ready')
      ) {
        // Query finished but machine is still in ready state from old contract
        // This shouldn't happen, but if it does, check if we have the right contract
        const currentContractId = snapshot.value?.context.contractId
        if (currentContractId !== newId && serverContract.value?.id === newId) {
          // We have the right contract data, but machine is out of sync
          send({ type: 'LOAD_SUCCESS', contract: serverContract.value })
        }
      }
    }
  )

  // Mutation: save contract
  const saveMutation = useMutation({
    mutationFn: ({ id, contract }: { id: string; contract: Partial<Contract> }) =>
      saveContract(id, contract),
    onSuccess: savedContract => {
      // Update query cache with the saved contract
      queryClient.setQueryData(contractsKeys.detail(savedContract.id), savedContract)
      // Always invalidate the list cache to refresh the table
      queryClient.invalidateQueries({ queryKey: contractsKeys.lists.all })
      // Notify machine
      send({ type: 'SAVE_SUCCESS', contract: savedContract })
      // Return the saved contract for potential redirect
      return savedContract
    },
    onError: (error: Error) => {
      send({ type: 'SAVE_ERROR', message: error.message || 'Failed to save contract' })
    },
  })

  // Computed values from machine state
  const draft = computed(() => snapshot.value?.context.draft ?? null)
  const activeTab = computed(() => snapshot.value?.context.activeTab ?? 'parties')
  const dirty = computed(() => snapshot.value?.context.dirty ?? false)
  const validity = computed(
    () =>
      snapshot.value?.context.validity ?? {
        parties: true,
        services: true,
        payments: true,
        review: true,
      }
  )
  const errorsByPath = computed(() => snapshot.value?.context.errorsByPath ?? {})
  const lastError = computed(() => snapshot.value?.context.lastError)
  const isSaving = computed(() => snapshot.value?.matches({ ready: 'saving' }) ?? false)
  const isLoadingState = computed(() => {
    // For new contracts, don't show loading if draft already exists
    if (isNewContract && draft.value) {
      return false
    }

    // If we have an error state, don't show loading
    if (snapshot.value?.matches('error')) {
      return false
    }

    // If we're in ready state with a draft, don't show loading
    if (snapshot.value?.matches('ready') && draft.value) {
      return false
    }

    // For existing contracts: show loading if machine is in loading state
    // OR if query is pending and we don't have a draft yet
    const machineLoading = snapshot.value?.matches('loading') ?? false
    const queryLoading = isPending.value ?? false

    // Show loading if:
    // 1. Machine is in loading state, OR
    // 2. Query is loading and we don't have a draft (for existing contracts)
    if (machineLoading) {
      return true
    }

    if (!isNewContract && queryLoading && !draft.value) {
      return true
    }

    return false
  })

  // Actions
  const setTab = (tab: ContractSection) => {
    send({ type: 'SET_TAB', tab })
  }

  const setField = (path: string, value: unknown) => {
    send({ type: 'UPDATE_FIELD', path, value })
  }

  const touchField = (path: string) => {
    send({ type: 'TOUCH_FIELD', path })
  }

  const validateSection = (section: ContractSection) => {
    send({ type: 'VALIDATE_SECTION', section })
  }

  const save = async () => {
    if (!draft.value) {
      return
    }

    // Validate all sections first
    send({ type: 'VALIDATE_ALL' })

    // Check validation immediately (XState actions are synchronous)
    // If invalid, the machine will stay in editing state and show errors
    const allValid = Object.values(snapshot.value?.context.validity ?? {}).every(Boolean)

    if (allValid) {
      send({ type: 'SAVE' })
      return new Promise<Contract | undefined>(resolve => {
        saveMutation.mutate(
          {
            id: contractId || 'new',
            contract: draft.value!,
          },
          {
            onSuccess: savedContract => {
              resolve(savedContract)
            },
            onError: () => {
              resolve(undefined)
            },
          }
        )
      })
    }
    return undefined
  }

  const reset = () => {
    send({ type: 'RESET_DRAFT' })
  }

  // Helper to get errors for a specific path
  const errorsFor = (path: string): string[] => {
    const error = errorsByPath.value[path]
    return error ? [error] : []
  }

  return {
    // State
    draft,
    activeTab,
    dirty,
    validity,
    errorsByPath,
    lastError,
    isSaving,
    isLoading: isLoadingState,
    isNewContract: computed(() => isNewContract),

    // Actions
    setTab,
    setField,
    touchField,
    validateSection,
    save,
    reset,
    errorsFor,
  }
}
