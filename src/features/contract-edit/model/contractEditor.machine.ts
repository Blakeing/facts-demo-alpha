/**
 * machines/contractEditor.machine.ts
 *
 * XState machine for contract editor workflow
 */

import type {
  Contract,
  ContractDraft,
  ContractSection,
} from '@/entities/contract/model/contract.types'
import rfdc from 'rfdc'
import { assign, setup } from 'xstate'
import {
  applyPatch,
  createDraftFromServer,
  createNewContractDraft,
  resetDraft,
} from '@/entities/contract/model/contract.draft'
import {
  ContractSchema,
  PartiesSchema,
  PaymentsSchema,
  ServicesSchema,
  zodErrorsToPathMap,
} from '@/entities/contract/model/contract.schema'

const clone = rfdc()

export interface ContractEditorContext {
  contractId: string
  server: Contract | null
  draft: ContractDraft | null
  initialDraft: ContractDraft | null // Snapshot of initial state for comparison
  activeTab: ContractSection
  dirty: boolean
  validity: Record<ContractSection, boolean>
  errorsByPath: Record<string, string>
  lastError?: string
  touchedFields: Set<string> // Track which fields have been touched/interacted with
}

export type ContractEditorEvent =
  | { type: 'LOAD_SUCCESS'; contract: Contract }
  | { type: 'LOAD_ERROR'; message: string }
  | { type: 'CREATE_NEW' }
  | { type: 'SET_TAB'; tab: ContractSection }
  | { type: 'UPDATE_FIELD'; path: string; value: unknown }
  | { type: 'TOUCH_FIELD'; path: string }
  | { type: 'VALIDATE_SECTION'; section: ContractSection }
  | { type: 'VALIDATE_ALL' }
  | { type: 'SAVE' }
  | { type: 'SAVE_SUCCESS'; contract: Contract }
  | { type: 'SAVE_ERROR'; message: string }
  | { type: 'RESET_DRAFT' }

function validateSection(
  draft: ContractDraft,
  section: ContractSection
): { valid: boolean; errors: Record<string, string> } {
  let schema
  let data

  switch (section) {
    case 'parties': {
      schema = PartiesSchema
      data = draft.parties
      break
    }
    case 'services': {
      schema = ServicesSchema
      data = draft.services
      break
    }
    case 'payments': {
      schema = PaymentsSchema
      data = draft.payments
      break
    }
    case 'review': {
      // Review validates the whole contract
      schema = ContractSchema
      data = draft
      break
    }
    default: {
      return { valid: true, errors: {} }
    }
  }

  const result = schema.safeParse(data)

  if (result.success) {
    return { valid: true, errors: {} }
  }

  const errors = zodErrorsToPathMap(result.error)
  // Prefix errors with section name for review tab
  const prefixedErrors: Record<string, string> = {}
  if (section === 'review') {
    for (const [path, message] of Object.entries(errors)) {
      prefixedErrors[path] = message
    }
  } else {
    for (const [path, message] of Object.entries(errors)) {
      prefixedErrors[`${section}.${path}`] = message
    }
  }

  return { valid: false, errors: prefixedErrors }
}

/**
 * Deep equality check for drafts
 * Compares two ContractDraft objects by serializing to JSON
 */
function draftsEqual(draft1: ContractDraft | null, draft2: ContractDraft | null): boolean {
  if (draft1 === null && draft2 === null) {
    return true
  }
  if (draft1 === null || draft2 === null) {
    return false
  }
  // Normalize dates and compare JSON strings
  // We exclude meta.updatedAt from comparison as it changes on save
  const normalizeForComparison = (draft: ContractDraft) => {
    const normalized = clone(draft)
    // Remove updatedAt from comparison
    if (normalized.meta) {
      normalized.meta.updatedAt = ''
    }
    return JSON.stringify(normalized)
  }
  return normalizeForComparison(draft1) === normalizeForComparison(draft2)
}

