/**
 * composables/useTypedRouteParams.ts
 *
 * Composable to extract typed route parameters using unplugin-vue-router
 */

import type { ContractSection } from '@/entities/contract/model/contract.types'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

/**
 * Extract and validate typed route parameters for contract editor routes
 * Leverages unplugin-vue-router's generated types for type safety
 */
export function useTypedRouteParams() {
  const route = useRoute<'/contracts/[id]/[section]'>()

  const contractId = computed(() => {
    // unplugin-vue-router ensures params.id is typed as ParamValue
    // but we still need to handle the runtime value
    const id = route.params.id
    // ParamValue can be string | string[] | undefined, handle all cases
    if (Array.isArray(id)) {
      return id[0] || 'new'
    }
    return id || 'new'
  })

  const routeSection = computed((): ContractSection => {
    const section = route.params.section
    // Handle array case (shouldn't happen with our routes, but be safe)
    const sectionValue = Array.isArray(section) ? section[0] : section

    // Validate section is a valid ContractSection
    const validSections: ContractSection[] = ['parties', 'services', 'payments', 'review']
    if (sectionValue && validSections.includes(sectionValue as ContractSection)) {
      return sectionValue as ContractSection
    }

    // Default to 'parties' if invalid or missing
    return 'parties'
  })

  return {
    contractId,
    routeSection,
  }
}
