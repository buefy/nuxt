// @ts-ignore The module only uses this file with Buefy 3.6 or later, which has it
import { BuefyOptions } from 'buefy'

import { defineNuxtPlugin, useAppConfig } from '#imports'

export default defineNuxtPlugin({
    name: 'buefy:options',
    enforce: 'pre',
    setup({ vueApp }) {
        vueApp.use(BuefyOptions, useAppConfig().buefy ?? {})
    },
})
