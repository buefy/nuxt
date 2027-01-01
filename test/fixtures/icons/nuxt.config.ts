import buefy from '../../../src/module'

export default defineNuxtConfig({
    extends: ['./base'],
    modules: [buefy],
    compatibilityDate: '2025-01-01',
    vite: { define: { __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true' } },
})
