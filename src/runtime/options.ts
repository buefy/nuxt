import { ConfigProgrammatic } from 'buefy'
import type { BuefyConfigOptions } from 'buefy'

import { defineNuxtPlugin, useAppConfig } from '#imports'

export default defineNuxtPlugin({
    name: 'buefy:options',
    enforce: 'pre',
    setup() {
        ConfigProgrammatic.setOptions((useAppConfig().buefy ?? {}) as BuefyConfigOptions)
    },
})
