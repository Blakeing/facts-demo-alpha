/**
 * plugins/index.ts
 *
 * Automatically included in `./src/main.ts`
 */

// Types
import type { App } from 'vue'
import router from '../router/index'
import vueQuery from './vueQuery'

// Plugins
import vuetify from './vuetify'

export function registerPlugins(app: App) {
  app.use(vuetify).use(vueQuery).use(router)
}
