import buefy from '../../../src/module'

// The tests build it as a static site, and as an app that only runs in the browser
const mode = process.env.FIXTURE_MODE ?? 'static'

export default defineNuxtConfig({
    modules: [buefy],
    compatibilityDate: '2025-01-01',
    ssr: mode !== 'spa',
    buildDir: `.nuxt/${mode}`,
    nitro: { output: { dir: `.output/${mode}` } },
    css: ['~/assets/main.scss'],
    vite: { define: { __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true' } },
    buefy: {
        css: false,
        programmatic: false,
        theme: { storageKey: 'custom-theme', themes: ['ocean'] },
    },
})
