/**
 * plugins/vueQuery.ts
 *
 * Vue Query plugin setup
 */

import type { App } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'

export default {
  install(app: App) {
    app.use(VueQueryPlugin, {
      queryClientConfig: {
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      },
    })
  },
}