export const contractEditorMachine = setup({
  types: {
    context: {} as ContractEditorContext,
    events: {} as ContractEditorEvent,
    input: {} as { contractId: string },
  },
  actions: {
    assignDraftFromServer: assign(({ event, context }) => {
      if ('contract' in event && event.contract) {
        // Create draft from server contract
        const newDraft = createDraftFromServer(event.contract)
        // Store snapshot as initial draft
        const newInitialDraft = clone(newDraft)
        return {
          server: event.contract,
          draft: newDraft,
          initialDraft: newInitialDraft,
          dirty: false, // Draft matches initial draft after load/save
          errorsByPath: {},
          lastError: undefined,
          touchedFields: new Set<string>(),
        }
      }
      // No contract in event, return current context
      return {
        server: context.server,
        draft: context.draft,
        initialDraft: context.initialDraft,
        dirty: !draftsEqual(context.draft, context.initialDraft),
        errorsByPath: {},
        lastError: undefined,
        touchedFields: new Set<string>(),
      }
    }),

    updateField: assign(({ context, event }) => {
      // First, update the draft
      let updatedDraft = context.draft
      if (context.draft && 'path' in event && 'value' in event) {
        updatedDraft = applyPatch(context.draft, event.path, event.value)
      }

      // Compare updated draft with initial draft
      const isDirty = !draftsEqual(updatedDraft, context.initialDraft)

      return {
        draft: updatedDraft,
        dirty: isDirty,
      }
    }),

    updateFieldAndValidate: assign(({ context, event }) => {
      // First, update the draft
      let updatedDraft = context.draft
      if (context.draft && 'path' in event && 'value' in event) {
        updatedDraft = applyPatch(context.draft, event.path, event.value)
      }

      // If field hasn't been touched, just update the field (don't validate yet)
      if (!('path' in event) || !updatedDraft) {
        const isDirty = !draftsEqual(updatedDraft, context.initialDraft)
        return {
          draft: updatedDraft,
          dirty: isDirty,
        }
      }

      const path = event.path
      // If field is not touched, just update it (validation will happen on blur or save)
      if (!context.touchedFields.has(path)) {
        const isDirty = !draftsEqual(updatedDraft, context.initialDraft)
        return {
          draft: updatedDraft,
          dirty: isDirty,
        }
      }

      // Field is touched, so validate on change

      // Determine which section this field belongs to
      let section: ContractSection | null = null

      if (path.startsWith('parties.')) {
        section = 'parties'
      } else if (path.startsWith('services.')) {
        section = 'services'
      } else if (path.startsWith('payments.')) {
        section = 'payments'
      }

      if (section) {
        // Validate using the updated draft
        const { valid } = validateSection(updatedDraft, section)

        // Also validate review section since it depends on all sections
        // Review validation is the source of truth for all errors
        const reviewValidation = validateSection(updatedDraft, 'review')

        // Update validity
        const updatedValidity = {
          ...context.validity,
          [section]: valid,
          review: reviewValidation.valid,
        }

        // Update errors - clear all errors from this section, then rebuild from current validation
        const updatedErrors = { ...context.errorsByPath }
        // Remove all errors that belong to this section
        // Section errors have prefix like "services.lineItems.0.description"
        // Review errors don't have prefix but use same path structure
        for (const key of Object.keys(updatedErrors)) {
          // Remove section-prefixed errors (e.g., "services.lineItems.0.description")
          if (key.startsWith(`${section}.`)) {
            delete updatedErrors[key]
          }
          // Also remove review errors for this section's fields
          // Review errors use paths like "services.lineItems.0.description" (no section prefix)
          // So we need to check if the path matches this section
          if (
            (section === 'services' && key.startsWith('services.')) ||
            (section === 'payments' && key.startsWith('payments.')) ||
            (section === 'parties' && key.startsWith('parties.'))
          ) {
            delete updatedErrors[key]
          }
        }
        // Rebuild errors from current validation state
        // Use review errors as source of truth (comprehensive validation, uses original paths)
        for (const [errorPath, message] of Object.entries(reviewValidation.errors)) {
          updatedErrors[errorPath] = message
        }
        // Section errors are already included in review errors, so we don't need to add them separately
        // This ensures errors clear properly when fields become valid

        // Compare with initial draft to determine dirty state
        const isDirty = !draftsEqual(updatedDraft, context.initialDraft)

        return {
          draft: updatedDraft,
          dirty: isDirty,
          validity: updatedValidity,
          errorsByPath: updatedErrors,
        }
      }

      // Compare with initial draft to determine dirty state
      const isDirty = !draftsEqual(updatedDraft, context.initialDraft)
      return {
        draft: updatedDraft,
        dirty: isDirty,
      }
    }),

    touchField: assign({
      touchedFields: ({ context, event }) => {
        if (!('path' in event)) {
          return context.touchedFields
        }
        return new Set([...context.touchedFields, event.path])
      },
    }),

    touchAllFields: assign({
      touchedFields: ({ context }) => {
        if (!context.draft) {
          return context.touchedFields
        }
        // Mark all fields in the draft as touched
        const fieldPaths: string[] = [
          // Party fields
          'parties.buyer.name',
          'parties.buyer.email',
          'parties.buyer.phone',
          'parties.buyer.address.street',
          'parties.buyer.address.city',
          'parties.buyer.address.state',
          'parties.buyer.address.zipCode',
          'parties.decedent.name',
          'parties.decedent.email',
          'parties.decedent.phone',
          'parties.decedent.address.street',
          'parties.decedent.address.city',
          'parties.decedent.address.state',
          'parties.decedent.address.zipCode',
          'parties.nextOfKin.name',
          'parties.nextOfKin.email',
          'parties.nextOfKin.phone',
          'parties.nextOfKin.address.street',
          'parties.nextOfKin.address.city',
          'parties.nextOfKin.address.state',
          'parties.nextOfKin.address.zipCode',
        ]

        // Add service line items dynamically
        for (const [index] of context.draft.services.lineItems.entries()) {
          fieldPaths.push(
            `services.lineItems.${index}.description`,
            `services.lineItems.${index}.quantity`,
            `services.lineItems.${index}.unitPrice`,
            `services.lineItems.${index}.total`
          )
        }

        // Add payment schedule items dynamically
        for (const [index] of context.draft.payments.schedule.entries()) {
          fieldPaths.push(
            `payments.schedule.${index}.dueDate`,
            `payments.schedule.${index}.amount`,
            `payments.schedule.${index}.status`
          )
        }

        return new Set(fieldPaths)
      },
    }),

    markDirty: assign({
      dirty: () => true,
    }),

    validateSection: assign({
      validity: ({ context, event }) => {
        if (!context.draft || !('section' in event)) {
          return context.validity
        }

        const { valid } = validateSection(context.draft, event.section)
        return {
          ...context.validity,
          [event.section]: valid,
        }
      },
      errorsByPath: ({ context, event }) => {
        if (!context.draft || !('section' in event)) {
          return context.errorsByPath
        }

        const { errors } = validateSection(context.draft, event.section)
        // Merge new errors, but keep errors from other sections
        const merged = { ...context.errorsByPath }
        for (const [path, message] of Object.entries(errors)) {
          merged[path] = message
        }
        return merged
      },
    }),

    validateAll: assign({
      validity: ({ context }) => {
        if (!context.draft) {
          return context.validity
        }

        const sections: ContractSection[] = ['parties', 'services', 'payments', 'review']
        const validity: Record<ContractSection, boolean> = {
          parties: false,
          services: false,
          payments: false,
          review: false,
        }

        for (const section of sections) {
          const { valid } = validateSection(context.draft!, section)
          validity[section] = valid
        }

        return validity
      },
      errorsByPath: ({ context }) => {
        if (!context.draft) {
          return context.errorsByPath
        }

        const sections: ContractSection[] = ['parties', 'services', 'payments', 'review']
        const allErrors: Record<string, string> = {}

        for (const section of sections) {
          const { errors } = validateSection(context.draft!, section)
          for (const [path, message] of Object.entries(errors)) {
            allErrors[path] = message
          }
        }

        return allErrors
      },
      touchedFields: ({ context }) => {
        if (!context.draft) {
          return context.touchedFields
        }
        // When validating all, mark all error paths as touched so errors display
        const sections: ContractSection[] = ['parties', 'services', 'payments', 'review']
        const allErrorPaths = new Set<string>()

        for (const section of sections) {
          const { errors } = validateSection(context.draft!, section)
          for (const path of Object.keys(errors)) {
            allErrorPaths.add(path)
          }
        }

        // Merge with existing touched fields
        return new Set([...context.touchedFields, ...allErrorPaths])
      },
    }),

    clearErrors: assign({
      errorsByPath: () => ({}),
      lastError: () => undefined,
    }),

    setTab: assign({
      activeTab: ({ event }) => ('tab' in event ? event.tab : 'parties'),
    }),

    setError: assign({
      lastError: ({ event }) => ('message' in event ? event.message : undefined),
    }),

    resetDraft: assign({
      draft: ({ context }) => {
        if (context.server) {
          return resetDraft(context.server)
        }
        // For new contracts, reset to initial draft
        if (context.initialDraft) {
          return clone(context.initialDraft)
        }
        return context.draft
      },
      dirty: () => false,
      errorsByPath: () => ({}),
      lastError: () => undefined,
      touchedFields: () => new Set<string>(),
    }),

    createNewDraft: assign({
      draft: () => createNewContractDraft(),
      initialDraft: () => {
        // Store snapshot of new contract initial state
        const newDraft = createNewContractDraft()
        return clone(newDraft)
      },
      server: () => null,
      dirty: () => false,
      errorsByPath: () => ({}),
      lastError: () => undefined,
      touchedFields: () => new Set<string>(),
    }),
  },
}).createMachine({
  id: 'contractEditor',
  initial: 'loading',
  context: ({ input }) => ({
    contractId: input.contractId || '',
    server: null,
    draft: null,
    initialDraft: null,
    activeTab: 'parties' as ContractSection,
    dirty: false,
    validity: {
      parties: true,
      services: true,
      payments: true,
      review: true,
    },
    errorsByPath: {},
    lastError: undefined,
    touchedFields: new Set<string>(),
  }),
  states: {
    loading: {
      on: {
        LOAD_SUCCESS: {
          target: 'ready',
          actions: 'assignDraftFromServer',
        },
        LOAD_ERROR: {
          target: 'error',
          actions: 'setError',
        },
        CREATE_NEW: {
          target: 'ready',
          actions: 'createNewDraft',
        },
      },
    },
    ready: {
      initial: 'idle',
      states: {
        idle: {
          on: {
            UPDATE_FIELD: {
              target: 'editing',
              actions: 'updateField',
            },
            SET_TAB: {
              actions: ['setTab', 'validateSection'],
            },
            VALIDATE_SECTION: {
              actions: 'validateSection',
            },
            VALIDATE_ALL: {
              actions: 'validateAll',
            },
            SAVE: {
              target: 'saving',
              actions: 'validateAll',
            },
            RESET_DRAFT: {
              actions: 'resetDraft',
            },
          },
        },
        editing: {
          on: {
            UPDATE_FIELD: [
              {
                guard: ({ context, event }) => {
                  if (!('path' in event)) {
                    return false
                  }
                  return context.touchedFields.has(event.path)
                },
                actions: 'updateFieldAndValidate',
              },
              {
                actions: 'updateField',
              },
            ],
            TOUCH_FIELD: {
              actions: 'touchField',
            },
            SET_TAB: {
              target: 'editing',
              actions: ['setTab', 'validateSection'],
            },
            VALIDATE_SECTION: {
              actions: 'validateSection',
            },
            VALIDATE_ALL: {
              actions: 'validateAll',
            },
            SAVE: {
              target: 'saving',
              actions: 'validateAll',
            },
            RESET_DRAFT: {
              target: 'idle',
              actions: 'resetDraft',
            },
          },
        },
        saving: {
          on: {
            SAVE_SUCCESS: {
              target: 'idle',
              actions: 'assignDraftFromServer',
            },
            SAVE_ERROR: {
              target: 'error',
              actions: 'setError',
            },
          },
        },
        error: {
          on: {
            UPDATE_FIELD: {
              target: 'editing',
              actions: 'updateField',
            },
            SAVE: {
              target: 'saving',
              actions: ['clearErrors', 'validateAll'],
            },
            RESET_DRAFT: {
              target: 'idle',
              actions: 'resetDraft',
            },
          },
        },
      },
    },
    error: {
      on: {
        LOAD_SUCCESS: {
          target: 'ready',
          actions: 'assignDraftFromServer',
        },
      },
    },
  },
})
