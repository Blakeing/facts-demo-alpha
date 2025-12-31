import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    vue(),
    vuetify({
      styles: {
        configFile: 'src/styles/settings.scss',
      },
    }),
    // Handle CSS imports for tests
    {
      name: 'css-handler',
      enforce: 'pre',
      load (id) {
        if (/\.(css|scss|sass)$/.test(id)) {
          return 'export default {}'
        }
      },
      transform (code, id) {
        if (/\.(css|scss|sass)$/.test(id)) {
          return {
            code: 'export default {}',
            map: null,
          }
        }
      },
    },
  ],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    server: {
      deps: {
        inline: ['vuetify'],
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData/**',
      ],
    },
  },
  esbuild: {
    loader: 'tsx',
    include: /src\/.*\.[jt]sx?$/,
    exclude: [],
  },
  assetsInclude: ['**/*.css'],
  optimizeDeps: {
    exclude: ['vuetify'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
  },
  css: {
    modules: {
      classNameStrategy: 'non-scoped',
    },
  },
})
