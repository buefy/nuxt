import buefy from '../../../src/module'

export default defineNuxtConfig({
    modules: [buefy],
    compatibilityDate: '2025-01-01',
    typescript: { strict: true },
    vite: {
        // Report every difference between the server and the browser in production too
        define: { __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true' },
    },
    buefy: {
        theme: true,
        options: { defaultIconPack: 'fas' },
    },
})
