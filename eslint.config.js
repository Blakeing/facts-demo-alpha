import prettier from 'eslint-config-prettier'
import vuetify from 'eslint-config-vuetify'

// Vuetify config - ESLint 9 handles async configs automatically
// Prettier is used separately for formatting (via VS Code extension)
// This is the recommended approach: format with Prettier, lint with ESLint
// eslint-config-prettier disables ESLint rules that conflict with Prettier
// vuetify() returns a Promise that resolves to an array of config objects
const vuetifyConfigs = await vuetify()
export default [...vuetifyConfigs, prettier]
