/**
 * api/contracts.keys.ts
 *
 * Query keys for Vue Query
 */

const all = ['contracts'] as const

export const contractsKeys = {
  all,
  lists: {
    all: [...all, 'list'] as const,
  },
  detail: (id: string) => [...all, 'detail', id] as const,
}
